// Nenhuma página encosta na borda do navegador, em largura nenhuma.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { serve } from '../../scripts/serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const { server, url } = await serve();
const browser = await chromium.launch();
try {
  await Promise.all([800, 1100, 1241, 1280, 1366].map(async (width) => {
    const page = await browser.newPage({ viewport: { width, height: 720 } });
    await page.route('https://i.ytimg.com/**', (r) => r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg"/>' }));
    for (const id of ['aprender', 'jogar', 'puzzles', 'mates', 'aberturas', 'videos', 'amigos', 'perfil', 'ajustes']) {
      await page.goto(`${url}#/${id}`);
      await page.waitForSelector(`main[data-page="${id}"] *`);
      await page.waitForTimeout(260);
      const gap = await page.evaluate(() => {
        const wide = document.documentElement.clientWidth;
        const boxes = [...document.querySelectorAll('.side, .main, .main > *, .rail, .rail > *')].filter((e) => e.offsetWidth).map((e) => e.getBoundingClientRect());
        return Math.min(...boxes.flatMap((r) => [r.left, wide - r.right]));
      });
      assert.ok(gap >= 20, `${id} em ${width}px: folga de ${gap}px`);
    }
  }));
  console.log('Folga na borda certa.');
} finally {
  await browser.close();
  server.close();
}
