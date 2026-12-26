// Abre Puzzles e Mates de verdade. Resolve, erra, corre, faz o teste e dá mate.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serve } from '../../scripts/serve.mjs';
import { Chess } from '../../public/vendor/chess.js';
import { BANDS, unpack } from '../../public/js/data/puzzles/bank.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = fileURLToPath(new URL('./out/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const DB = new Map(BANDS.flatMap((b) => JSON.parse(readFileSync(new URL(`../../public/js/data/puzzles/${b}.json`, import.meta.url)))).map((r) => [r[0], unpack(r)]));

const { server, url } = await serve();
const browser = await chromium.launch();
const errors = [];

async function open(opts = {}, clock = false) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light', ...opts });
  const page = await ctx.newPage();
  if (clock) await page.clock.install();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const go = async (r) => { await page.goto(`${url}#/${r}`); await page.waitForSelector(`main[data-page="${r.split('/')[0]}"] > *`); };
  const shot = async (name) => {
    await page.waitForTimeout(clock ? 0 : 350);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(over <= 0, `${name} passa da tela: ${over}`);
    await page.screenshot({ path: `${OUT}${name}.png`, fullPage: true });
  };
  const tap = async (sq) => page.locator(`.board-box [data-sq="${sq}"]`).click({ force: true });
  const move = async (uci) => {
    await tap(uci.slice(0, 2));
    await tap(uci.slice(2, 4));
    if (uci[4]) await page.locator(`.promo-list button:nth-child(${'qnrb'.indexOf(uci[4]) + 1})`).click();
  };
  const btn = (name) => page.getByRole('button', { name, exact: true });
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('chessio:v1')));
  const puzzle = async (not) => { await page.waitForFunction((n) => { const id = document.querySelector('.panel')?.dataset.puzzle; return id && id !== n; }, not); return DB.get(await page.locator('.panel').getAttribute('data-puzzle')); };
  const mine = () => page.waitForFunction(() => [...document.querySelectorAll('.bubble b')].some((b) => /jogam|Continue/.test(b.textContent)));
  // Posição no tabuleiro, para saber quando o rival já jogou.
  const at = (fen) => page.waitForFunction((want) => {
    const names = { peão: 'p', cavalo: 'n', bispo: 'b', torre: 'r', dama: 'q', rei: 'k' };
    return Object.entries(want).every(([sq, code]) => {
      const [, name, color] = /, (\S+) (\S+)$/.exec(document.querySelector(`.board-box [data-sq="${sq}"]`).getAttribute('aria-label')) || [];
      return (name ? (color === 'branco' ? 'w' : 'b') + names[name] : '') === code;
    });
  }, Object.fromEntries(new Chess(fen).board().flatMap((row, y) => row.map((p, x) => ['abcdefgh'[x] + (8 - y), p ? p.color + p.type : '']))));
  async function solve(p) {
    const c = new Chess(p.fen);
    const step = (u) => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    for (let i = 0; i < p.moves.length; i += 2) {
      step(p.moves[i]);
      await at(c.fen());
      await page.waitForTimeout(clock ? 0 : 60);
      await move(p.moves[i + 1]);
      step(p.moves[i + 1]);
    }
  }
  return { page, go, shot, move, tap, btn, state, puzzle, solve, mine, at, close: () => ctx.close() };
}

async function puzzles() {
  const t = await open();
  await t.go('puzzles');
  await t.page.getByText('Qual é o seu nível?').waitFor();
  await t.shot('puzzles-claro');

  // Resolve o do dia.
  await t.go('puzzles/dia');
  const day = await t.puzzle();
  await t.solve(day);
  await t.page.getByText('Certo!').waitFor();
  assert.equal((await t.state()).puzzles[day.id].ok, true);
  assert.equal((await t.state()).xp, 10);
  await t.shot('puzzles-certo');

  // Erra no treino: nível mostrado não cai, o porquê aparece, volta amanhã.
  await t.go('puzzles/treino');
  const p = await t.puzzle();
  await t.mine();
  await t.shot('puzzles-vez');
  const c = new Chess(p.fen);
  c.move({ from: p.moves[0].slice(0, 2), to: p.moves[0].slice(2, 4), promotion: p.moves[0][4] });
  if (!c.inCheck()) {
    await t.page.getByText('O que o rival ameaça?').click();
    await t.btn('Nada sério').click();
    await t.page.locator(`.pz-ask.${p.threats.length ? 'bad' : 'ok'}`).waitFor();
    await t.shot('puzzles-ameaca');
  }
  const bad = c.moves({ verbose: true }).find((m) => m.lan !== p.moves[1] && !m.promotion && !/#/.test(m.san));
  await t.move(bad.lan);
  await t.page.getByText('Não é esse').waitFor({ timeout: 30000 });
  assert.ok((await t.page.locator('.bubble p').first().innerText()).length > 15);
  let s = await t.state();
  assert.equal(s.elo.puzzle, 500); // erro não tira Elo
  assert.ok(s.puzzleLevel < 500); // mas o próximo vem mais fácil
  assert.equal(s.puzzles[p.id].ok, false);
  assert.ok(s.puzzles[p.id].due > 0);
  await t.shot('puzzles-erro');
  await t.btn('Tentar de novo').click();
  await t.solve({ fen: p.fen, moves: p.moves });
  await t.page.getByText('Agora foi').waitFor();
  assert.equal((await t.state()).elo.puzzle, s.elo.puzzle);

  // Amanhã o erro está na fila.
  await t.page.evaluate((id) => { const k = 'chessio:v1'; const d = JSON.parse(localStorage.getItem(k)); d.puzzles[id].due -= 1; localStorage.setItem(k, JSON.stringify(d)); }, p.id);
  await t.page.reload();
  await t.go('puzzles/erros');
  assert.equal((await t.puzzle()).id, p.id);
  await t.solve(p);
  await t.page.getByText('Certo!').waitFor();
  await t.btn('Próximo').click();
  await t.page.getByText('Nada para repetir hoje').waitFor();

  await t.go('puzzles/tema/garfo');
  const g = await t.puzzle();
  assert.ok(g.themes.includes('g'));
  await t.mine();
  await t.btn('Ver solução').click();
  await t.page.getByText('Essa era a solução').waitFor({ timeout: 15000 });
  await t.close();
}

async function levelAndRace() {
  const t = await open({ colorScheme: 'dark' });
  await t.go('puzzles/nivel');
  await t.shot('nivel-inicio-escuro');
  await t.btn('Começar teste').click();
  let last = null;
  let n = 0;
  const elos = [];
  while (!(await t.page.getByText('Teste pronto').count())) {
    const p = await t.puzzle(last);
    last = p.id;
    elos.push(p.elo);
    if (n % 2) { await t.page.locator('.panel .btn:not([disabled])').waitFor(); await t.btn('Não sei, pular').click(); } else await t.solve(p);
    n += 1;
    if (n === 2) await t.shot('nivel-errou-escuro');
    await t.page.waitForFunction((id) => document.querySelector('.panel').dataset.puzzle !== id || /Teste pronto/.test(document.querySelector('.panel').textContent), last, { timeout: 8000 });
  }
  assert.ok(n >= 12 && n <= 15, `teste com ${n}`);
  assert.ok(elos[1] > elos[0]); // acertou, subiu
  const s = await t.state();
  assert.equal(s.elo.play, Math.max(500, s.placement.elo));
  assert.equal(s.elo.puzzle, Math.max(500, s.placement.puzzle));
  assert.equal(s.puzzleLevel, s.placement.puzzle);
  assert.ok(s.placement.at);
  for (const [id, r] of Object.entries(s.puzzles)) assert.equal(r.mateIn, Number(/[123]/.exec(DB.get(id).themes)?.[0]) || undefined, id);
  await t.shot('nivel-fim-escuro');
  await t.go('puzzles');
  assert.equal(await t.page.getByText('Qual é o seu nível?').count(), 0);
  await t.shot('puzzles-escuro');
  await t.close();

  const r = await open({}, true);
  await r.go('puzzles/corrida');
  await r.btn('Começar').click();
  const p = await r.puzzle();
  await r.page.clock.runFor(400);
  const c = new Chess(p.fen);
  for (let i = 0; i < p.moves.length; i += 1) {
    if (i % 2) await r.move(p.moves[i]); else await r.at((c.move({ from: p.moves[i].slice(0, 2), to: p.moves[i].slice(2, 4), promotion: p.moves[i][4] }), c.fen()));
    if (i % 2) c.move({ from: p.moves[i].slice(0, 2), to: p.moves[i].slice(2, 4), promotion: p.moves[i][4] });
    await r.page.clock.runFor(500);
  }
  await r.puzzle(p.id);
  await r.shot('corrida');
  await r.page.clock.runFor(181000);
  await r.page.getByText('Recorde novo!').waitFor();
  assert.equal((await r.state()).puzzleExtra.best, 1);
  await r.close();
}

async function mates() {
  const t = await open();
  await t.go('mates');
  assert.equal(await t.page.locator('.mt-card').count(), 14);
  await t.shot('mates-claro');
  await t.go('mates/corredor');
  await t.shot('mate-padrao');
  await t.btn('Passo a passo').click();
  await t.btn('Avançar').click();
  await t.btn('Avançar').click();
  await t.page.getByText('Passo 3 de 3').waitFor();
  await t.page.waitForTimeout(1300);
  await t.shot('mate-passos');
  await t.page.locator('.mt-tabs').getByRole('button', { name: 'Treino', exact: true }).click();
  await t.mine();
  await t.move('d1d8');
  await t.page.getByText('Certo!').waitFor();
  assert.deepEqual((await t.state()).mates.corredor.done, ['g0']);
  await t.shot('mate-treino');

  // Final contra o motor: escada até o mate, e aviso de afogamento.
  await t.go('mates/dama');
  await t.page.locator('.mt-tabs').getByRole('button', { name: 'Treino', exact: true }).click();
  await t.page.getByText('Lance 1 de 20').waitFor();
  await t.move('e7f7'); // rei em h8 sem lance
  await t.page.getByText('Cuidado: isso afoga').waitFor();
  await t.shot('mate-afoga');
  // Rei só vai e volta entre h8 e g8. Seu rei chega em g6.
  for (const u of ['f4g5', 'g5g6']) {
    const n = Number((await t.page.locator('.mt-body .big').innerText()).split(' ')[1]);
    await t.move(u);
    await t.page.getByText(`Lance ${n + 1} de 20`).waitFor({ timeout: 20000 });
    await t.page.getByText('Sua vez').waitFor({ timeout: 20000 });
  }
  const king = /^(\w\d), rei preto$/.exec(await t.page.locator('.board-box [aria-label$="rei preto"]').getAttribute('aria-label'))[1];
  await t.move(king === 'h8' ? 'e7h7' : 'e7g7');
  await t.page.getByText('Xeque-mate!').waitFor();
  assert.deepEqual((await t.state()).mates.dama.done, ['f0']);
  await t.shot('mate-final');
  await t.close();

  const d = await open({ colorScheme: 'dark' });
  await d.go('mates'); await d.shot('mates-escuro');
  await d.go('mates/sufocado'); await d.shot('mate-padrao-escuro');
  await d.close();
  for (const colorScheme of ['light', 'dark']) {
    const m = await open({ viewport: { width: 390, height: 844 }, colorScheme });
    const tag = `390-${colorScheme === 'dark' ? 'escuro' : 'claro'}`;
    await m.go('puzzles'); await m.shot(`puzzles-${tag}`);
    await m.go('puzzles/treino'); await m.puzzle(); await m.mine(); await m.shot(`puzzles-vez-${tag}`);
    await m.go('mates'); await m.shot(`mates-${tag}`);
    await m.go('mates/torres'); await m.shot(`mate-${tag}`);
    await m.close();
  }
}

try {
  const parts = { puzzles, levelAndRace, mates };
  const only = process.argv[2];
  const res = await Promise.allSettled(Object.entries(parts).filter(([k]) => !only || k === only).map(async ([k, fn]) => { try { await fn(); console.log('ok', k); } catch (e) { console.log('FALHOU', k, e.stack); throw e; } }));
  assert.deepEqual(errors, []);
  assert.ok(res.every((r) => r.status === 'fulfilled'));
  console.log('Tudo certo no navegador.');
} finally {
  if (errors.length) console.log('Erros:', errors);
  await browser.close();
  server.close();
}
