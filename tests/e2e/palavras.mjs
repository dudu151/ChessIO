// Palavra tocável: abre, fecha de todo jeito, não gasta erro nem tempo. Lição nova e salvo antigo.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serve } from '../../scripts/serve.mjs';
import { TERMOS } from '../../public/js/core/glossario.js';
import { NODES, LATE } from '../../public/js/data/trilha.js';
import pense from '../../public/js/data/licoes/pense.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = fileURLToPath(new URL('./out/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const { server, url } = await serve();
const browser = await chromium.launch();
const errors = [];

async function open(state = {}, { theme = 'light', width = 1440, height = 900 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: width < 500 });
  await ctx.addInitScript((s) => { if (!localStorage.getItem('chessio:v1')) localStorage.setItem('chessio:v1', s); }, JSON.stringify({ v: 1, prefs: { theme, sound: false }, ...state }));
  ctx.setDefaultTimeout(15000);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.route('https://i.ytimg.com/**', (r) => r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg"/>' }));
  const go = async (r) => { await page.goto(`${url}#/${r}`); await page.waitForSelector(`main[data-page="${r.split('/')[0]}"]`); };
  const shot = (n) => page.screenshot({ path: `${OUT}palavras-${n}.png` });
  const tap = async (sq) => { const b = await page.locator(`main [data-sq="${sq}"]`).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('chessio:v1')));
  return { ctx, page, go, shot, tap, saved };
}
const next = (p) => p.locator('.lesson-go').click();

// Regras que valem em toda tela.
async function rules(page, where) {
  const r = await page.evaluate(() => ({
    over: document.documentElement.scrollWidth - innerWidth,
    inside: [...document.querySelectorAll('.termo')].filter((t) => t.parentElement.closest('button, a, .option')).length,
    twice: [...document.querySelectorAll('.bubble, .habit li, .say')].some((b) => { const l = [...b.querySelectorAll('.termo')].map((t) => t.dataset.termo); return new Set(l).size !== l.length; }),
  }));
  assert.deepEqual(r, { over: Math.min(0, r.over), inside: 0, twice: false }, where);
}
async function look(page, term) {
  await term.click();
  const box = page.locator('dialog.termo-box[open]');
  await box.waitFor();
  const r = await box.boundingBox();
  const v = page.viewportSize();
  assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.width <= v.width && r.y + r.height <= v.height, `janelinha fora da tela ${JSON.stringify(r)}`);
  assert.equal(await box.locator('.piece').count() > 1, true);
  return box;
}

try {
  await Promise.all([
    // 1. As duas lições novas inteiras, do zero, com foto de cada passo.
    (async () => {
      const t = await open();
      const { page } = t;
      await t.go('aprender');
      await page.locator('.node-wrap.now').getByText('Palavras do xadrez').waitFor();
      await page.locator('.node').first().click();
      for (const id of ['pense-0', 'pense-roque']) {
        const { steps } = pense[id];
        for (const [i, s] of steps.entries()) {
          await page.locator('.bubble').getByText(s.title || s.prompt, { exact: !!s.title }).first().waitFor();
          assert.equal(await page.locator('.habit').count(), 0, 'caixa usa termo ainda não ensinado');
          await page.waitForTimeout(250);
          await t.shot(`${id}-${String(i + 1).padStart(2, '0')}`);
          await rules(page, `${id} passo ${i + 1}`);
          if (s.type === 'ameaca') await t.tap(s.targets[0]);
          if (s.type === 'escolha') { await page.locator('.option').filter({ hasText: s.options.find((o) => o.ok).text }).click(); await next(page); }
          if (s.type === 'lance') {
            for (let k = 0; k < s.line.length; k += 2) {
              if (k) await page.waitForSelector(`main [data-sq="${s.line[k - 1].slice(0, 2)}"].last`);
              await t.tap(s.line[k].slice(0, 2)); await t.tap(s.line[k].slice(2, 4));
            }
          }
          if (s.type !== 'texto') await page.waitForSelector('.lesson-foot.good');
          await next(page);
        }
        await page.waitForSelector('.end');
        assert.equal((await t.saved()).lessons[id].stars, 3);
        await next(page);
        if (id === 'pense-0') await page.waitForFunction(() => location.hash === '#/licao/pense-roque');
      }
      await page.waitForFunction(() => location.hash === '#/licao/pense-1');
      await t.ctx.close();
    })(),

    // 2. Abrir e fechar: botão, Esc, fora e teclado. Sem erro, sem sair da lição.
    (async () => {
      const t = await open();
      const { page } = t;
      await t.go('licao/pense-1');
      await next(page); await next(page);
      await page.getByText('Que casa elas querem tomar?').waitFor();
      const term = page.locator('.habit .termo[data-termo="garfo"]');
      const calm = async (how) => {
        await page.waitForFunction(() => !document.querySelector('dialog'));
        assert.equal(await page.evaluate(() => document.activeElement?.dataset.termo), 'garfo', `foco volta: ${how}`);
        assert.equal(await page.locator('.lesson-foot.bad, .lesson-foot.good').count(), 0, `sem resposta: ${how}`);
        assert.ok(await page.locator('.lesson').count(), `fica na lição: ${how}`);
      };
      let box = await look(page, term);
      assert.match(await box.innerText(), /Garfo é uma peça atacando duas/);
      await page.waitForTimeout(300);
      await t.shot('janela-claro-1440');
      await box.getByRole('button', { name: 'Fechar' }).click();
      await calm('botão');
      await look(page, term);
      await page.keyboard.press('Escape');
      await calm('Esc');
      box = await look(page, term);
      const e4 = await page.locator('main [data-sq="b1"]').boundingBox(); // toque fora, bem em cima do tabuleiro
      await page.mouse.click(e4.x + 10, e4.y + 10);
      await calm('fora');
      await page.keyboard.press('Enter');
      await page.waitForSelector('dialog.termo-box[open]');
      assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Fechar');
      await page.keyboard.press('Tab');
      assert.ok(await page.evaluate(() => !document.activeElement || document.activeElement === document.body || !!document.activeElement.closest('dialog')), 'foco preso na janelinha');
      await page.keyboard.press('Escape');
      await calm('teclado');
      // Voltar do navegador com a janelinha aberta: fecha junto.
      await look(page, term);
      await page.evaluate(() => { location.hash = '#/aprender'; });
      await page.waitForSelector('main[data-page="aprender"]');
      assert.equal(await page.locator('dialog').count(), 0);
      assert.deepEqual((await t.saved())?.lessons || {}, {});
      // A pergunta sobre o centro não pode mostrar o centro.
      await t.ctx.close();
      const c = await open({ placement: { elo: 500 } });
      await c.go('licao/abrir-1');
      await c.page.locator('.lesson').waitFor();
      assert.equal(await c.page.locator('.bubble .termo[data-termo="abertura"]').count(), 1);
      await next(c.page);
      await c.page.getByText('quatro casas do centro').waitFor();
      assert.equal(await c.page.locator('.termo').count(), 0);
      await c.page.locator('.option').filter({ hasText: 'a1, h1' }).click(); // errada: o porquê fala do centro
      await next(c.page);
      await c.page.waitForSelector('.say .termo[data-termo="centro"]');
      await c.ctx.close();
    })(),

    // 3. Relógio parado enquanto lê.
    (async () => {
      const t = await open({ prefs: { theme: 'light', sound: false, coach: 'aviso' } });
      const { page } = t;
      await t.go('jogar');
      await page.getByRole('button', { name: '5 min', exact: true }).click();
      await page.getByRole('button', { name: 'Começar partida' }).click();
      await page.waitForSelector('.clock.on');
      // Nem toda fala tem termo: marca uma na hora, com o código da página.
      const mark = () => page.evaluate(async () => { const { marca } = await import('./js/core/glossario.js'); document.querySelector('.x-t')?.remove(); const p = document.createElement('p'); p.className = 'x-t'; p.textContent = 'Olhe o garfo.'; document.querySelector('.panel').append(marca(p)); });
      await page.waitForFunction(() => document.querySelector('.play .who:last-of-type .clock.on, .who .clock.on'));
      await mark();
      const mine = () => page.locator('.who').nth(1).locator('.clock').textContent();
      await page.waitForTimeout(1200);
      await look(page, page.locator('.x-t .termo'));
      const a = await mine();
      await page.waitForTimeout(2500);
      assert.equal(await mine(), a, 'relógio parado');
      await page.keyboard.press('Escape');
      await page.waitForFunction((x) => document.querySelectorAll('.who')[1].querySelector('.clock').textContent !== x, a, { timeout: 5000 });
      await t.ctx.close();
    })(),

    // 4. Outras páginas, os dois temas e tamanhos.
    ...[['light', 390, 844], ['dark', 390, 844], ['dark', 1440, 900]].map(async ([theme, width, height]) => {
      const t = await open({ placement: { elo: 700 } }, { theme, width, height });
      const { page } = t;
      const tag = `${theme === 'dark' ? 'escuro' : 'claro'}-${width}`;
      for (const [name, route] of [['licao', 'licao/pense-0'], ['pense', 'licao/pense-1'], ['mates', 'mates/corredor'], ['gambito', 'aberturas/evans'], ['puzzles', 'puzzles/tema/mate2'], ['aprender', 'aberturas/evans/aprender/a5']]) {
        await t.go(route);
        if (name === 'pense') { await next(page); }
        // Sorteado: só o tema de mate garante termo. Espera sair do "Abrindo".
        if (name === 'puzzles') await page.waitForSelector('main .pz-actions');
        const first = page.locator('main .termo').first();
        if (name !== 'licao') {
          await first.waitFor();
          await page.waitForTimeout(400);
          await t.shot(`${name}-${tag}`);
          await look(page, first);
          await page.waitForTimeout(250);
          await t.shot(`${name}-janela-${tag}`);
          await page.keyboard.press('Escape');
        } else { await page.locator('.lesson').waitFor(); await page.waitForTimeout(300); await t.shot(`${name}-${tag}`); }
        await rules(page, `${name} ${tag}`);
      }
      // Corrida e teste de nível: sem palavra tocável, porque o tempo corre.
      await t.go('puzzles/corrida');
      await page.getByRole('button', { name: 'Começar' }).click();
      await page.waitForSelector('.pz-clock');
      assert.equal(await page.locator('.termo').count(), 0);
      await t.ctx.close();
    }),

    // 5. Salvo antigo: tudo igual, e a lição nova aberta com aviso.
    (async () => {
      const old = NODES.filter((n) => !LATE.includes(n.id)).slice(0, 6);
      const lessons = Object.fromEntries(old.map((n, i) => [n.id, { stars: 1 + (i % 3), doneAt: '2026-05-01T10:00:00.000Z' }]));
      const state = { lessons, xp: 210, elo: { play: 640, puzzle: 610 }, badges: { 'licao-1': '2026-05-01' } };
      const t = await open(state);
      const { page } = t;
      await t.go('aprender');
      const wrap = (n) => page.locator('.node-wrap').nth(NODES.findIndex((x) => x.id === n.id));
      await page.waitForSelector('.node');
      assert.equal(await page.locator('.node.done').count(), 6);
      for (const [i, n] of old.entries()) assert.equal(await wrap(n).locator('.stars svg.on').count(), 1 + (i % 3));
      assert.equal(await page.locator('.node-wrap.now .node-name').textContent(), NODES[8].title);
      assert.equal(await page.locator('.node.open').count(), 3, 'a atual e as duas novas');
      await page.evaluate(() => scrollTo(0, 0));
      assert.equal(await page.getByText('Nova', { exact: true }).count(), 2);
      await page.waitForTimeout(300);
      await t.shot('salvo-antigo');
      const now = await t.saved();
      assert.deepEqual(now.lessons, lessons);
      assert.equal(now.xp, 210);
      // Faz a nova? Volta para a lição em que estava.
      await page.evaluate(async () => { const { completeLesson } = await import('./js/core/progress.js'); completeLesson('pense-0', 3, 15); completeLesson('pense-roque', 3, 15); });
      await t.go('videos'); await t.go('aprender');
      assert.equal(await page.locator('.node-wrap.now .node-name').textContent(), NODES[8].title);
      await t.ctx.close();
    })(),

    // Dedo: tocar fora, em cima do tabuleiro, só fecha. Não responde o passo.
    (async () => {
      const t = await open({}, { width: 390, height: 844 });
      const { page } = t;
      await t.go('licao/pense-1');
      await next(page); await next(page);
      await page.getByText('Que casa elas querem tomar?').waitFor();
      await page.evaluate(async () => { const { marca } = await import('./js/core/glossario.js'); const p = document.createElement('p'); p.className = 'x-t'; p.textContent = 'Olhe o garfo.'; document.querySelector('.lesson-panel').append(marca(p)); });
      await page.locator('.x-t .termo').tap();
      await page.waitForSelector('dialog.termo-box[open]');
      const b = await page.locator('main [data-sq="b1"]').boundingBox();
      await page.touchscreen.tap(b.x + 10, b.y + 10);
      await page.waitForFunction(() => !document.querySelector('dialog'));
      await page.waitForTimeout(400);
      assert.equal(await page.locator('.lesson-foot.bad, .lesson-foot.good').count(), 0);
      await t.ctx.close();
    })(),

    // 6. Toda janelinha cabe, no celular deitado também.
    (async () => {
      const t = await open({}, { theme: 'dark', width: 844, height: 390 });
      const { page } = t;
      await t.go('ajustes');
      for (const term of TERMOS) {
        await page.evaluate(async (nome) => { const { marca } = await import('./js/core/glossario.js'); document.querySelector('.x-t')?.remove(); const p = document.createElement('p'); p.className = 'x-t'; p.textContent = `Veja ${nome}.`; document.querySelector('main').prepend(marca(p)); scrollTo(0, 0); }, term.nome);
        await look(page, page.locator('.x-t .termo').first());
        await page.keyboard.press('Escape');
      }
      await t.ctx.close();
    })(),
  ]);
  assert.deepEqual(errors, []);
  console.log('Palavras certas no navegador.');
} finally {
  if (errors.length) console.log('Erros:', errors);
  await browser.close();
  server.close();
}
