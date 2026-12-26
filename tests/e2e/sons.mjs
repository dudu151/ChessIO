// Mede cada som no navegador e confere os Ajustes. Medir não é ouvir: o dono julga pela faixa.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { withPage, renderAll, render, measure, tone } from '../../scripts/sons.mjs';

const OUT = new URL('./out/', import.meta.url).pathname;
// Espiona a saída: cada ctx criado e cada som ligado ao volume geral.
const spy = () => {
  window.som = { ctx: 0, hits: [], wood: [] };
  const Real = window.AudioContext;
  window.AudioContext = class extends Real { constructor(...a) { super(...a); window.som.ctx += 1; } };
  const go = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function start(at, ...a) {
    // Madeira gravada é pedaço de 0,2 s. Guarda a hora da página em que ela soa.
    if (Math.abs(this.buffer.duration - 0.2) < 0.001) window.som.wood.push(performance.now() + (at - this.context.currentTime) * 1000);
    return go.call(this, at, ...a);
  };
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
    const goal = { illegal: -19, win: -15.8 }[r.id] ?? -17.5;
    assert.ok(r.peak < 0.89, `${r.id} pico alto: ${r.peak}`);
    assert.ok(Math.abs(r.loud - goal) < 1, `${r.id} força fora: ${r.loud}`);
    if (r.id !== 'win') assert.ok(r.high < 0.01, `${r.id} chia acima de 6 kHz: ${r.high}`);
    assert.ok(r.mid > 0.15, `${r.id} some no celular: ${r.mid}`);
    assert.ok(r.ms > 40 && r.ms < (r.id === 'win' ? 3300 : r.group === 'board' ? 800 : 1500), `${r.id} duração: ${r.ms}`);
    assert.ok(r.tail < 0.0005, `${r.id} não acaba em silêncio: ${r.tail}`);
    assert.ok(r.first < 0.01, `${r.id} começa com estalo: ${r.first}`);
    assert.ok(r.dc < 0.005, `${r.id} fora do centro: ${r.dc}`);
  }
  const row = (id) => rows.find((r) => r.id === id);
  const move = row('move').takes;
  for (let i = 1; i < move.length; i += 1) assert.notDeepEqual(move[i].slice(0, 4000), move[i - 1].slice(0, 4000), 'lance repetido em seguida');
  const center = (id) => row(id).takes.reduce((a, x) => a + tone(x).center, 0) / row(id).takes.length;
  assert.ok(center('move') > center('rival') * 1.15, 'seu lance e o do rival iguais');
  assert.ok(center('capture') > center('move') && row('capture').ms > row('move').ms, 'captura não é mais cheia');
  assert.ok(row('move').ms >= 60 && row('move').ms <= 150, `queda do lance: ${row('move').ms}`);
  assert.ok(row('wrong').center < row('right').center, 'erro não é mais grave');
  const size = ['right', 'combo', 'solved', 'badge', 'level', 'lesson', 'win'].map((id) => row(id).ms);
  assert.deepEqual(size, [...size].sort((a, b) => a - b), `prêmio grande mais curto que o pequeno: ${size}`);

  // 'win' aprovado pelo dono: igual, amostra por amostra.
  await page.route('**/js/win-aprovado.js', (r) => r.fulfill({ contentType: 'text/javascript', body: readFileSync(new URL('./dados/win-aprovado.js', import.meta.url)) }));
  const win = await page.evaluate(async () => {
    const real = Math.random;
    const take = async (file) => {
      const { strike } = await import(file);
      let seed = 42;
      Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const off = new OfflineAudioContext(2, 48000 * 3.6, 48000);
      const { dur } = strike(off, off.destination, 0, 'win');
      const b = await off.startRendering();
      Math.random = real;
      return { dur, x: [...b.getChannelData(0), ...b.getChannelData(1)] };
    };
    const [old, now, again] = [await take('./js/win-aprovado.js'), await take('./js/core/som/receitas.js'), await take('./js/core/som/receitas.js')];
    const gap = (a, b) => a.x.reduce((m, v, i) => Math.max(m, Math.abs(v - b.x[i])), 0);
    return { same: old.dur === now.dur && old.x.length === now.x.length, gap: gap(old, now), noise: gap(now, again), top: gap(old, { x: old.x.map(() => 0) }) };
  });
  assert.ok(win.top > 0.3, 'win mudo');
  // O navegador soma os nós em ordem que varia: a mesma receita duas vezes já difere uns 3e-7. Um degrau de 16 bits é 3e-5.
  assert.ok(win.same && win.noise < 2e-6 && win.gap < 2e-6, `win mudou: ${JSON.stringify(win)}`);
  console.log(`win: diferença ${win.gap.toExponential(1)}, mesma receita duas vezes ${win.noise.toExponential(1)}`);

  // Reserva sintetizada, para quando o arquivo não chega.
  const plain = await browser.newPage();
  await plain.goto(url);
  for (const { id, group } of rows.filter((r) => r.group === 'board')) {
    const x = (await render(plain, id, {}, 4, { wood: false })).map(measure);
    assert.ok(x.every((m) => m.peak < 0.89 && m.loud > -22.5 && m.loud < -15.5 && m.tail < 0.0005), `reserva ${id} (${group}): ${JSON.stringify(x)}`);
  }
  await plain.close();
  for (let step = 0; step < 5; step += 1) assert.ok(measure((await render(page, 'right', { step }))[0]).peak < 0.89);

  // Site de verdade
  const site = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  site.on('pageerror', (e) => errors.push(e.message));
  site.on('console', (m) => ['error', 'warning'].includes(m.type()) && errors.push(m.text()));
  await site.addInitScript(spy);
  await site.addInitScript(() => { if (!localStorage.getItem('chessio:v1')) localStorage.setItem('chessio:v1', JSON.stringify({ v: 1, prefs: { sound: true } })); });
  const files = [];
  site.on('request', (r) => { if (r.url().includes('/sons/')) files.push(r.url()); });
  await site.goto(`${url}#/ajustes`);
  await site.waitForSelector('.sound-card');
  const ask = (...names) => site.evaluate(async (all) => { const { play } = await import('./js/core/sound.js'); all.forEach((n) => play(n)); await new Promise((ok) => setTimeout(ok, 60)); return window.som.hits.length; }, names);
  assert.equal(await ask('move', 'win'), 0);
  assert.equal(await site.evaluate(() => window.som.ctx), 0, 'criou som antes do toque');
  assert.equal(files.length, 0, 'baixou som antes do toque');

  await site.locator('h1').click();
  await site.waitForTimeout(150);
  assert.equal(await site.evaluate(() => window.som.ctx), 1);
  assert.equal(files.length, 1, 'baixou o som mais de uma vez ou nenhuma');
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
  assert.equal(await site.evaluate(() => window.som.wood.length), 1, 'tocou a reserva e não a gravação');

  // Peça pousa, som bate: até 20 ms.
  const gaps = await site.evaluate(async () => {
    const { Board } = await import('./js/core/board.js');
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:0;top:0;width:400px;z-index:99';
    document.body.append(host);
    const b = new Board(host, {});
    const got = [];
    for (const uci of ['e2e4', 'd7d5', 'e4d5', 'd8d5', 'g1f3', 'd5e4']) {
      const n = window.som.wood.length;
      b.move(uci);
      const run = b.pieces.get(uci.slice(2)).run;
      const t = run.effect.getComputedTiming();
      await run.ready;
      const land = performance.timeOrigin + run.startTime + t.delay + t.duration - performance.timeOrigin;
      await new Promise((ok) => setTimeout(ok, 450));
      got.push(window.som.wood[n] - land);
    }
    b.destroy();
    host.remove();
    window.som.hits.length = 3;
    return got;
  });
  console.log(`som menos pouso: ${gaps.map((g) => g.toFixed(0)).join(', ')} ms`);
  assert.ok(gaps.every((g) => Math.abs(g) <= 20), `som fora do pouso: ${gaps}`);

  const card = site.locator('.sound-card');
  const prefs = () => site.evaluate(() => JSON.parse(localStorage.getItem('chessio:v1')).prefs);
  await card.getByLabel('Sons do tabuleiro').uncheck();
  assert.equal((await prefs()).soundBoard, false);
  assert.equal(await ask('move'), 3);
  await card.getByRole('button', { name: 'Ouvir', exact: true }).first().click();
  await site.waitForTimeout(60);
  assert.equal(await site.evaluate(() => window.som.wood.length), 10, 'ouvir não tocou a gravação');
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

  // Arquivo não chega: a reserva toca e a página segue.
  const poor = await browser.newPage();
  await poor.route('**/sons/*.wav', (r) => r.abort());
  await poor.addInitScript(spy);
  await poor.goto(`${url}#/ajustes`);
  await poor.locator('h1').click();
  await poor.waitForTimeout(150);
  await poor.evaluate(async () => (await import('./js/core/sound.js')).play('move'));
  await poor.waitForTimeout(60);
  assert.deepEqual(await poor.evaluate(() => [window.som.hits.length, window.som.wood.length]), [1, 0], 'sem reserva');
  console.log('Sons certos nas medidas.');
});
