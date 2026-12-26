// O básico: uma lição de cada seção até o fim, erro, nova tentativa, recarregar. TODAS=1 faz as 20.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serve } from '../../scripts/serve.mjs';
import { Chess } from '../../public/vendor/chess.js';
import { LICOES, XP, denovo, licaoDe, podeMover, toma } from '../../public/js/data/basico.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = fileURLToPath(new URL('./out/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const { server, url } = await serve();
const browser = await chromium.launch();
const errors = [];

async function open(state = {}, { theme = 'light', width = 1440, height = 900 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.addInitScript((s) => { if (!localStorage.getItem('chessio:v1')) localStorage.setItem('chessio:v1', s); }, JSON.stringify({ v: 1, prefs: { theme, sound: false }, ...state }));
  ctx.setDefaultTimeout(8000);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const go = async (r) => { await page.goto(`${url}#/${r}`); await page.waitForSelector('main[data-page="basico"] h1'); };
  const tap = async (sq) => { const b = await page.locator(`[data-sq="${sq}"]`).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
  const shot = async (n) => {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(over <= 0, `${n} passa da tela: ${over}`);
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${OUT}basico-${n}.png` });
  };
  return { ctx, page, go, tap, shot, salvo: () => page.evaluate(() => JSON.parse(localStorage.getItem('chessio:v1'))) };
}

// Caminho mais curto de um nível de alvos.
function caminho(l, n) {
  let fila = [{ fen: denovo(n.fen), falta: n.alvos, p: [] }];
  const vi = new Set();
  while (fila.length) {
    const prox = [];
    for (const s of fila) {
      for (const m of new Chess(s.fen, { skipValidation: true }).moves({ verbose: true })) {
        if (!podeMover(l, m.piece) || toma(m.after, m.to)) continue;
        const falta = s.falta.filter((a) => a !== m.to);
        const p = [...s.p, m.lan];
        if (!falta.length) return p;
        const fen = denovo(m.after);
        if (!vi.has(fen + falta)) { vi.add(fen + falta); prox.push({ fen, falta, p }); }
      }
    }
    fila = prox;
  }
  throw new Error('sem caminho');
}
const NOME = { q: 'dama', r: 'torre', n: 'cavalo', b: 'bispo' };
const minha = (page) => page.waitForFunction(() => document.querySelector('.bs-conta') && !document.querySelector('.bom, .ruim'));

async function joga(t, uci) {
  // Espera a vez: clicar escolhe a peça.
  for (let k = 0; k < 40; k += 1) {
    await t.tap(uci.slice(0, 2));
    if (await t.page.locator(`[data-sq="${uci.slice(0, 2)}"].sel`).count()) break;
    await t.page.waitForTimeout(100);
  }
  await t.tap(uci.slice(2, 4));
  if (uci[4]) await t.page.getByRole('button', { name: NOME[uci[4]], exact: true }).click();
}
async function resolve(t, l, n) {
  await minha(t.page);
  const lances = n.modo === 'alvos' ? caminho(l, n) : n.modo === 'casas' ? n.sol : n.lances.filter((_, i) => i % 2 === 0).map((x) => x[0]);
  for (const u of lances) await joga(t, u);
  await t.page.waitForSelector('.bom');
}
const segue = (t) => t.page.locator('.bs-acoes .btn.primary').click();

async function licao(t, id, { de = 0, foto } = {}) {
  const l = licaoDe(id);
  for (let i = de; i < l.niveis.length; i += 1) {
    await resolve(t, l, l.niveis[i]).catch((e) => { throw new Error(`${id} ${i + 1}: ${e.message.split('\n')[0]}`); });
    assert.match(await t.page.locator('.bs-conta').innerText(), new RegExp(`Lances\\s+${l.niveis[i].meta}\\s+Meta\\s+${l.niveis[i].meta}`));
    if (foto && i === l.niveis.length - 1) await t.shot(`${foto}-certo`);
    await segue(t);
  }
  await t.page.waitForSelector('.bs-fim');
}

try {
  if (process.env.TODAS) {
    const cada = async (k) => {
      const t = await open();
      for (const l of LICOES.filter((_, i) => i % 4 === k)) { await t.go(`basico/${l.id}`); await t.page.waitForFunction((x) => document.querySelector('h1')?.textContent === x, l.nome); await licao(t, l.id); assert.equal((await t.salvo()).basico[l.id].stars, 3); }
      await t.ctx.close();
    };
    await Promise.all([0, 1, 2, 3].map(cada));
  }
  await Promise.all([
    // 1. Peças: lista, erro em casa atacada, regra explicada, recarregar no meio, XP uma vez.
    (async () => {
      const t = await open();
      const { page } = t;
      await t.go('basico');
      assert.equal(await page.locator('.bs-card').count(), 20);
      assert.equal(await page.locator('.bs-card.prox').getAttribute('data-id'), 'torre');
      assert.equal(await page.locator('.side-link[aria-current]').innerText(), 'Aprender');
      await t.shot('lista-claro');
      await page.locator('.bs-card.prox').click();
      await page.waitForSelector('.bs-aula');
      const l = licaoDe('torre');
      await t.tap('d4'); await t.tap('e5');
      await page.getByText('só anda reto').waitFor();
      for (let i = 0; i < 4; i += 1) { await resolve(t, l, l.niveis[i]); await segue(t); }
      await minha(page);
      await t.shot('torre-claro');
      await joga(t, 'a1a5'); // o bispo em c3 alcança
      await page.waitForSelector('.ruim');
      await page.getByText('estava atacada').waitFor();
      await t.shot('torre-erro');
      await page.reload();
      await page.waitForFunction(() => document.querySelector('.bs-pontos [aria-current]')?.textContent === '5');
      assert.deepEqual((await t.salvo()).basico.torre.niveis, [3, 3, 3, 3]);
      await t.go('basico');
      await page.getByText('4 de 6').waitFor();
      await t.go('basico/torre');
      await minha(page);
      await joga(t, 'a1a5');
      await page.getByRole('button', { name: 'Tentar de novo' }).click();
      await resolve(t, l, l.niveis[4]);
      assert.match(await page.locator('.bs-conta').innerText(), /Lances\s+5\s+Meta\s+4/); // o erro conta
      await segue(t);
      await licao(t, 'torre', { de: 5 });
      let s = await t.salvo();
      assert.deepEqual([s.basico.torre.niveis[4], s.basico.torre.stars, s.xp, s.lessons], [2, 3, XP, {}]);
      await t.shot('fim-claro');
      await page.getByRole('button', { name: 'Refazer' }).click();
      await licao(t, 'torre');
      s = await t.salvo();
      assert.equal(s.xp, XP, 'XP só uma vez');
      assert.equal(s.basico.torre.niveis[4], 3, 'melhor nota fica');
      await page.getByRole('button', { name: 'Próxima lição: Bispo' }).click();
      await page.waitForFunction(() => location.hash === '#/basico/bispo' && document.querySelector('.bs-aula h1')?.textContent === 'Bispo');
      await t.ctx.close();
    })(),
    // 2. Fundamentos no celular, com erro que o rival castiga.
    (async () => {
      const t = await open({}, { width: 390, height: 844 });
      await t.go('basico');
      await t.shot('lista-celular');
      await t.go('basico/captura');
      const l = licaoDe('captura');
      for (let i = 0; i < 3; i += 1) { await resolve(t, l, l.niveis[i]); await segue(t); }
      await minha(t.page);
      await t.shot('captura-celular');
      await joga(t, 'e7f7'); // o rei toma a dama
      await t.page.getByText(/toma a sua dama/).waitFor();
      await t.shot('captura-celular-erro');
      await t.page.getByRole('button', { name: 'Tentar de novo' }).click();
      await licaoAte(t, 'captura', 3);
      await t.ctx.close();
    })(),
    // 3. Especiais no escuro: escolhe a peça, afoga não vale.
    (async () => {
      const t = await open({ basico: { torre: { niveis: [3, 3, 3, 3, 3, 3], stars: 3, doneAt: 'x' }, bispo: { niveis: [3, 1] } } }, { theme: 'dark' });
      await t.go('basico');
      assert.equal(await t.page.locator('.bs-card.prox').getAttribute('data-id'), 'bispo');
      await t.shot('lista-escuro');
      await t.go('basico/arrumar');
      await minha(t.page);
      await t.shot('arrumar-escuro');
      await t.go('basico/promocao');
      await t.page.waitForFunction(() => document.querySelector('h1').textContent === 'Promoção');
      await licao(t, 'promocao', { foto: 'promocao-escuro' });
      await t.go('basico/afogado');
      await t.page.waitForFunction(() => document.querySelector('h1').textContent === 'Rei afogado');
      await joga(t, 'd5d7');
      await t.page.getByText('É empate').waitFor();
      await t.ctx.close();
    })(),
    // 4. Um passo além, no escuro e no celular. Teclado também joga.
    (async () => {
      const t = await open({}, { theme: 'dark', width: 390, height: 844 });
      await t.go('basico/rival');
      await t.page.waitForTimeout(1300);
      await t.shot('rival-escuro-celular');
      await licao(t, 'rival', { foto: 'rival-escuro-celular' });
      await t.page.getByRole('button', { name: 'Ver todas as lições' }).click();
      await t.page.waitForSelector('.bs-card');
      await t.go('basico/torre');
      await t.page.waitForFunction(() => document.querySelector('h1').textContent === 'Torre');
      await t.page.locator('[data-sq="e2"]').focus(); // o tabuleiro começa em e2
      for (const k of ['ArrowUp', 'ArrowUp', 'ArrowLeft', 'Enter', 'ArrowUp', 'ArrowUp', 'ArrowUp', 'Enter']) await t.page.keyboard.press(k);
      await t.page.waitForSelector('.bom');
      await t.ctx.close();
    })(),
  ]);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.close();
}

// Depois de um erro no nível: conta de lances é outra, então só resolve.
async function licaoAte(t, id, de) {
  const l = licaoDe(id);
  for (let i = de; i < l.niveis.length; i += 1) { await resolve(t, l, l.niveis[i]); await segue(t); }
  await t.page.waitForSelector('.bs-fim');
}
