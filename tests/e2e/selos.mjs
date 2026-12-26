// Selos na revisão: lista, nota, tabuleiro, contagem, janela, treino e revisão antiga. E o selo de fim na partida.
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
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' })).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const btn = (name) => page.getByRole('button', { name, exact: true });

async function shots(name) {
  for (const [w, hgt] of [[1440, 900], [390, 844]]) {
    await page.setViewportSize({ width: w, height: hgt });
    for (const theme of ['light', 'dark']) {
      await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
      await page.waitForTimeout(200);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(over <= 0, `${name} ${w} passa da tela: ${over}`);
      await page.screenshot({ path: `${OUT}${name}-${w}-${theme}.png`, fullPage: w === 390 });
    }
  }
  await page.evaluate(() => { delete document.documentElement.dataset.theme; });
  await page.setViewportSize({ width: 1440, height: 900 });
}
const put = (g) => page.evaluate(async (x) => {
  const { store } = await import('./js/core/store.js');
  store.update((s) => s.games.unshift({ at: new Date().toISOString(), me: 'w', botElo: 500, rival: 'moringa', rivalName: 'Moringa', score: 1, why: 'Xeque-mate.', eloBefore: 500, eloAfter: 510, ...x }));
}, g);
// O selo fica no canto de cima, à direita da casa do lance. Vale nos dois lados.
async function onSquare(sq) {
  await page.waitForTimeout(700);
  const [c, s] = await Promise.all([page.locator(`[data-sq="${sq}"]`).boundingBox(), page.locator('.selo-casa').boundingBox()]);
  const [x, y] = [s.x + s.width / 2, s.y + s.height / 2];
  assert.ok(x > c.x + c.width / 2 && x < c.x + c.width * 1.1 && y > c.y - c.height * 0.1 && y < c.y + c.height / 2, `selo longe de ${sq}`);
}

const OPERA = '1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0';

try {
  await page.goto(`${url}#/perfil`);
  await page.waitForSelector('main[data-page="perfil"]');
  await put({ id: 'opera', pgn: OPERA });
  await page.goto(`${url}#/jogar/revisao/opera`);
  await page.locator('.selos').waitFor({ timeout: 60000 });

  // Fim: mate no tabuleiro e coroa no resumo
  assert.equal(await page.locator('.selo-casa').getAttribute('data-selo'), 'mate');
  await onSquare('d8');
  assert.equal(await page.locator('.bubble .s-vitoria').count(), 1);

  // Lista: todo lance com selo tem o desenho
  const saved = await page.evaluate(async () => (await import('./js/core/store.js')).store.get().games.find((g) => g.id === 'opera').review.moves.map((m) => m.selo));
  assert.equal(saved.length, 33);
  assert.equal(await page.locator('.moves .selo').count(), saved.filter(Boolean).length);

  // Contagem bate com os lances
  for (const row of await page.locator('.selos button').all()) {
    const id = await row.getAttribute('data-selo');
    const [me, he] = (await row.locator('b').allInnerTexts()).map(Number);
    assert.equal(me, saved.filter((s, i) => s === id && i % 2 === 0).length, id);
    assert.equal(he, saved.filter((s, i) => s === id && i % 2 === 1).length, id);
  }

  // Brilhante: selo na nota e na casa. Tocar explica. Girar leva junto.
  await page.locator('.moves button', { hasText: 'Qb8+' }).click();
  assert.match(await page.locator('.why').innerText(), /Brilhante[\s\S]*Deu uma peça de propósito/);
  await onSquare('b8');
  await shots('selos');
  await page.locator('.selo-casa').click();
  await page.locator('dialog', { hasText: 'Deu uma peça de propósito' }).waitFor();
  await page.screenshot({ path: `${OUT}selos-janela.png` });
  await btn('Entendi').click();
  await page.locator('.selo-nome').click();
  await btn('Entendi').click();
  await page.locator('.selos [data-selo="livro"]').click();
  await page.locator('dialog', { hasText: 'Lance conhecido de abertura' }).waitFor();
  await btn('Entendi').click();
  await btn('Girar').click();
  await onSquare('b8');
  await btn('Girar').click();
  // Lance único do rival: sem selo
  await page.locator('.moves button', { hasText: 'Nxb8' }).click();
  await page.getByText('Só havia esse lance.').waitFor();
  assert.equal(await page.locator('.selo-casa').count(), 0);
  // Começo
  await btn('Começo').click();
  assert.equal(await page.locator('.selo-casa').count(), 0);
  // Treino não mostra selo
  await page.getByRole('button', { name: /Tente de novo/ }).click();
  assert.equal(await page.locator('.selo-casa').count(), 0);
  await btn('Sair').click();

  // Menos movimento: selo aparece parado
  await page.evaluate(() => document.documentElement.classList.add('calmo'));
  await page.locator('.moves button', { hasText: 'Qb8+' }).click();
  assert.equal(await page.evaluate(() => document.querySelector('.selo-camada').getAnimations({ subtree: true }).length), 0);
  await page.evaluate(() => document.documentElement.classList.remove('calmo'));

  // Revisão antiga, sem o campo
  await page.evaluate(async () => {
    const { store } = await import('./js/core/store.js');
    store.update((s) => { const g = structuredClone(s.games.find((x) => x.id === 'opera')); g.id = 'velha'; g.review.moves.forEach((m) => delete m.selo); s.games.unshift(g); });
  });
  await page.goto(`${url}#/jogar/revisao/velha`);
  await page.locator('.selos').waitFor({ timeout: 3000 });
  assert.equal(await page.locator('.selos [data-selo="brilhante"]').count(), 0);
  assert.equal(await page.locator('.selos [data-selo="livro"]').count(), 1);
  assert.equal(await page.locator('.selo-casa').getAttribute('data-selo'), 'mate');

  // Partida ao vivo: nada de selo até o fim. Mate mostra Vitória e Mate.
  await page.evaluate(async () => {
    const { store } = await import('./js/core/store.js');
    store.update((s) => { s.current = { id: 'fim1', at: new Date().toISOString(), me: 'w', rival: 'moringa', elo: 500, mode: 'livre', time: 'livre', helps: 0, habit: { asked: 0, right: 0 }, clock: null, moves: ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'd1h5', 'g8f6'] }; });
  });
  await page.goto(`${url}#/jogar`);
  await btn('Continuar partida').click();
  await page.locator('.quiet').waitFor();
  assert.equal(await page.locator('.selo').count(), 0);
  for (const sq of ['h5', 'f7']) { const b = await page.locator(`[data-sq="${sq}"]`).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); }
  await page.locator('dialog .s-vitoria').waitFor();
  assert.equal(await page.locator('dialog .s-mate').count(), 1);
  await shots('selos-fim');

  // Todos os selos juntos, para olhar
  await page.evaluate(async () => {
    const { SELOS, seloSvg } = await import('./js/core/selos.js');
    const { h } = await import('./js/core/ui.js');
    const row = (px) => h('div', { style: { display: 'flex', gap: '14px', padding: '10px', 'flex-wrap': 'wrap' } }, Object.keys(SELOS).map((id) => { const s = seloSvg(id); s.style.width = `${px}px`; s.style.height = `${px}px`; return s; }));
    const side = (t) => h('div', { 'data-t': t, style: { background: t === 'dark' ? '#162523' : '#fff', padding: '10px' } }, [18, 32, 72].map(row));
    document.body.replaceChildren(h('div', { id: 'folha' }, side('light'), side('dark')));
  });
  await page.locator('#folha').screenshot({ path: `${OUT}selos-folha.png` });

  assert.deepEqual(errors, []);
  console.log('Selos: tudo certo no navegador.');
} catch (err) {
  await page.screenshot({ path: `${OUT}selos-falha.png` });
  throw err;
} finally {
  if (errors.length) console.log('Erros:', errors);
  await browser.close();
  server.close();
}
