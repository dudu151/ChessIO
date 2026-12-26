// Animação: menu, peças, página, e tudo parado com movimento reduzido.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { serve } from '../../scripts/serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const { server, url } = await serve();
const browser = await chromium.launch();
const errors = [];
const TABS = { aprender: 'casa', jogar: 'tab', puzzles: 'peca', mates: 'flecha', aberturas: 'folha', videos: 'aperta', amigos: 'oi-a', perfil: 'mao', ajustes: 'roda' };

async function open(opts = {}) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...opts });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('https://i.ytimg.com/**', (r) => r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg"/>' }));
  await page.goto(url);
  await page.waitForSelector('main[data-page="aprender"]');
  await page.evaluate(() => {
    // Animações CSS vistas no menu.
    window.runs = () => document.querySelector('.side').getAnimations({ subtree: true }).map((a) => a.animationName).filter(Boolean);
    window.touch = async () => (await import('./js/core/store.js')).store.update((s) => { s.xp += 1; });
  });
  return page;
}

async function board(page, fen, extra = {}) {
  await page.evaluate(async ([f, o]) => {
    const { Board } = await import('./js/core/board.js');
    window.B?.destroy();
    document.getElementById('X')?.remove();
    document.body.insertAdjacentHTML('beforeend', '<div id="X" style="position:fixed;top:0;left:0;width:640px;z-index:99"></div>');
    window.B = new Board(document.getElementById('X'), { fen: f, ...o });
    // Peça na tela contra a posição, já sem animação rodando.
    window.wrong = () => {
      const r = B.el.getBoundingClientRect();
      const seen = [...B.el.querySelectorAll('.piece')].map((p) => {
        const q = p.getBoundingClientRect();
        const [x, y] = [(q.x - r.x) / (r.width / 8), (q.y - r.y) / (r.width / 8)];
        const sq = [...B.squares].find(([, el]) => { const e = el.getBoundingClientRect(); return Math.abs(e.x - q.x) < 1 && Math.abs(e.y - q.y) < 1; })?.[0];
        return sq || `${x},${y}`;
      }).sort().join();
      const want = B.chess.board().flat().filter(Boolean).map((p) => p.square).sort().join();
      return seen === want ? '' : `${seen} != ${want}`;
    };
  }, [fen, extra]);
}
const quiet = (page) => page.waitForFunction(() => !B.el.getAnimations({ subtree: true }).some((a) => a.playState === 'running' && a.animationName !== 'breathe') && !B.el.querySelector('.ghost, .puff, .spark, .was'), null, { timeout: 4000 });
const at = (sq) => [('abcdefgh'.indexOf(sq[0]) + 0.5) * 80, (8.5 - sq[1]) * 80];

async function menu() {
  const page = await open();
  await page.waitForTimeout(500);
  for (const [id, name] of [...Object.entries(TABS).slice(1), ['aprender', TABS.aprender]]) {
    const link = page.locator(`.side-link[href="#/${id}"]`);
    await link.evaluate((el) => { el.dataset.keep = '1'; el.click(); });
    await page.waitForTimeout(90);
    // Dado mudou no meio: a animação segue, não recomeça.
    const mid = await page.evaluate(async (n) => {
      const a = document.querySelector('.side').getAnimations({ subtree: true }).find((x) => x.animationName === n);
      if (!a) return { none: runs() };
      a.pause();
      a.currentTime = 250;
      const el = a.effect.target;
      const moved = getComputedStyle(el).transform !== 'none';
      a.play();
      const t = a.currentTime;
      await touch();
      return { moved, same: a.effect.target === el && el.isConnected && a.currentTime >= t };
    }, name);
    assert.deepEqual(mid, { moved: true, same: true }, id);
    await page.waitForSelector(`main[data-page="${id}"]`);
    await page.waitForFunction(() => !document.querySelector('.tocou'), null, { timeout: 3000 });
    await page.evaluate(() => touch());
    assert.deepEqual(await page.evaluate(() => runs()), [], `${id} repetiu com o store`);
    assert.equal(await link.getAttribute('data-keep'), '1', 'menu refeito');
    await page.waitForFunction(() => !document.querySelector('.side-mark').getAnimations().length, null, { timeout: 3000 });
    const off = await page.evaluate(() => { const [a, b] = ['.side-mark', '.side-link[aria-current]'].map((s) => document.querySelector(s).getBoundingClientRect()); return Math.abs(a.y - b.y) + Math.abs(a.x - b.x) + Math.abs(a.width - b.width); });
    assert.ok(off < 1, `marca fora da aba ${id}: ${off}`);
  }
  // Cascata: página já vista não repete, nem com dado novo.
  const cards = () => page.evaluate(() => [...document.querySelectorAll('main .card, main .node-wrap')].flatMap((c) => c.getAnimations()).length);
  await page.evaluate(() => { location.hash = '#/perfil'; });
  await page.waitForSelector('main[data-page="perfil"]');
  await page.evaluate(() => touch());
  assert.equal(await cards(), 0);
  // Elo e barra: contam e param no valor certo.
  await page.evaluate(() => { location.hash = '#/aprender'; });
  await page.waitForSelector('main[data-page="aprender"]');
  const seen = await page.evaluate(async () => {
    const { store } = await import('./js/core/store.js');
    const read = () => Number(document.querySelector('.rail .c-brand b').textContent);
    store.update((s) => { s.elo.play = 640; });
    const all = [];
    const end = performance.now() + 300;
    while (performance.now() < end) { all.push(read()); await new Promise(requestAnimationFrame); }
    store.update((s) => { s.elo.play = 605; }); // muda no meio
    await new Promise((ok) => setTimeout(ok, 1100));
    return { mid: all.some((n) => n > 500 && n < 640), last: read() };
  });
  assert.deepEqual(seen, { mid: true, last: 605 });
  // Tema troca sem refazer o menu; lição esconde o menu e a marca volta certa.
  await page.locator('.theme-btn').click();
  assert.equal(await page.locator('.theme-btn').innerText(), 'Tema claro');
  await page.close();
}

async function pieces() {
  const page = await open();
  // Meio de cada lance: a peça está fora das duas casas e o corpo mexe.
  const CASES = { p: ['4k3/8/8/8/8/8/4P3/4K3 w - - 0 1', 'e2e4'], n: ['4k3/8/8/8/8/8/8/4K1N1 w - - 0 1', 'g1f3'], b: ['4k3/8/8/8/8/8/8/2B1K3 w - - 0 1', 'c1h6'], r: ['4k3/8/8/8/8/8/8/R3K3 w - - 0 1', 'a1a7'], q: ['4k3/8/8/8/8/8/8/3QK3 w - - 0 1', 'd1d7'], k: ['4k3/8/8/8/8/8/8/4K3 w - - 0 1', 'e1e2'] };
  for (const [t, [fen, uci]] of Object.entries(CASES)) {
    await board(page, fen);
    const r = await page.evaluate((u) => {
      B.move(u);
      const p = B.pieces.get(u.slice(2, 4));
      const land = p.run.effect.getComputedTiming().endTime;
      const list = [p.run, p.act];
      list.forEach((a) => { a.pause(); a.currentTime = land * 0.4; });
      const out = { land, slides: getComputedStyle(p.el).transform, body: getComputedStyle(p.body).transform };
      list.forEach((a) => a.play());
      return out;
    }, uci);
    assert.ok(r.land <= 300, `${t} demora ${r.land}`);
    assert.notEqual(r.body, 'none', `${t} sem jeito próprio`);
    await quiet(page);
    assert.equal(await page.evaluate(() => wrong()), '', t);
  }
  // Lances com efeito: peça certa no fim, sem sobra.
  const SPECIAL = [['r3k3/8/8/3p4/8/2N5/8/4K3 w q - 0 1', 'c3d5'], ['4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', 'e5d6'], ['4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1', 'e1g1'], ['4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1', 'e1c1'], ['3rk3/2P5/8/8/8/8/8/4K3 w - - 0 1', 'c7d8n'], ['6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', 'a1a8']];
  for (const [fen, uci] of SPECIAL) {
    await board(page, fen);
    await page.evaluate((u) => B.move(u), uci);
    await quiet(page);
    assert.equal(await page.evaluate(() => wrong()), '', uci);
    assert.equal(await page.locator('#X .piece.fallen').count(), uci === 'a1a8' ? 1 : 0);
    // Voltar o lance.
    await page.evaluate((f) => B.setFen(f, { lastMove: null }), fen);
    await quiet(page);
    assert.equal(await page.evaluate(() => wrong()), '', `volta ${uci}`);
    assert.equal(await page.locator('#X .piece.fallen').count(), 0);
  }
  // 20 lances colados, em ritmos diferentes.
  for (const gap of [0, 35, 120]) {
    await board(page, 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    const n = await page.evaluate(async (ms) => {
      for (const u of 'e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8g4 f1e2 g4f3 e2f3 c7c6 e1g1 e7e6 c1d2 f8b4 c3e4 b4d2'.split(' ')) {
        B.move(u);
        if (ms) await new Promise((ok) => setTimeout(ok, ms));
      }
      return B.el.querySelectorAll('.piece').length;
    }, gap);
    assert.equal(n, 27);
    await quiet(page);
    assert.equal(await page.evaluate(() => wrong()), '', `rápido ${gap}`);
  }
  // Girar e setFen parado no meio do lance: tudo no lugar na hora.
  await page.evaluate(() => { B.move('d1d2'); B.setOrientation('b'); });
  assert.equal(await page.evaluate(() => wrong()), '');
  assert.equal(await page.evaluate(() => { B.move('a5d2'); B.setFen('8/8/8/3k4/8/3K4/3P4/8 w - - 0 1', { animate: false }); return wrong() + B.el.getAnimations({ subtree: true }).length; }), '0');
  // Segundo clique não espera a animação.
  await board(page, 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', { interactive: 'both' });
  for (const sq of 'e2 e4 e7 e5 g1 f3 b8 c6'.split(' ')) await page.mouse.click(...at(sq));
  assert.equal(await page.evaluate(() => B.chess.history().length), 4);
  // Arrasto: levanta, inclina, solta. Fora da regra: volta.
  const drag = async (a, b) => {
    await page.mouse.move(...at(a));
    await page.mouse.down();
    await page.mouse.move(...at(b), { steps: 8 });
    await page.waitForTimeout(60);
    const pose = await page.evaluate(() => B.el.querySelector('.drag .body').style.transform);
    await page.mouse.up();
    return pose;
  };
  assert.match(await drag('f1', 'c4'), /scale\(1\.[012]\d*\) rotate/);
  await quiet(page);
  assert.equal(await page.evaluate(() => wrong() + B.chess.get('c4').type), 'b');
  await drag('d7', 'a5');
  await page.waitForTimeout(200);
  await quiet(page);
  assert.equal(await page.evaluate(() => wrong() + B.chess.history().length), '5');
  // Promoção com arrasto: o peão espera na casa e vira a peça ali.
  await board(page, '3rk3/2P5/8/8/8/8/8/4K3 w - - 0 1', { interactive: 'both' });
  await drag('c7', 'd8');
  await page.locator('#X .promo-list button').first().click();
  assert.equal(await page.evaluate(() => B.pieces.get('d8').code + B.el.querySelectorAll('.was').length), 'wq1');
  await quiet(page);
  assert.equal(await page.evaluate(() => wrong()), '');
  await board(page, 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 0 1', { interactive: 'both' });
  // Som bate no pouso, e prêmio pedido antes do pouso vem depois.
  const wait = await page.evaluate(async () => {
    const real = AudioContext.prototype.createGain;
    B.move('d7d6');
    let t = 0;
    const t0 = performance.now();
    AudioContext.prototype.createGain = function g() { t ||= performance.now() - t0; return real.call(this); };
    await new Promise((ok) => setTimeout(ok, 400));
    AudioContext.prototype.createGain = real;
    return t;
  });
  assert.ok(wait > 100 && wait < 320, `som em ${wait} ms`);
  // Todo jogo de peça anda.
  const sets = await page.evaluate(async () => Object.keys((await import('./js/core/pieces.js')).SETS));
  assert.equal(sets.length, 9);
  for (const set of sets) {
    await page.evaluate(async (s) => { (await import('./js/core/store.js')).store.update((d) => { d.prefs.pieces = s; }); }, set);
    assert.equal(await page.locator(`#X .piece .set-${set}`).count(), 32, set);
  }
  await page.close();
}

async function still() {
  const page = await open({ reducedMotion: 'reduce' });
  await page.evaluate(() => { window.seen = []; const go = Element.prototype.animate; Element.prototype.animate = function a(...x) { seen.push(this.className); return go.apply(this, x); }; });
  const any = () => page.evaluate(() => document.getAnimations().length + seen.length + document.querySelectorAll('.tocou').length);
  for (const id of Object.keys(TABS)) {
    await page.locator(`.side-link[href="#/${id}"]`).click();
    await page.waitForSelector(`main[data-page="${id}"]`);
    await page.evaluate(() => touch());
    assert.equal(await any(), 0, `${id} mexeu`);
  }
  await board(page, '3rk3/2P5/8/8/8/8/8/4K3 w - - 0 1', { interactive: 'both' });
  // Só o deslize da peça fica. Em 'Desligadas', nem ele.
  await page.evaluate(() => B.move('c7d8q'));
  assert.ok(await page.evaluate(() => seen.every((c) => c === 'piece') && seen.length <= 1));
  await page.evaluate(() => { seen.length = 0; });
  assert.equal(await page.evaluate(() => wrong() + B.el.querySelectorAll('.ghost').length), '0');
  await page.mouse.click(...at('e8'));
  assert.equal(await any(), 0, 'peça escolhida mexeu');
  // Ajustes manda mais que o sistema.
  const pref = (v) => page.evaluate(async (m) => { (await import('./js/core/store.js')).store.update((s) => { s.prefs.motion = m; }); return document.documentElement.classList.contains('calmo'); }, v);
  assert.equal(await pref('on'), false);
  assert.equal(await page.evaluate(() => { const a = document.querySelector('.side-link[href="#/jogar"]'); a.click(); return a.classList.contains('tocou'); }), true);
  assert.equal(await pref('off'), true);
  await board(page, '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1', { interactive: 'both' });
  await page.evaluate(() => { seen.length = 0; B.move('e2e4'); });
  assert.equal(await page.evaluate(() => seen.length), 0, 'desligadas ainda mexe');
  await page.close();
}

async function phone() {
  const page = await open({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
  await page.locator('.side-link[href="#/mates"]').click();
  await page.waitForSelector('main[data-page="mates"]');
  await page.waitForTimeout(900);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const off = await page.evaluate(() => { const [a, b] = ['.side-mark', '.side-link[aria-current]'].map((s) => document.querySelector(s).getBoundingClientRect()); return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); });
  assert.ok(off < 1, `marca no celular: ${off}`);
  await page.close();
}

try {
  await Promise.all([menu(), pieces(), still(), phone()]);
  assert.deepEqual(errors, []);
  console.log('Animações certas.');
} finally {
  if (errors.length) console.log('Erros:', errors);
  await browser.close();
  server.close();
}
