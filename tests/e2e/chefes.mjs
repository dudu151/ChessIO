// Partidas de lição até o fim: vitória, derrota, empate, promoção, meta que passa e que falha.
// Curto: posições perto do fim. TODAS=1: joga também as partidas de verdade, do começo ao fim (uns 2 minutos).
// SO=repete,tatica1-5: só essas.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serve } from '../../scripts/serve.mjs';
import { Chess } from '../../public/vendor/chess.js';
import { Engine } from '../../public/js/core/engine.js';
import { nodePort } from '../node-port.mjs';
import { NODES, READY } from '../../public/js/data/trilha.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = fileURLToPath(new URL('./out/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const DATA = {};
for (const u of READY) Object.assign(DATA, (await import(`../../public/js/data/licoes/${u}.js`)).default);

const { server, url } = await serve();
const browser = await chromium.launch();
const errors = [];
const NAME = { p: 'peão', n: 'cavalo', b: 'bispo', r: 'torre', q: 'dama', k: 'rei' };
const labels = (fen) => new Chess(fen).board().flat().filter(Boolean).map((p) => `${p.square}, ${NAME[p.type]} ${p.color === 'w' ? 'branco' : 'preto'}`).sort().join('|');

// Abre a lição com tudo antes dela feito. step: troca a partida por outra, no leitor de verdade.
async function open(id, step, { theme = 'light', width = 1440, height = 900 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  ctx.setDefaultTimeout(30000);
  const before = Object.fromEntries(NODES.slice(0, NODES.findIndex((n) => n.id === id)).map((n) => [n.id, { stars: 1 }]));
  await ctx.addInitScript((s) => { if (!localStorage.getItem('chessio:v1')) localStorage.setItem('chessio:v1', s); }, JSON.stringify({ v: 1, prefs: { theme, sound: false }, lessons: before }));
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${id}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`${id}: ${m.text()}`));
  if (step) await page.route(`**/licoes/${id.split('-')[0]}.js`, (r) => r.fulfill({ contentType: 'text/javascript', body: `export default ${JSON.stringify({ [id]: { xp: 20, steps: [{ me: 'w', botElo: 3000, ...step, type: 'partida' }] } })};` }));
  const t = {
    ctx, page, id, me: step?.me || 'w',
    go: async () => { await page.goto(`${url}#/licao/${id}`); await page.waitForSelector('.lesson'); },
    tap: async (sq) => { const b = await page.locator(`[data-sq="${sq}"]`).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); },
    state: () => page.evaluate(() => JSON.parse(localStorage.getItem('chessio:v1'))),
    main: () => page.locator('.lesson-go').click(),
    has: (text) => page.getByText(text).first().waitFor(),
    shot: async (n) => {
      await page.waitForTimeout(500);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(over <= 0, `${n} passa da tela: ${over}`);
      await page.screenshot({ path: `${OUT}chefe-${n}.png` });
    },
  };
  // Anota o nome de cada som pedido.
  await page.route('**/core/sound.js', async (r) => {
    const res = await r.fetch();
    const from = 'if (!Object.hasOwn(SOUNDS, name)) return;';
    const body = (await res.text()).replace(from, `${from} (window.sons ??= []).push(name);`);
    assert.ok(body.includes('window.sons'), 'play() mudou: ajuste o teste');
    await r.fulfill({ response: res, body });
  });
  t.heard = async (name) => assert.equal((await page.evaluate(() => window.sons || [])).filter((n) => ['win', 'solved', 'end', 'lesson'].includes(n)).at(-1), name, `${id}: som`);
  await t.go();
  return t;
}

// Um lance do aluno. Volta 'fim', 'aviso' ou 'segue' (com a resposta do rival já em chess).
async function turn(t, chess, uci, n) {
  const { page } = t;
  await t.tap(uci.slice(0, 2));
  await t.tap(uci.slice(2, 4));
  if (uci[4]) await page.getByRole('button', { name: NAME[uci[4]], exact: true }).click();
  chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  const what = await (await page.waitForFunction((k) => {
    if (document.querySelector('.lesson-foot.good, .lesson-foot.bad')) return 'fim';
    if ([...document.querySelectorAll('.lesson-panel .btn')].some((b) => b.textContent === 'Jogar assim')) return 'aviso';
    const same = document.querySelector('.meter b')?.textContent.split('/')[0] === String(k);
    return same && document.querySelector('.bubble b').textContent.startsWith('Ele jogou') && 'segue';
  }, n)).jsonValue();
  if (what === 'segue') await sync(t, chess);
  if (what === 'fim' && !chess.isGameOver()) await sync(t, chess, true);
  return what;
}

// Acha o lance do rival pelas peças na tela.
async function sync(t, chess, maybe = false) {
  const seen = await t.page.locator('[data-sq][aria-label*=","]').evaluateAll((l) => l.map((x) => x.getAttribute('aria-label')).sort().join('|'));
  if (maybe && labels(chess.fen()) === seen) return; // a meta acabou no lance do aluno
  const m = chess.moves({ verbose: true }).find((x) => labels(x.after) === seen);
  assert.ok(m, `${t.id}: tela não bate com lance legal: ${chess.fen()}`);
  chess.move(m.san);
}

// Joga até o fim da partida. pick(chess) escolhe o lance. Volta quantos lances o aluno fez.
async function play(t, fen, pick) {
  const chess = new Chess(fen);
  for (let n = 1; n < 200; n += 1) {
    const what = await turn(t, chess, await pick(chess, n), n);
    if (what === 'aviso') {
      await t.page.getByRole('button', { name: 'Jogar assim' }).click();
      const next = await (await t.page.waitForFunction(() => (document.querySelector('.lesson-foot.good, .lesson-foot.bad') ? 'fim' : document.querySelector('.bubble b').textContent.startsWith('Ele jogou') && 'segue'))).jsonValue();
      if (next === 'segue') await sync(t, chess);
      else if (!chess.isGameOver()) await sync(t, chess, true);
      if (next === 'fim') return { n, chess };
    } else if (what === 'fim') return { n, chess };
  }
  return assert.fail('partida sem fim');
}
const list = (...moves) => (_, n) => moves[(n - 1) % moves.length];

// Tela de fim da lição: estrelas, XP uma vez só, botão certo.
async function ended(t, { stars, xp, next = 'Próxima lição' }) {
  await t.main();
  await t.page.getByRole('img', { name: `${stars} de 3 estrelas` }).waitFor();
  await t.heard('lesson');
  // Aviso de XP e de conquista não tapa nada da tela de fim.
  await t.page.locator('.toast.xp').waitFor();
  await t.page.waitForTimeout(400);
  const hit = await t.page.evaluate(() => {
    const boxes = (q) => [...document.querySelectorAll(q)].map((e) => [e.className?.baseVal ?? e.className, e.getBoundingClientRect()]).filter(([, r]) => r.width);
    return boxes('.toast').flatMap(([, a]) => boxes('.end > *, .lesson-foot, .lesson-x, .lesson-prog').filter(([, b]) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom).map(([n]) => n));
  });
  assert.deepEqual(hit, [], `${t.id}: aviso tapa a tela de fim`);
  const s = await t.state();
  assert.equal(s.lessons[t.id].stars, stars, t.id);
  assert.equal(s.xp, xp, `${t.id}: XP`);
  assert.equal(await t.page.locator('.lesson-go').textContent(), next);
}

const DUEL = '6k1/1p3ppp/8/8/8/8/1r3PPP/R5K1 w - - 0 1'; // a1a8 dá mate. Perder tempo leva mate.
const STALE = '7k/8/6K1/8/8/8/8/5Q2 w - - 0 1'; // f1f7 afoga. f1f8 dá mate.
const LOOP = 'k7/8/8/K7/8/8/8/1R6 w - - 0 1'; // o rei preto só anda entre a8 e a7

const short = {};

// Chefe: perde, recomeça, ganha. A derrota apagada não tira estrela.
short.perdeEGanha = async () => {
  const t = await open('tatica1-5', { fen: DUEL, goal: 'vencer', coach: false });
  assert.equal(await t.page.getByRole('button', { name: 'O que ele quer?' }).count(), 0, 'chefe é sem ajuda');
  const lost = await play(t, DUEL, list('a1a3'));
  assert.ok(lost.chess.isCheckmate() && lost.chess.turn() === 'w');
  await t.has('Você jogou até o fim');
  await t.shot('derrota-claro-1440');
  await t.page.getByRole('button', { name: 'Recomeçar' }).click();
  await play(t, DUEL, list('a1a8'));
  await t.has('Xeque-mate. Você ganhou');
  await t.has('Em 1 lance.');
  assert.equal(await t.page.locator('.piece.fallen').count(), 1, 'rei caído');
  await t.heard('win');
  await t.shot('vitoria-claro-1440');
  await ended(t, { stars: 3, xp: 20 });
  await t.shot('fim-claro-1440');
  await t.main();
  await t.page.waitForFunction(() => location.hash === '#/licao/gambito1-1');
  await t.page.waitForSelector('.lesson .coach-row');
  // Refazer e perder: metade do XP, estrela boa fica.
  await t.go();
  await play(t, DUEL, list('a1a3'));
  await t.main();
  await t.page.getByRole('img', { name: '1 de 3 estrelas' }).waitFor();
  const s = await t.state();
  assert.deepEqual([s.lessons['tatica1-5'].stars, s.xp], [3, 30]);
  await t.ctx.close();
};

short.perdeChefe = async () => {
  const t = await open('tatica2-5', { fen: DUEL, goal: 'vencer', coach: false }, { theme: 'dark', width: 390, height: 844 });
  await play(t, DUEL, list('a1a3'));
  await t.heard('end');
  await t.shot('derrota-escuro-390');
  // Unidade seguinte ainda em obra: volta para a trilha.
  await ended(t, { stars: 1, xp: 20, next: 'Voltar para a trilha' });
  await t.shot('fim-escuro-390');
  await t.main();
  await t.page.waitForSelector('main[data-page="aprender"]');
  await t.ctx.close();
};

short.afogaChefe = async () => {
  const t = await open('tatica1-5', { fen: STALE, goal: 'vencer', coach: false }, { width: 390, height: 844 });
  await play(t, STALE, list('f1f7'));
  await t.has('Rei afogado: sem lance e sem xeque.');
  await t.heard('end');
  await t.shot('empate-claro-390');
  await ended(t, { stars: 2, xp: 20 });
  await t.ctx.close();
};

short.repete = async () => {
  const t = await open('tatica1-5', { fen: LOOP, goal: 'vencer', coach: false }, { theme: 'dark', width: 1024, height: 768 });
  const { chess } = await play(t, LOOP, list('b1b2', 'b2b1'));
  assert.equal(chess.history().length, 8);
  await t.has('A mesma posição apareceu três vezes.');
  await t.shot('empate-escuro-1024');
  await ended(t, { stars: 2, xp: 20 });
  await t.shot('fim-escuro-1024');
  await t.ctx.close();
};

// Aluno promove e dá mate. Rival também promove. Sair no meio e voltar começa do zero.
short.promove = async () => {
  const mine = 'k7/7P/1K6/8/8/8/8/8 w - - 0 1';
  const a = await open('tatica1-5', { fen: mine, goal: 'vencer', coach: false });
  await play(a, mine, list('h7h8q'));
  await ended(a, { stars: 3, xp: 20 });
  await a.ctx.close();

  const his = '8/8/8/8/8/1k6/p7/3K4 w - - 0 1';
  const t = await open('tatica1-5', { fen: his, goal: 'vencer', coach: false });
  const c = new Chess(his);
  assert.equal(await turn(t, c, 'd1d2', 1), 'segue');
  assert.equal(c.get('a1')?.type, 'q');
  await t.has('Ele jogou peão para a1 e vira dama');
  await t.page.locator('.lesson-x').click();
  assert.equal((await t.state()).lessons['tatica1-5'], undefined);
  await t.ctx.close();
};

short.saiEVolta = async () => {
  const t = await open('tatica1-5');
  await t.main();
  const { fen } = DATA['tatica1-5'].steps.at(-1);
  await turn(t, new Chess(fen), 'e2e4', 1);
  await t.page.locator('.lesson-x').click();
  await t.page.locator('dialog').getByRole('button', { name: 'Continuar' }).click();
  await t.page.locator('.lesson-x').click();
  await t.page.locator('dialog').getByRole('button', { name: 'Sair' }).click();
  await t.page.waitForSelector('main[data-page="aprender"]');
  const s = await t.state();
  assert.deepEqual([s.lessons['tatica1-5'], s.xp || 0], [undefined, 0]);
  await t.go();
  await t.main();
  await t.page.waitForSelector('.meter');
  assert.equal(await t.page.locator('.meter b').first().textContent(), '0');
  // Sai no meio da resposta do rival e entra de novo: nada velho aparece.
  await t.tap('d2'); await t.tap('d4');
  await t.page.goto(`${url}#/aprender`);
  await t.page.waitForSelector('main[data-page="aprender"]');
  await t.go();
  await t.main();
  await turn(t, new Chess(fen), 'g1f3', 1);
  await t.ctx.close();
};

// Meta 'limpa': aviso, voltar lance, empate cedo falha, tentar de novo e ganhar.
short.limpaEmpata = async () => {
  const t = await open('graca-5', { fen: STALE, goal: 'limpa', moves: 5, erros: 1 }, { width: 390, height: 844 });
  await t.page.waitForSelector('.meter');
  const c = new Chess(STALE);
  assert.equal(await turn(t, c, 'f1f7', 1), 'aviso');
  await t.has('Isso empata: o rei dele não tem lance.');
  await t.shot('aviso-claro-390');
  await t.page.getByRole('button', { name: 'Voltar lance' }).click();
  await t.page.getByText('0/5').waitFor();
  await play(t, STALE, list('f1f7'));
  await t.has('Empate cedo demais');
  await t.shot('empate-cedo-claro-390');
  await t.main();
  await play(t, STALE, list('f1f8'));
  await ended(t, { stars: 2, xp: 20 });
  await t.ctx.close();
};

// Meta 'limpa': dama dada, falha. Depois passa sem erro.
short.limpaFalha = async () => {
  const fen = '4k3/pppp4/8/8/8/8/PPPP4/3QK3 w - - 0 1';
  const t = await open('graca-5', { fen, goal: 'limpa', moves: 3, erros: 0 }, { theme: 'dark', width: 390, height: 844 });
  await play(t, fen, list('d1g4', 'g4d7'));
  await t.has('Erros demais');
  await t.shot('erros-escuro-390');
  await t.main();
  await play(t, fen, async (c) => (await brain.analyse(c.fen(), { depth: 10 })).bestmove);
  await t.has('Nenhum erro feio');
  await t.heard('solved');
  await t.shot('meta-escuro-390');
  await ended(t, { stars: 2, xp: 20 });
  await t.ctx.close();
};

// As partidas de verdade. Aluno forte ganha, aluno péssimo perde.
async function long() {
  const ids = Object.keys(DATA).filter((id) => (!process.env.SO || process.env.SO.includes(id)) && ['vencer', 'limpa'].includes(DATA[id].steps.at(-1).goal));
  const jobs = ids.flatMap((id) => [[id, true], [id, false]]);
  await Promise.all([0, 1, 2].map(async () => {
    const e = new Engine(nodePort);
    while (jobs.length) {
      const [id, strong] = jobs.shift();
      const step = DATA[id].steps.at(-1);
      const t = await open(id);
      await t.main();
      const best = async (c) => (await e.analyse(c.fen(), { depth: 12 })).bestmove;
      const worst = async (c) => (await e.analyse(c.fen(), { depth: 5, multipv: 40 })).lines.at(-1).move;
      const { n, chess } = await play(t, step.fen, strong ? best : worst);
      const title = await t.page.locator('.say-title').textContent();
      const boss = step.goal === 'vencer';
      console.log(`${id} ${strong ? 'forte' : 'péssimo'}: ${title}, ${n} lances${chess.isGameOver() ? ', acabou no tabuleiro' : ''}`);
      if (strong) assert.match(title, boss ? /Você ganhou/ : /Você ganhou|Meta batida/, id);
      else assert.match(title, boss ? /jogou até o fim/ : /Erros demais|levou mate/, id);
      if (!strong && !boss) {
        await t.main();
        assert.equal(await t.page.locator('.meter b').first().textContent(), `0/${step.moves}`);
        await play(t, step.fen, best);
      }
      const last = id === 'tatica2-5';
      await ended(t, { stars: strong ? 3 : boss ? 1 : 2, xp: DATA[id].xp, next: last ? 'Voltar para a trilha' : 'Próxima lição' });
      if (!last) {
        await t.main();
        const next = NODES[NODES.findIndex((x) => x.id === id) + 1].id;
        await t.page.waitForFunction((x) => location.hash === `#/licao/${x}`, next);
        await t.page.waitForSelector('.lesson .coach-row');
      }
      await t.ctx.close();
    }
    e.destroy();
  }));
  console.log('Partidas de verdade jogadas até o fim.');
}

const brain = new Engine(nodePort);
try {
  const bad = [];
  const jobs = Object.entries(short).filter(([k]) => !process.env.SO || process.env.SO.split(',').includes(k));
  await Promise.all([0, 1, 2].map(async () => {
    while (jobs.length) {
      const [name, run] = jobs.shift();
      await run().catch((e) => bad.push(`${name}: ${e.stack}`));
    }
  }));
  assert.equal(bad.join('\n'), '');
  if (process.env.TODAS) await long();
  assert.deepEqual(errors, []);
  console.log('Partidas de lição certas até o fim.');
} finally {
  if (errors.length) console.log('Erros:', errors);
  brain.destroy();
  await browser.close();
  server.close();
}
