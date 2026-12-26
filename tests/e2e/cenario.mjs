// Cenário da trilha: inteiro na tela, fora do painel, troca com a unidade. Menu "Mais" no celular.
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

async function open(width, height, motion = 'auto') {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript((m) => localStorage.setItem('chessio:v1', JSON.stringify({ v: 1, lessons: { 'pense-1': { stars: 3 } }, prefs: { motion: m } })), motion);
  await page.goto(`${url}#/aprender`);
  await page.waitForSelector('.barra');
  await page.waitForTimeout(400);
  return page;
}

try {
  await Promise.all([[1440, 900], [1280, 720], [1920, 1080], [1366, 600]].map(async ([w, height]) => {
    const page = await open(w, height);
    const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const passagem = await page.evaluate(() => document.querySelector('.k-cavalo .sec-head').getBoundingClientRect().top + scrollY - innerHeight * 0.45);
    const vistas = new Set();
    for (const [nome, y] of [['comeco', 0], ['meio', total * 0.25], ['passagem', passagem], ['depois', passagem + 700], ['fim', total]]) {
      await page.evaluate((v) => scrollTo(0, v), y);
      await page.waitForTimeout(620);
      const r = await page.evaluate(() => {
        const all = [...document.querySelectorAll('.canto:not([hidden]) .cena')];
        const c = all[0]?.getBoundingClientRect();
        const p = document.querySelector('.rail').getBoundingClientRect();
        return { n: all.length, nome: all[0]?.classList[1], livre: innerHeight - p.bottom, ok: !c || (c.top >= p.bottom && c.bottom <= innerHeight && c.left >= 0 && c.right <= innerWidth) };
      });
      assert.ok(r.ok, `${w}x${height} ${nome}: cenário cortado ou atrás do painel`);
      assert.equal(r.n, r.livre < 230 ? 0 : 1, `${w}x${height} ${nome}: ${r.n} cenas com ${r.livre}px livres`);
      vistas.add(r.nome);
      if (['comeco', 'meio', 'passagem'].includes(nome)) await page.screenshot({ path: `${OUT}cenario-${w}-${nome}.png` });
    }
    if (height > 600) assert.ok(vistas.size >= 3, `${w}: cenário não troca`);
    await page.close();
  }));

  // Sem movimento: troca na hora, nada anima.
  const calmo = await open(1440, 900, 'off');
  await calmo.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await calmo.waitForSelector('.canto .c-poltrona');
  assert.deepEqual(await calmo.evaluate(() => [document.querySelectorAll('.canto .cena').length, document.querySelector('.canto').getAnimations({ subtree: true }).length]), [1, 0]);
  await calmo.close();

  const cel = await open(390, 844);
  const nav = cel.locator('.side');
  assert.equal(await nav.locator('.side-link:visible').count(), 5);
  await nav.getByRole('button', { name: 'Mais' }).click();
  assert.equal(await nav.locator('.side-link:visible').count(), 10);
  await cel.screenshot({ path: `${OUT}menu-mais.png` });
  await cel.keyboard.press('Escape');
  assert.equal(await nav.locator('.side-link:visible').count(), 5);
  await nav.getByRole('button', { name: 'Mais' }).click();
  await nav.getByRole('link', { name: 'Ajustes' }).click();
  await cel.waitForSelector('main[data-page="ajustes"]');
  assert.equal(await nav.locator('.side-link:visible').count(), 5, 'fecha ao trocar de aba');
  await cel.waitForFunction(() => !document.querySelector('.side-mark').getAnimations().length);
  const off = await cel.evaluate(() => { const [a, b] = ['.side-mark', '.mais'].map((s) => document.querySelector(s).getBoundingClientRect()); return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); });
  assert.ok(off < 1, 'marca devia ficar no Mais');
  assert.ok(await cel.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('.side').scrollWidth <= innerWidth));
  await cel.screenshot({ path: `${OUT}menu-ajustes.png` });
  assert.deepEqual(errors, []);
  console.log('Cenário e menu certos.');
} finally {
  await browser.close();
  server.close();
}
