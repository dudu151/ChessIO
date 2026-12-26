// Funções juntas: mate em 1 resolvido conta para a conquista.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { serve } from '../../scripts/serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const { server, url } = await serve();
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${url}#/puzzles/tema/mate1`);
  await page.waitForSelector('.board .piece');
  await page.waitForTimeout(1500); // lance do rival
  // Acha o mate pela posição na tela e joga com clique.
  const [from, to] = await page.evaluate(async () => {
    const { Chess } = await import('./vendor/chess.js');
    const { loadBand: load } = await import('./js/data/puzzles/bank.js');
    const seen = [...document.querySelectorAll('.sq')].map((s) => `${s.dataset.sq}${s.getAttribute('aria-label')}`).sort().join();
    const N = { p: 'peão', n: 'cavalo', b: 'bispo', r: 'torre', q: 'dama', k: 'rei' };
    for (const b of [400, 600, 800, 1000]) for (const p of await load(b)) {
      if (!p.themes.includes('1')) continue;
      const c = new Chess(p.fen);
      c.move({ from: p.moves[0].slice(0, 2), to: p.moves[0].slice(2, 4), promotion: p.moves[0][4] });
      const here = c.board().flatMap((row, y) => row.map((x, i) => { const s = 'abcdefgh'[i] + (8 - y); return x ? `${s}${s}, ${N[x.type]} ${x.color === 'w' ? 'branco' : 'preto'}` : s + s; })).sort().join();
      if (here === seen) return [p.moves[1].slice(0, 2), p.moves[1].slice(2, 4)];
    }
    return [];
  });
  assert.ok(from, 'posição não achada no banco');
  for (const sq of [from, to]) await page.locator(`.sq[data-sq="${sq}"]`).evaluate((el) => {
    const r = el.getBoundingClientRect();
    const o = { bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, pointerId: 1, button: 0 };
    el.closest('.board').setPointerCapture = () => {};
    el.dispatchEvent(new PointerEvent('pointerdown', o));
    el.dispatchEvent(new PointerEvent('pointerup', o));
  });
  const promo = page.locator('.promo-list button').first();
  if (await promo.isVisible().catch(() => false)) await promo.click();
  await page.waitForTimeout(1200);
  const n = await page.evaluate(async () => {
    const { store } = await import('./js/core/store.js');
    const { isMate1 } = await import('./js/core/badges.js');
    return Object.entries(store.get().puzzles).filter(([id, p]) => isMate1(id, p)).length;
  });
  assert.equal(n, 1);
  console.log('Ligações certas.');
} finally {
  await browser.close();
  server.close();
}
