// Vídeo dentro da lição, com tocador de mentira: este teste não prova que o YouTube toca.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serve } from '../../scripts/serve.mjs';
import { VIDEOS } from '../../public/js/data/videos.js';
import licoes from '../../public/js/data/licoes/mates1.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = fileURLToPath(new URL('./out/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const { server, url } = await serve();
const browser = await chromium.launch();
const errors = [];
const STEP = licoes['mates1-1'].steps.find((s) => s.type === 'video');
const { min } = VIDEOS.find((v) => v.id === STEP.id);

// Responde como o tocador: só fala depois de 'listening'. say: o que conta.
const fake = (say) => `<body style="background:#222;color:#fff">tocador de teste<script>
  let on = false;
  addEventListener('message', (e) => {
    const d = JSON.parse(e.data);
    if (d.event !== 'listening' || on) return;
    on = true;
    for (const [ms, m] of ${JSON.stringify(say)}) setTimeout(() => e.source.postMessage(JSON.stringify(m), e.origin), ms);
  });</script>`;
const PLAY = [0, { event: 'initialDelivery', info: { playerState: 1 } }];
const END = [600, { event: 'infoDelivery', info: { playerState: 0 } }];

async function open({ say = [PLAY], block = false, step = STEP, theme = 'light', width = 1440, height = 900 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  ctx.setDefaultTimeout(8000);
  await ctx.addInitScript((s) => { if (top === self && !localStorage.getItem('chessio:v1')) localStorage.setItem('chessio:v1', s); }, JSON.stringify({ v: 1, prefs: { theme, sound: false }, placement: { elo: 500 } }));
  const page = await ctx.newPage();
  page.asked = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => r.url().includes('youtube') && page.asked.push(r.url()));
  await page.route('https://i.ytimg.com/**', (r) => (block ? r.abort() : r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><path fill="#789" d="M0 0h320v180H0z"/></svg>' })));
  await page.route('https://www.youtube-nocookie.com/**', (r) => (block ? r.abort() : r.fulfill({ contentType: 'text/html', body: fake(say) })));
  await page.route('**/licoes/mates1.js', (r) => r.fulfill({ contentType: 'text/javascript', body: `export default ${JSON.stringify({ 'mates1-1': { xp: 10, steps: [step] } })};` }));
  await page.goto(`${url}#/licao/mates1-1`);
  await page.waitForSelector('.video-box');
  const fits = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'passa da tela');
  const shot = async (n) => { await fits(); await page.waitForTimeout(300); await page.screenshot({ path: `${OUT}video-licao-${n}.png` }); };
  const play = () => page.getByRole('button', { name: /^Tocar/ }).click();
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('chessio:v1')));
  const end = async () => {
    await page.locator('.lesson-go').click();
    await page.getByRole('img', { name: '3 de 3 estrelas' }).waitFor();
    return state();
  };
  return { ctx, page, shot, play, state, end };
}

async function seen() {
  const t = await open({ say: [PLAY, END] });
  await t.page.getByText(`${min} min`).waitFor();
  assert.deepEqual(t.page.asked, [], 'nada do YouTube antes do clique');
  assert.equal(await t.page.locator('.lesson-go').textContent(), 'Pular vídeo');
  await t.play();
  const src = new URL(await t.page.locator('.video-box iframe').getAttribute('src'));
  assert.equal(src.origin + src.pathname, `https://www.youtube-nocookie.com/embed/${STEP.id}`);
  assert.deepEqual([src.searchParams.get('enablejsapi'), src.searchParams.get('origin'), src.searchParams.get('start')], ['1', new URL(url).origin, null]);
  await t.page.getByRole('button', { name: 'Visto' }).waitFor();
  assert.equal(await t.page.locator('.lesson-go').textContent(), 'Continuar');
  const s = await t.end();
  assert.ok(s.videos[STEP.id].seenAt && !s.videos[STEP.id].xpAt);
  assert.equal(s.xp, 10, 'só o XP da lição');
  // Conta na aba Vídeos.
  await t.page.goto(`${url}#/videos`);
  await t.page.locator(`.v-all [data-id="${STEP.id}"] .v-seen`).waitFor();
  // Volta na lição: já visto.
  await t.page.goto(`${url}#/licao/mates1-1`);
  await t.page.getByRole('button', { name: 'Visto' }).waitFor();
  await t.ctx.close();
}

async function skip() {
  const t = await open();
  const s = await t.end();
  assert.ok(!s.videos?.[STEP.id]?.seenAt, 'pulado não é visto');
  await t.ctx.close();
  // Botão "Já vi", e tocar sem acabar não conta.
  const m = await open({ say: [PLAY] });
  await m.play();
  await m.page.waitForTimeout(900);
  assert.ok(!(await m.state()).videos?.[STEP.id]?.seenAt);
  await m.page.getByRole('button', { name: 'Já vi' }).click();
  assert.ok((await m.end()).videos[STEP.id].seenAt);
  await m.ctx.close();
}

async function trouble() {
  // Bloqueado: o tocador não responde.
  const t = await open({ block: true, width: 390, height: 844 });
  await t.play();
  await t.page.getByText('O vídeo não abriu aqui').waitFor({ timeout: 14000 });
  assert.equal(await t.page.getByRole('link', { name: 'Abrir no YouTube' }).getAttribute('href'), `https://www.youtube.com/watch?v=${STEP.id}`);
  await t.shot('bloqueado-claro-390');
  assert.ok(!(await t.end()).videos?.[STEP.id]?.seenAt);
  await t.ctx.close();
}

async function offline() {
  const t = await open();
  await t.ctx.setOffline(true);
  await t.play();
  await t.page.getByText('O vídeo não abriu aqui').waitFor();
  assert.equal(await t.page.locator('.video-box iframe').count(), 0);
  await t.end();
  await t.ctx.close();
  const e = await open({ say: [[0, { event: 'onError', info: 150 }]] });
  await e.play();
  await e.page.getByText('O vídeo não abriu aqui').waitFor();
  await e.ctx.close();
}

async function english() {
  const v = VIDEOS.find((x) => x.lang === 'en');
  const t = await open({ step: { type: 'video', id: v.id, title: v.title, channel: v.channel, lang: 'en', start: 5 }, theme: 'dark', width: 390, height: 844 });
  await t.page.getByText('Vídeo em inglês').waitFor();
  await t.shot('ingles-escuro-390');
  await t.play();
  assert.match(await t.page.locator('.video-box iframe').getAttribute('src'), /&start=5$/);
  await t.ctx.close();
}

async function photos(theme, width, height) {
  const t = await open({ theme, width, height });
  await t.shot(`${theme === 'dark' ? 'escuro' : 'claro'}-${width}`);
  await t.ctx.close();
}

try {
  await Promise.all([seen(), skip(), trouble(), offline(), english()]);
  await Promise.all([photos('light', 1440, 900), photos('dark', 1440, 900), photos('light', 390, 844), photos('dark', 390, 844)]);
  assert.deepEqual(errors, []);
  console.log('Vídeo na lição certo, com YouTube de mentira.');
} finally {
  if (errors.length) console.log('Erros:', errors);
  await browser.close();
  server.close();
}
