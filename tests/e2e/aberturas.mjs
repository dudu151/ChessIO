// Aberturas no navegador: aprende, treina, revisa e joga. Tira fotos.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serve } from '../../scripts/serve.mjs';
import { Chess } from '../../public/vendor/chess.js';
import { acha, ABERTURAS } from '../../public/js/data/aberturas/index.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = fileURLToPath(new URL('./out/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const { server, url } = await serve();
const browser = await chromium.launch();
const erros = [];

async function abre({ w = 1440, h = 900, tema = 'light' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: tema });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => erros.push(e.message));
  p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  const go = async (r) => {
    await p.goto(`${url}#/${r}`);
    await p.waitForSelector('main[data-page="aberturas"] :is(.ab-cat, .ab-ficha, .ab-mesa)');
    await p.evaluate(() => document.fonts.ready);
  };
  const clica = async (sq) => {
    const alvo = p.locator(`.board [data-sq="${sq}"]`);
    await alvo.scrollIntoViewIfNeeded();
    const b = await alvo.boundingBox();
    await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  };
  // Espera a vez do aluno: n lances já feitos.
  const vez = (n) => p.waitForFunction((k) => document.querySelectorAll('.ab-lances .ab-lance').length === k && !document.querySelector('.ab-meu.certo:first-child:last-child'), n, { timeout: 15000 });
  const joga = async (c, san) => {
    const m = c.move(san);
    await clica(m.from);
    await clica(m.to);
    if (m.promotion) await p.locator('.promo-list button').nth(['q', 'n', 'r', 'b'].indexOf(m.promotion)).click();
  };
  const cabe = async (nome) => assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${nome} passa da tela`);
  const store = () => p.evaluate(() => JSON.parse(localStorage.getItem('chessio:v1')));
  return { p, ctx, go, clica, vez, joga, cabe, store };
}

// Joga os lances do aluno até o fim. antes(i): teste no meio.
async function percorre(t, a, l, antes = async () => {}) {
  const c = new Chess();
  for (let i = 0; i < l.lances.length; i += 1) {
    const { san } = l.lances[i];
    if (c.turn() !== a.lado) { c.move(san); continue; }
    await t.vez(i);
    await antes(i, c);
    await t.joga(c, san);
  }
}

async function estudo() {
  const t = await abre();
  const a = acha('italiana');
  const l = a.linhas.find((x) => x.id === 'legal');
  await t.go('aberturas');
  assert.equal(await t.p.locator('.ab-card').count(), ABERTURAS.length);
  await t.p.getByRole('button', { name: 'Pretas' }).click();
  await t.p.getByRole('button', { name: 'Gambitos' }).click();
  assert.equal(await t.p.locator('.ab-card').count(), ABERTURAS.filter((x) => x.lado === 'b' && x.tipo === 'gambito').length);
  await t.p.getByRole('button', { name: '1. e4' }).click();
  assert.equal(await t.p.locator('.ab-card').count(), 1);

  // Aprender a linha inteira. Lance errado não passa.
  await t.go('aberturas/italiana/aprender/legal');
  await percorre(t, a, l, async (i) => {
    if (i !== 2) return;
    await t.clica('a2'); await t.clica('a4');
    await t.p.getByText('Quase. Siga a seta azul.').waitFor();
  });
  await t.p.getByText('Linha aprendida').waitFor();
  let s = await t.store();
  assert.equal(s.xp, 15);
  assert.equal(s.openings['italiana:legal'].reps, 0);

  // Treinar a mesma linha: um erro, uma dica.
  await t.go('aberturas/italiana/treinar/legal');
  await percorre(t, a, l, async (i) => {
    if (i === 2) {
      await t.clica('d2'); await t.clica('d3');
      await t.p.getByText('Aqui é').waitFor();
      await t.p.waitForFunction(() => /rival joga|também serve/.test(document.querySelector('.errado .muted')?.textContent), null, { timeout: 15000 });
      await t.p.screenshot({ path: `${OUT}aberturas-treinar-erro.png` });
    }
    if (i === 4) { await t.p.getByRole('button', { name: 'Dica' }).click(); assert.equal(await t.p.locator('.sq.hint').getAttribute('data-sq'), 'f1'); }
  });
  await t.p.getByText('Quase tudo certo').waitFor();
  assert.match(await t.p.locator('.panel').innerText(), /2 ajudas/);
  assert.equal((await t.store()).xp, 19); // ainda não vencida: XP pequeno

  // Vence a linha e revisa.
  await t.p.evaluate(() => { const d = JSON.parse(localStorage.getItem('chessio:v1')); d.openings['italiana:legal'].due = '2020-01-01'; localStorage.setItem('chessio:v1', JSON.stringify(d)); });
  await t.p.reload();
  await t.go('aberturas');
  await t.p.getByRole('link', { name: 'Revisar' }).click();
  await t.p.getByText('Revisão: Italiana').waitFor();
  await percorre(t, a, l);
  await t.p.getByText('De memória, sem erro').waitFor();
  s = await t.store();
  assert.equal(s.openings['italiana:legal'].reps, 1);
  assert.equal(s.xp, 34);
  await t.p.getByRole('button', { name: 'Terminar' }).click();
  await t.p.getByText('Revisão em dia').waitFor();
  await t.ctx.close();
}

// De pretas, com peão que vira cavalo.
async function pretas() {
  const t = await abre();
  const a = acha('albin');
  const l = a.linhas.find((x) => x.id === 'lasker');
  await t.go('aberturas/albin/aprender/lasker');
  await t.vez(1);
  await t.joga(new Chess('rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1'), 'd5');
  await t.vez(3);
  await t.p.getByRole('button', { name: 'Voltar um lance' }).click();
  await percorre(t, a, l);
  await t.p.getByText('Linha aprendida').waitFor();
  await t.ctx.close();
}

async function partida() {
  const t = await abre();
  await t.go('aberturas/italiana/jogar');
  await t.p.getByRole('button', { name: 'Começar' }).click();
  await t.clica('e2'); await t.clica('e4');
  await t.vez(2);
  assert.match(await t.p.locator('.ab-tags').innerText(), /Dentro da linha/);
  await t.clica('a2'); await t.clica('a3');
  await t.vez(4);
  assert.match(await t.p.locator('.ab-tags').innerText(), /Fora da linha/);
  await t.p.getByRole('button', { name: 'O que ele quer?' }).click();
  await t.p.locator('.arrow.threat').waitFor({ state: 'attached' });
  await t.p.screenshot({ path: `${OUT}aberturas-jogar.png` });
  await t.p.getByRole('button', { name: 'Desistir' }).click();
  await t.p.getByText('Não foi desta vez').waitFor();
  assert.equal((await t.store())?.xp ?? 0, 0);
  await t.ctx.close();
}

async function fotos(w, h, tema) {
  const t = await abre({ w, h, tema });
  const nome = `${w}-${tema === 'dark' ? 'escuro' : 'claro'}`;
  for (const [r, n] of [['aberturas', 'catalogo'], ['aberturas/italiana', 'ficha'], ['aberturas/stafford', 'ficha-risco'], ['aberturas/fegatello/aprender/principal', 'aprender'], ['aberturas/dama/treinar/castigo', 'treinar'], ['aberturas/dama/jogar', 'jogar']]) {
    await t.go(r);
    if (n === 'aprender') { const c = new Chess(); await t.vez(1); c.move('e4'); await t.joga(c, 'e5'); await t.vez(3); await t.p.waitForTimeout(250); }
    await t.cabe(`${r} ${nome}`);
    await t.p.screenshot({ path: `${OUT}aberturas-${n}-${nome}.png`, fullPage: n !== 'aprender' });
  }
  // Toda ficha cabe na tela.
  for (const a of ABERTURAS) { await t.go(`aberturas/${a.id}`); await t.cabe(`${a.id} ${nome}`); }
  await t.ctx.close();
}

try {
  const r = await Promise.allSettled([estudo(), pretas(), partida(), fotos(1440, 900, 'light'), fotos(1440, 900, 'dark'), fotos(390, 844, 'light'), fotos(390, 844, 'dark')]);
  const ruins = r.filter((x) => x.status === 'rejected').map((x) => x.reason);
  ruins.forEach((e) => console.error(e));
  assert.deepEqual(erros, []);
  assert.equal(ruins.length, 0);
  console.log('Aberturas: tudo certo no navegador.');
} finally {
  if (erros.length) console.log('Erros:', erros);
  await browser.close();
  server.close();
}
