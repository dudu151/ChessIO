// Abre o site de verdade. Joga, troca tema, tira foto.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serve } from '../../scripts/serve.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const OUT = fileURLToPath(new URL('./out/', import.meta.url));
mkdirSync(OUT, { recursive: true });

const { server, url } = await serve();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
// Capa do YouTube: falsa no teste. Não depende da rede.
await page.route('https://i.ytimg.com/**', (r) => r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"/>' }));
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('requestfailed', (r) => errors.push(`falhou ${r.url()}`));
const shot = (name) => page.screenshot({ path: `${OUT}${name}.png` });
const go = async (r) => { await page.goto(`${url}#/${r}`); await page.waitForSelector(`main[data-page="${r.split('/')[0]}"]`); };
const click = async (sq) => { const b = await page.locator(`[data-sq="${sq}"]`).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };

try {
  for (const r of ['aprender', 'jogar', 'puzzles', 'mates', 'aberturas', 'videos', 'amigos', 'perfil', 'ajustes']) {
    await go(r);
    assert.ok((await page.locator('main').innerText()).length > 10, `${r} vazia`);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(over <= 0, `${r} passa da tela: ${over}`);
  }
  await go('aprender');
  await page.waitForTimeout(300);
  await shot('aprender-claro');

  await go('jogar');
  await shot('jogar-inicio');
  await page.getByRole('button', { name: 'Começar partida' }).click();
  await click('e2');
  assert.equal(await page.locator('.sq.dest').count(), 2);
  await click('e4');
  await page.waitForFunction(() => document.querySelectorAll('.moves li span')[1]?.textContent, null, { timeout: 20000 });
  // Arrastar
  const from = await page.locator('[data-sq="d2"]').boundingBox();
  await page.mouse.move(from.x + 20, from.y + 20);
  await page.mouse.down();
  await page.mouse.move(from.x + 30, from.y - 40, { steps: 4 });
  await page.mouse.move(from.x + 20, from.y - from.height + 20, { steps: 4 });
  await page.mouse.up();
  await page.waitForFunction(() => document.querySelectorAll('.moves li span')[3]?.textContent, null, { timeout: 20000 });
  assert.match(await page.locator('.moves li').nth(1).innerText(), /d3/);
  await page.waitForTimeout(300);
  await shot('jogar-partida');
  await page.getByRole('button', { name: 'Desistir' }).click();
  await page.locator('dialog').getByRole('button', { name: 'Desistir' }).click();
  await page.getByText('Você perdeu').waitFor();
  await page.locator('dialog').getByRole('button', { name: 'Ver tabuleiro' }).click();
  await go('perfil');
  assert.equal(await page.locator('.games li').count(), 1);
  await shot('perfil');

  await go('ajustes');
  await page.getByRole('button', { name: 'Escuro', exact: true }).click();
  await page.getByRole('button', { name: 'Relevo' }).click();
  await page.reload();
  await page.waitForSelector('.pick');
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
  await page.waitForTimeout(200);
  await shot('ajustes-escuro');
  await go('aprender');
  await page.waitForTimeout(300);
  await shot('aprender-escuro');

  await page.setViewportSize({ width: 390, height: 844 });
  await go('jogar');
  await page.waitForTimeout(200);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'celular passa da tela');
  await shot('celular');
  assert.deepEqual(errors, []);
  console.log('Tudo certo no navegador.');
} finally {
  if (errors.length) console.log('Erros:', errors);
  await browser.close();
  server.close();
}
