// Faz uma lição inteira no navegador, erra um passo, passa no teste de pular e joga uma partida.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serve } from '../../scripts/serve.mjs';
import { Chess } from '../../public/vendor/chess.js';
import { NODES, READY } from '../../public/js/data/trilha.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = fileURLToPath(new URL('./out/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const DATA = {};
for (const u of READY) Object.assign(DATA, (await import(`../../public/js/data/licoes/${u}.js`)).default);
const ALL = Object.values(DATA).flatMap((l) => l.steps);

const { server, url } = await serve();
const browser = await chromium.launch();
const errors = [];

async function open(state = {}, { theme = 'light', width = 1440, height = 900 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  await ctx.addInitScript((s) => { if (!localStorage.getItem('chessio:v1')) localStorage.setItem('chessio:v1', s); }, JSON.stringify({ v: 1, prefs: { theme, sound: false }, ...state }));
  ctx.setDefaultTimeout(8000);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const go = async (r) => { await page.goto(`${url}#/${r}`); await page.waitForSelector(`main[data-page="${r.split('/')[0]}"]`); };
  const shot = (n) => page.screenshot({ path: `${OUT}licao-${n}.png` });
  const tap = async (sq) => { const b = await page.locator(`[data-sq="${sq}"]`).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
  const fits = async (n) => {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(over <= 0, `${n} passa da tela: ${over}`);
  };
  return { ctx, page, go, shot, tap, fits };
}

const main = (p) => p.locator('.lesson-go');
const state = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('chessio:v1')));

// Acha o passo pela pergunta na tela.
async function current(page) {
  await page.waitForFunction(() => !document.querySelector('.lesson-foot.good, .lesson-foot.bad') && document.querySelector('.lesson-panel .ask, .lesson-panel h2, .lesson-panel h1, .meter'));
  const ask = await page.locator('.lesson-panel .ask, .lesson-panel h2').first().textContent();
  const texts = await page.locator('.option span:last-child').allTextContents();
  const pieces = await page.locator('.board .piece').count();
  const found = ALL.filter((s) => (s.prompt || s.title) === ask && (!texts.length || s.options?.every((o) => texts.includes(o.text))) && (!s.fen || s.fen.split(' ')[0].replace(/[^a-z]/gi, '').length === pieces));
  assert.ok(found.length, `passo não achado: ${ask}`);
  return found[0];
}

async function solve(t, step, { wrong = false } = {}) {
  const { page, tap } = t;
  if (step.type === 'texto') { await main(page).click(); return; }
  if (step.type === 'escolha') {
    const o = step.options.find((x) => !!x.ok !== wrong);
    await page.locator('.option', { hasText: o.text }).first().click();
    await main(page).click();
  } else if (step.type === 'ameaca') {
    await tap(wrong ? ['a1', 'h8', 'a8'].find((s) => !step.targets.includes(s)) : step.targets[0]);
  } else if (step.type === 'lance') {
    if (wrong) {
      const m = new Chess(step.fen).moves({ verbose: true }).find((x) => x.lan !== step.line[0] && !step.alt?.[0]?.includes(x.lan) && !x.promotion && !x.san.includes('#'));
      await tap(m.from); await tap(m.to);
    } else {
      for (let i = 0; i < step.line.length; i += 2) {
        await tap(step.line[i].slice(0, 2)); await tap(step.line[i].slice(2, 4));
        if (i + 2 < step.line.length) await page.waitForTimeout(900);
      }
    }
  }
  await page.waitForSelector(wrong ? '.lesson-foot.bad' : '.lesson-foot.good', { timeout: 5000 });
}

try {
  // 1. Lição inteira, com um erro de cada tipo de tela.
  await (async () => {
    const t = await open();
    const { page } = t;
    await t.go('aprender');
    await page.waitForSelector('.node');
    await t.shot('trilha-claro');
    await page.locator('.node').first().click();
    await page.waitForSelector('.lesson');
    let wrongs = 0;
    let n = 0;
    while (!(await page.locator('.end').count())) {
      const step = await current(page);
      const wrong = wrongs < 1 && step.type === 'lance';
      n += 1;
      if (n === 1) await t.shot('texto-claro');
      if (n === 3) await t.shot('ameaca-claro');
      await solve(t, step, { wrong });
      if (wrong) {
        wrongs += 1;
        await page.waitForSelector('.refute:not(:empty)', { timeout: 20000 });
        await t.shot('errou-claro');
      } else if (step.type === 'lance') await t.shot('certo-claro');
      if (step.type !== 'texto') await main(page).click();
      assert.ok(n < 25, 'lição não acaba');
      await t.fits(`passo ${n}`);
    }
    assert.equal(n, DATA['pense-1'].steps.length + 1, 'passo errado volta uma vez');
    await page.waitForTimeout(900);
    await t.shot('fim-claro');
    const s = await state(page);
    assert.equal(s.lessons['pense-1'].stars, 2);
    assert.equal(s.xp, DATA['pense-1'].xp);
    await main(page).click();
    await page.waitForFunction(() => location.hash === '#/licao/pense-2');
    await t.ctx.close();
  })();

  await Promise.all([
    // 2. Só teclado.
    (async () => {
      const t = await open({ lessons: { 'pense-1': { stars: 3 } } });
      const { page } = t;
      await t.go('licao/pense-2');
      await page.waitForSelector('.lesson');
      await page.keyboard.press('Enter');
      const step = await current(page);
      const [f, r] = [step.targets[0].charCodeAt(0) - 97, Number(step.targets[0][1]) - 1];
      const black = step.fen.split(' ')[1] === 'b';
      const at = black ? [7 - 4, 1] : [4, 6]; // começa em e2
      const want = black ? [7 - f, r] : [f, 7 - r];
      for (let i = at[0]; i !== want[0]; i += Math.sign(want[0] - at[0])) await page.keyboard.press(want[0] > at[0] ? 'ArrowRight' : 'ArrowLeft');
      for (let i = at[1]; i !== want[1]; i += Math.sign(want[1] - at[1])) await page.keyboard.press(want[1] > at[1] ? 'ArrowDown' : 'ArrowUp');
      await page.keyboard.press('Enter');
      await page.waitForSelector('.lesson-foot.good');
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => !document.querySelector('.lesson-foot.good'));
      await page.locator('.lesson-x').click();
      await page.locator('dialog').getByRole('button', { name: 'Sair' }).click();
      await page.waitForSelector('main[data-page="aprender"]');
      await t.ctx.close();
    })(),
    // 3. Pular para uma unidade, fechada, em obra e nivelamento.
    (async () => {
      const t = await open();
      const { page } = t;
      await t.go('licao/abrir-3');
      await page.getByText('Lição fechada').waitFor();
      await t.go('licao/ataque-1');
      await page.getByText('Em obra').waitFor();
      await t.go('licao/pular-abrir');
      await page.waitForSelector('.lesson');
      for (let i = 0; i < 8; i += 1) { await solve(t, await current(page)); await main(page).click(); }
      await page.getByText('Você pulou para cá').waitFor();
      const s = await state(page);
      assert.ok(s.unlocked.abrir && !Object.keys(s.lessons).length);
      await main(page).click();
      await page.waitForFunction(() => location.hash === '#/licao/abrir-1');
      await page.waitForSelector('.lesson');
      await t.ctx.close();
      const p = await open({ placement: { elo: 700, at: '2026-01-01' } });
      await p.go('aprender');
      await p.page.waitForSelector('.node');
      const openNodes = await p.page.locator('.node.open').count();
      assert.equal(openNodes, NODES.filter((x) => ['pense', 'graca', 'mates1', 'abrir', 'tatica1', 'gambito1', 'plano', 'tatica2'].includes(x.unit)).length);
      await p.ctx.close();
    })(),
    // 4. Partida: mate com dama e torre andando sozinho pelo motor do teste.
    (async () => {
      const t = await open({ placement: { elo: 500 } }, { theme: 'dark' });
      const { page } = t;
      await t.go('licao/pense-5');
      await page.waitForSelector('.lesson');
      await main(page).click();
      await page.waitForSelector('.meter');
      await t.tap('e2'); await t.tap('e4');
      await page.getByText('Ele jogou').waitFor({ timeout: 30000 });
      await page.getByRole('button', { name: 'O que ele quer?' }).click();
      await page.waitForFunction(() => /Nada urgente|Ele tem uma ideia/.test(document.querySelector('.bubble').textContent), null, { timeout: 30000 });
      await t.shot('partida-escuro');
      // Dama entregue: o treinador avisa e deixa voltar.
      await t.tap('d1'); await t.tap('g4');
      await page.waitForTimeout(2500);
      await t.ctx.close();
    })(),
    // 5. Fotos em cada tema e tamanho.
    ...[['light', 390, 844], ['dark', 390, 844], ['dark', 1440, 900]].map(async ([theme, width, height]) => {
      const t = await open({ placement: { elo: 700 }, lessons: { 'pense-1': { stars: 3 }, 'pense-2': { stars: 1 } } }, { theme, width, height });
      const { page } = t;
      const tag = `${theme === 'dark' ? 'escuro' : 'claro'}-${width}`;
      await t.go('aprender');
      await page.waitForSelector('.node');
      await page.waitForTimeout(300);
      await t.fits(`trilha ${tag}`);
      await t.shot(`trilha-${tag}`);
      await t.go('licao/pense-3');
      for (const wrong of [false, true, false]) {
        const step = await current(page);
        await page.waitForTimeout(250);
        await t.shot(`${step.type}-${tag}`);
        await t.fits(`${step.type} ${tag}`);
        await solve(t, step, { wrong });
        if (step.type === 'texto') continue;
        await page.waitForTimeout(400);
        await t.shot(`${wrong ? 'errou' : 'certo'}-${tag}`);
        await t.fits(`faixa ${tag}`);
        await main(page).click();
      }
      await t.go('licao/tatica1-1');
      await main(page).click();
      await page.waitForTimeout(300);
      await t.shot(`lance-${tag}`);
      await t.fits(`lance ${tag}`);
      await t.ctx.close();
    }),
  ]);
  assert.deepEqual(errors, []);
  console.log('Lições certas no navegador.');
} finally {
  if (errors.length) console.log('Erros:', errors);
  await browser.close();
  server.close();
}
