// Tabuleirinhos desenham só ao chegar perto. Cartão, altura, teclado e filtro seguem inteiros.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { serve } from '../../scripts/serve.mjs';
import { ABERTURAS } from '../../public/js/data/aberturas/index.js';
import { MATES } from '../../public/js/data/mates.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const { server, url } = await serve();
const browser = await chromium.launch();
const errors = [];
try {
  await Promise.all([['aberturas', '.ab-card', '.ab-mini', ABERTURAS.length], ['mates', '.mt-card', '.mt-mini', MATES.length]].map(async ([id, card, mini, total]) => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${url}#/${id}`);
    await page.waitForSelector(card);
    const tall = () => page.evaluate(() => document.documentElement.scrollHeight);
    const full = (i) => page.waitForFunction(([s, k]) => document.querySelectorAll(s)[k].querySelector('.pc'), [mini, i], { timeout: 4000 });
    // Todo cartão já está lá, com texto e link. Só o desenho espera.
    assert.equal(await page.locator(card).count(), total);
    assert.equal(await page.locator(`${card}[href]`).filter({ hasText: /\w/ }).count(), total);
    const before = await tall();
    await full(0);
    assert.equal(await page.locator(`${mini}:empty`).last().count(), 1, 'desenhou tudo de uma vez');
    // Teclado chega ao último: desenha.
    await page.locator(card).nth(total - 1).focus();
    await full(total - 1);
    // Rola tudo: nada fica vazio, altura não muda.
    for (let y = 0; y <= before; y += 500) { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(60); }
    await page.waitForFunction((s) => !document.querySelector(`${s}:empty`), mini, { timeout: 4000 });
    assert.equal(await tall(), before);
    if (id === 'aberturas') {
      // Filtrar e voltar não desenha de novo.
      await page.evaluate(() => scrollTo(0, 0));
      await page.getByRole('button', { name: 'Pretas' }).click();
      assert.equal(await page.locator(card).count(), ABERTURAS.filter((a) => a.lado === 'b').length);
      assert.equal(await page.locator(`${mini}:empty`).count(), 0);
      await page.locator('[data-filtro="lado:"]').click();
      assert.equal(await page.locator(card).count(), total);
      assert.equal(await page.locator(`${mini}:empty`).count(), 0);
    }
    // Some da página com o desenho na fila e volta: desenha.
    assert.equal(await page.evaluate(async () => {
      const { whenNear } = await import('./js/core/perto.js');
      const frame = () => new Promise(requestAnimationFrame);
      const box = document.createElement('div');
      box.style.cssText = 'position:fixed;inset:0';
      document.body.append(box);
      const drawn = new Set();
      const els = Array.from({ length: 8 }, (_, i) => {
        const el = document.createElement('i');
        el.style.cssText = 'display:block;height:9px';
        box.append(el);
        return whenNear(el, () => { drawn.add(i); const t = performance.now(); while (performance.now() - t < 7); });
      });
      while (!drawn.size) await frame();
      els[7].remove();
      for (let i = 0; i < 20; i += 1) await frame();
      const early = drawn.has(7);
      box.append(els[7]);
      for (let i = 0; i < 20; i += 1) await frame();
      box.remove();
      return `${early} ${drawn.size}`;
    }), 'false 8');
    // Sair com desenho na fila não quebra.
    await page.reload();
    await page.waitForSelector(card);
    await page.evaluate(() => { scrollTo(0, 1500); location.hash = '#/amigos'; });
    await page.waitForSelector('main[data-page="amigos"]');
    await page.waitForTimeout(200);
    await page.close();
  }));
  assert.deepEqual(errors, []);
  console.log('Desenho aos poucos certo.');
} finally {
  await browser.close();
  server.close();
}
