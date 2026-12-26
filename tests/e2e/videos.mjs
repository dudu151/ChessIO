// Página de vídeos. YouTube é trocado por página falsa: este teste não prova que o vídeo toca.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serve } from '../../scripts/serve.mjs';
import { VIDEOS, QUIZ } from '../../public/js/data/videos.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = fileURLToPath(new URL('./out/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const { server, url } = await serve();
const browser = await chromium.launch();
const errors = [];

async function open(width, height, colorScheme, covers = true) {
  const page = await browser.newPage({ viewport: { width, height }, colorScheme });
  page.asked = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => r.url().includes('youtube') && page.asked.push(r.url()));
  await page.route('https://i.ytimg.com/**', (r) => (covers ? r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><path fill="#789" d="M0 0h320v180H0z"/><text x="70" y="95" font-size="22" fill="#fff">capa de teste</text></svg>' }) : r.abort()));
  await page.route('https://www.youtube-nocookie.com/**', (r) => r.fulfill({ contentType: 'text/html', body: '<body style="background:#222;color:#fff">tocador de teste' }));
  page.on('dialog', (d) => d.dismiss());
  return page;
}
const fits = async (page, name) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name} passa da tela`);
const xp = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('chessio:v1'))?.xp || 0);
const answer = async (page, v) => { for (const a of QUIZ[v.quiz].ask) await page.getByRole('button', { name: a.right, exact: true }).click(); };

async function flow() {
  const page = await open(1440, 900, 'light');
  await page.goto(`${url}#/videos`);
  const cards = page.locator('.v-all .v-card');
  await cards.first().waitFor();
  assert.equal(await cards.count(), VIDEOS.length);
  await page.locator('.v-now').getByText('Sua unidade: Pare e pense').waitFor();
  assert.equal(await page.locator('.v-now .v-card').count(), 3);

  await page.getByRole('button', { name: 'Gambitos', exact: true }).click();
  assert.equal(await cards.count(), VIDEOS.filter((v) => v.topic === 'gambito').length);
  await page.getByLabel('Nível').selectOption('facil');
  await page.getByLabel('Buscar vídeo').fill('escoces');
  assert.equal(await cards.count(), 1);
  await page.getByLabel('Buscar vídeo').fill('zzzz');
  await page.getByRole('button', { name: 'Limpar filtros' }).click();
  assert.equal(await cards.count(), VIDEOS.length);
  await page.getByLabel('Língua').selectOption('en');
  assert.equal(await cards.count(), VIDEOS.filter((v) => v.lang === 'en').length);

  // Abre um vídeo. Nada do YouTube antes do clique.
  const v = VIDEOS.find((x) => x.quiz === 'escoces');
  await page.goto(`${url}#/videos/${v.id}`);
  const opt = page.getByRole('button', { name: QUIZ.escoces.ask[0].right });
  await opt.waitFor();
  assert.ok(await opt.isDisabled());
  assert.deepEqual(page.asked, []);
  await page.getByRole('button', { name: /^Tocar/ }).click();
  await page.waitForSelector('.v-stage iframe');
  assert.match(await page.locator('.v-stage iframe').getAttribute('src'), new RegExp(`^https://www\\.youtube-nocookie\\.com/embed/${v.id}\\?`));
  assert.equal(await xp(page), 0, 'tocar não dá XP');
  await page.getByRole('button', { name: QUIZ.escoces.ask[0].wrong[0] }).click();
  await page.getByText('Ainda não').waitFor();
  assert.equal(await xp(page), 0);
  await answer(page, v);
  assert.equal(await xp(page), 5);
  assert.equal(await page.getByRole('button', { name: 'Visto', exact: true }).getAttribute('aria-pressed'), 'true');
  // Desmarcar, voltar e responder de novo não dá XP outra vez.
  await page.getByRole('button', { name: 'Visto', exact: true }).click();
  await page.reload();
  await page.getByRole('button', { name: /^Tocar/ }).click();
  await answer(page, v);
  assert.equal(await xp(page), 5, 'XP uma vez só');
  await page.waitForTimeout(3200);
  await page.screenshot({ path: `${OUT}videos-respondido.png` });
  // Lição ainda fechada: vai para o treino.
  await page.getByRole('button', { name: 'Treinar gambitos' }).click();
  await page.waitForSelector('main[data-page="aberturas"]');
  await page.goto(`${url}#/videos/${VIDEOS.find((x) => x.quiz === 'ameaca').id}`);
  await page.getByRole('button', { name: /^Lição:/ }).click();
  await page.waitForSelector('main[data-page="licao"]');
  await page.close();
}

async function photos(width, height, scheme) {
  const page = await open(width, height, scheme);
  const tag = `${width}-${scheme === 'dark' ? 'escuro' : 'claro'}`;
  await page.goto(`${url}#/videos`);
  await page.waitForSelector('.v-card');
  await page.waitForTimeout(300);
  await fits(page, `lista ${tag}`);
  await page.screenshot({ path: `${OUT}videos-lista-${tag}.png` });
  await page.locator('.v-filters').scrollIntoViewIfNeeded();
  await page.evaluate(() => document.querySelector('.v-all').scrollIntoView());
  await page.screenshot({ path: `${OUT}videos-filtro-${tag}.png` });
  await page.goto(`${url}#/videos/${VIDEOS.find((v) => v.lang === 'en').id}`);
  await page.waitForSelector('.v-watch');
  await page.waitForTimeout(300);
  await fits(page, `vídeo ${tag}`);
  await page.screenshot({ path: `${OUT}videos-ver-${tag}.png`, fullPage: width < 500 });
  await page.close();
}

async function noCover() {
  const page = await open(1000, 800, 'light', false);
  await page.goto(`${url}#/videos`);
  await page.waitForFunction(() => document.querySelector('.v-now .v-cover') && !document.querySelector('.v-now img'));
  await fits(page, 'sem capa');
  await page.screenshot({ path: `${OUT}videos-sem-capa.png` });
  await page.close();
}

try {
  await Promise.all([flow(), noCover(), photos(1440, 900, 'light'), photos(1440, 900, 'dark'), photos(390, 844, 'light'), photos(390, 844, 'dark')]);
  assert.deepEqual(errors, []);
  console.log('Vídeos: tudo certo, com YouTube de mentira.');
} finally {
  if (errors.length) console.log('Erros:', errors);
  await browser.close();
  server.close();
}
