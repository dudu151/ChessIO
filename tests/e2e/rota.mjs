// Link torto não quebra. Sagaz se mexe, e para com movimento reduzido.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { serve } from '../../scripts/serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const { server, url } = await serve();
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(`${url}#/amigos/desafio/w/800/%E0%A4%A`);
  await page.waitForSelector('main[data-page="amigos"]');
  assert.ok((await page.locator('main').innerText()).length > 10);
  await page.goto(`${url}#/aprender`);
  await page.waitForSelector('.sagaz');
  const running = () => page.evaluate(() => document.getAnimations().filter((a) => a.animationName?.startsWith('s-') && a.playState === 'running').length);
  assert.ok(await running() > 0, 'Sagaz parada');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(300);
  assert.equal(await running(), 0);
  console.log('Rotas e animação certas.');
} finally {
  await browser.close();
  server.close();
}
