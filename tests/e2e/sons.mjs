// Mede cada som no navegador e confere os Ajustes. Medir não é ouvir: o dono julga pela faixa.
import assert from 'node:assert/strict';
import { withPage, renderAll, render, measure } from '../../scripts/sons.mjs';

const OUT = new URL('./out/', import.meta.url).pathname;
// Espiona a saída: cada ctx criado e cada som ligado ao volume geral.
const spy = () => {
  window.som = { ctx: 0, hits: [] };
  const Real = window.AudioContext;
  window.AudioContext = class extends Real { constructor(...a) { super(...a); window.som.ctx += 1; } };
  const conn = AudioNode.prototype.connect;
  let master = null;
  AudioNode.prototype.connect = function link(to, ...a) {
    if (to === this.context.destination) master = this;
    else if (to === master) window.som.hits.push(performance.now());
    return conn.call(this, to, ...a);
  };
};

await withPage(async (page, url, browser) => {
  const { rows } = await renderAll(page);
  assert.equal(rows.length, 19);
  for (const r of rows) {
    const quiet = { illegal: -23 }[r.id] ?? -20.5;
    assert.ok(r.peak < 0.89, `${r.id} pico alto: ${r.peak}`);
    assert.ok(r.loud > quiet && r.loud < -15.5, `${r.id} força fora: ${r.loud}`);
    assert.ok(r.ms > 40 && r.ms < (r.id === 'win' ? 3300 : r.group === 'board' ? 800 : 1500), `${r.id} duração: ${r.ms}`);
    assert.ok(r.tail < 0.0005, `${r.id} não acaba em silêncio: ${r.tail}`);
    assert.ok(r.first < 0.01, `${r.id} começa com estalo: ${r.first}`);
    assert.ok(r.dc < 0.005, `${r.id} fora do centro: ${r.dc}`);
  }
  const move = rows.find((r) => r.id === 'move').takes;
  assert.notDeepEqual(move[0].slice(0, 4000), move[1].slice(0, 4000), 'lance sempre igual');
  for (let step = 0; step < 5; step += 1) assert.ok(measure((await render(page, 'right', { step }))[0]).peak < 0.89);

  // Site de verdade
  const site = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  site.on('pageerror', (e) => errors.push(e.message));
  site.on('console', (m) => ['error', 'warning'].includes(m.type()) && errors.push(m.text()));
  await site.addInitScript(spy);
  await site.addInitScript(() => { if (!localStorage.getItem('chessio:v1')) localStorage.setItem('chessio:v1', JSON.stringify({ v: 1, prefs: { sound: true } })); });
  await site.goto(`${url}#/ajustes`);
  await site.waitForSelector('.sound-card');
  const ask = (...names) => site.evaluate(async (all) => { const { play } = await import('./js/core/sound.js'); all.forEach((n) => play(n)); await new Promise((ok) => setTimeout(ok, 60)); return window.som.hits.length; }, names);
  assert.equal(await ask('move', 'win'), 0);
  assert.equal(await site.evaluate(() => window.som.ctx), 0, 'criou som antes do toque');

  await site.locator('h1').click();
  await site.waitForTimeout(150);
  assert.equal(await site.evaluate(() => window.som.ctx), 1);
  for (const tab of ['jogar', 'aprender', 'ajustes']) { await site.locator(`.side-link[href="#/${tab}"]`).click(); await site.waitForSelector(`main[data-page="${tab}"]`); }
  await site.evaluate(async () => (await import('./js/core/progress.js')).addXp(1));
  await site.waitForTimeout(120);
  assert.equal(await site.evaluate(() => window.som.hits.length), 0, 'troca de aba ou XP comum fez som');
  let hits = await ask('right', 'solved', 'level', 'badge');
  assert.equal(hits, 1, 'prêmios juntos');
  assert.equal(await ask('move'), 1, 'lance cortou a fanfarra');
  await site.waitForTimeout(1300);
  assert.equal(await ask('move', 'right'), 3, 'madeira e depois prêmio');
  await site.waitForTimeout(700);

  const card = site.locator('.sound-card');
  const prefs = () => site.evaluate(() => JSON.parse(localStorage.getItem('chessio:v1')).prefs);
  await card.getByLabel('Sons do tabuleiro').uncheck();
  assert.equal((await prefs()).soundBoard, false);
  assert.equal(await ask('move'), 3);
  await card.getByRole('button', { name: 'Ouvir', exact: true }).first().click();
  await site.waitForTimeout(60);
  assert.equal(await site.evaluate(() => window.som.hits.length), 4, 'ouvir mesmo com grupo desligado');
  await card.getByLabel('Sons do tabuleiro').check();
  await card.getByLabel('Volume').focus();
  await site.keyboard.press('ArrowLeft');
  assert.equal((await prefs()).soundVolume, 0.75);
  assert.equal(await site.evaluate(() => document.activeElement.dataset.k), 'volume');
  for (const s of await card.locator('summary').all()) await s.click();
  assert.equal(await card.locator('details [data-som]').count(), 19);
  for (const b of await card.locator('details [data-som]').all()) { hits = await site.evaluate(() => window.som.hits.length); await b.click(); await site.waitForTimeout(20); assert.equal(await site.evaluate(() => window.som.hits.length), hits + 1); }

  for (const [w, height, theme] of [[1440, 1000, 'light'], [1440, 1000, 'dark'], [390, 1000, 'light'], [390, 1000, 'dark']]) {
    await site.setViewportSize({ width: w, height });
    await site.evaluate(async (t) => (await import('./js/core/store.js')).store.update((s) => { s.prefs.theme = t; }), theme);
    assert.equal(await card.locator('details[open]').count(), 2);
    assert.ok(await site.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `passa da tela em ${w}`);
    await card.scrollIntoViewIfNeeded();
    await card.screenshot({ path: `${OUT}sons-${w}-${theme}.png` });
  }
  await card.getByLabel('Som ligado').uncheck();
  assert.equal((await prefs()).sound, false);
  assert.equal(await card.locator('button:not([disabled])').count(), 0);
  hits = await site.evaluate(() => window.som.hits.length);
  assert.equal(await ask('win', 'move'), hits);
  assert.deepEqual(errors, []);
  console.log('Sons certos nas medidas.');
});
