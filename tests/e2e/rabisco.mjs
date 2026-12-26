// Setas do aluno: botão direito no PC, segurar e arrastar no toque.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serve } from '../../scripts/serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = fileURLToPath(new URL('./out/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const { server, url } = await serve();
const browser = await chromium.launch();
const errors = [];

async function start(opts) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  // Vez do aluno, sem pergunta: modo livre, depois de 1. e4 e5.
  await page.goto(`${url}#/perfil`);
  await page.waitForSelector('main[data-page="perfil"]');
  await page.evaluate(async () => {
    const { store } = await import('./js/core/store.js');
    store.update((s) => { s.prefs.coach = 'livre'; });
  });
  await page.goto(`${url}#/jogar`);
  await page.getByText('Setas:').waitFor();
  await page.getByRole('button', { name: 'Brancas', exact: true }).click();
  await page.getByRole('button', { name: 'Começar partida', exact: true }).click();
  await page.locator('.play:not(.setup) [data-sq="e2"]').waitFor();
  await page.waitForTimeout(500);
  const mid = async (sq) => { const b = await page.locator(`[data-sq="${sq}"]`).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const kinds = () => page.locator('.riscos > *').evaluateAll((l) => l.map((x) => `${x.tagName} ${x.getAttribute('class').replace('risco ', '')}`));
  const at = (sq) => page.locator(`[data-sq="${sq}"]`).getAttribute('aria-label');
  return { ctx, page, mid, kinds, at };
}

async function mouse() {
  const { ctx, page, mid, kinds, at } = await start({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
  const line = async (a, b) => {
    await page.mouse.move(...await mid(a));
    await page.mouse.down({ button: 'right' });
    await page.mouse.move(...await mid(b), { steps: 4 });
    await page.mouse.up({ button: 'right' });
  };
  await line('e2', 'e4');
  await line('g1', 'f3');
  await line('d8', 'h4');
  await line('h4', 'f2');
  await line('e5', 'd4');
  assert.deepEqual(await kinds(), ['g meu', 'g meu', 'g rival', 'g rival', 'g livre']);
  await line('f7', 'f7');
  assert.equal((await kinds()).at(-1), 'circle rival');
  await page.screenshot({ path: `${OUT}rabisco-escuro.png` });
  assert.match(await at('e2'), /peão/); // desenhar não joga
  await line('e5', 'd4');
  assert.equal((await kinds()).length, 5); // repetir apaga
  // Escolher a peça não apaga o plano. Jogar apaga.
  await page.mouse.click(...await mid('e2'));
  assert.equal((await kinds()).length, 5);
  await page.mouse.click(...await mid('e4'));
  assert.match(await at('e4'), /peão branco/);
  assert.deepEqual(await kinds(), []);
  // Na vez do rival e depois também dá para desenhar. Clique em casa vazia limpa.
  await page.waitForFunction(() => [...document.querySelectorAll('.moves li span')].filter((x) => x.textContent).length >= 2, null, { timeout: 20000 });
  await page.waitForTimeout(400);
  await line('b1', 'c3');
  assert.deepEqual(await kinds(), ['g meu']);
  await page.mouse.click(...await mid('a4'));
  assert.deepEqual(await kinds(), []);
  await ctx.close();
}

async function touch() {
  const { ctx, page, mid, kinds, at } = await start({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const cdp = await ctx.newCDPSession(page);
  const send = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
  const pull = async (a, b, hold) => {
    const [p, q] = [await mid(a), await mid(b)];
    await send('touchStart', p);
    await page.waitForTimeout(hold);
    for (const k of [0.3, 0.6, 1]) await send('touchMove', [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]);
    await send('touchEnd');
  };
  await pull('d2', 'd4', 550);
  await pull('g8', 'f6', 550);
  assert.deepEqual(await kinds(), ['g meu', 'g rival']);
  assert.match(await at('d2'), /peão/);
  await page.screenshot({ path: `${OUT}rabisco-celular.png` });
  // Arraste rápido continua jogando.
  await pull('e2', 'e4', 0);
  assert.match(await at('e4'), /peão branco/);
  assert.deepEqual(await kinds(), []);
  await ctx.close();
}

try {
  await Promise.all([mouse(), touch()]);
  assert.deepEqual(errors, []);
  console.log('rabisco ok');
} finally {
  await browser.close();
  server.close();
}
