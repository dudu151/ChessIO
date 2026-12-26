// Perfil, Ajustes e Amigos no navegador de verdade. Tira foto em out/.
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
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
context.setDefaultTimeout(8000);
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const go = async (r) => { await page.goto(`${url}#/${r}`); await page.waitForSelector(`main[data-page="${r.split('/')[0]}"]`); await page.waitForTimeout(150); };
const shot = (name, p = page) => p.screenshot({ path: `${OUT}pf-${name}.png`, fullPage: true });
const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('chessio:v1')));
const seed = async (state) => { await page.evaluate((s) => localStorage.setItem('chessio:v1', JSON.stringify(s)), state); await page.reload(); await page.waitForSelector('main[data-page]'); };
const btn = (name) => page.locator('main').getByRole('button', { name, exact: true });
const click = async (sq) => { const b = await page.locator(`main [data-sq="${sq}"]`).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };

// Histórico de teste. Só existe aqui.
function history(n) {
  let elo = 500;
  const games = [];
  for (let i = 0; i < n; i += 1) {
    const score = [1, 0, 1, 1, 1, 0.5, 0][i % 7];
    const next = elo + (score === 1 ? 18 : score ? 2 : -14);
    games.unshift({ id: `t${i}`, at: new Date(Date.now() - (n - i) * 20 * 3600e3).toISOString(), me: i % 3 ? 'w' : 'b', botElo: 500 + (i % 5) * 50, score, why: '', pgn: score === 1 ? '1. e4 e5 18. Qh7# 1-0' : '1. e4 *', eloBefore: elo, eloAfter: next });
    elo = next;
  }
  return { games, elo };
}
const today = await page.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
const rich = () => {
  const { games, elo } = history(24);
  return { v: 1, profile: { name: 'Ana', bio: 'O que o rival quer?', avatar: { piece: 'n', color: '#8B5CF6', tint: 'menta', back: 'raios', frame: 'madeira', extra: 'oculos' }, createdAt: '2026-10-01T12:00:00.000Z' }, prefs: {}, xp: 430, elo: { play: elo, puzzle: 560 }, streak: { count: 6, best: 6, last: today }, games };
};

try {
  // Vazio: nada inventado
  await go('perfil');
  assert.match(await page.locator('.elo-empty').innerText(), /Sem partidas/);
  assert.equal(await page.locator('.elo-box').count(), 0);
  await shot('vazio');

  // Item fechado não troca
  await go('perfil/estilo');
  await page.getByRole('button', { name: 'Neon. Abre' }).click();
  assert.equal((await saved())?.prefs.pieces ?? 'chiclete', 'chiclete');

  // Avisos: conquista e item aberto
  await seed({ v: 1, xp: 0 });
  await page.evaluate(async () => { const { completeLesson } = await import('./js/core/progress.js'); completeLesson('pense-1', 3, 70); });
  await page.getByText('Conquista: Primeira lição').waitFor();
  await page.getByText('Abriu 4 itens de estilo').waitFor();
  assert.ok((await saved()).badges['licao-1']);
  assert.ok((await saved()).badges.meta);

  // Cheio
  await seed(rich());
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('chessio:v1')).badges?.trio);
  await go('perfil');
  assert.equal(await page.locator('.games li').count(), 10);
  assert.equal(await page.locator('.games a').first().getAttribute('href'), '#/jogar/revisao/t23');
  await page.locator('.elo-box').scrollIntoViewIfNeeded();
  const box = await page.locator('.elo-box').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + 60);
  assert.equal(await page.locator('.elo-tip').isVisible(), true);
  await page.locator('.elo-box').focus();
  await page.keyboard.press('Home');
  assert.match(await page.locator('.elo-tip').innerText(), /500/);
  await page.locator('.name').fill('<b>Ana</b>');
  await page.locator('.bio').fill('Xeque, captura, ameaça');
  await page.locator('.tabs a', { hasText: 'Avatar' }).click();
  await page.waitForSelector('.pick-ava');
  assert.equal((await saved()).profile.name, '<b>Ana</b>');

  // Avatar
  await btn('Dama').click();
  await btn('Óculos escuros').click();
  await btn('Rosa').first().click();
  await btn('Vermelho').click();
  await btn('Ondas').click();
  assert.equal(await page.evaluate(() => document.activeElement.dataset.k), 'back-ondas'); // foco fica
  await page.reload();
  await page.waitForSelector('.pick-ava');
  assert.deepEqual((await saved()).profile.avatar, { piece: 'q', color: '#FF5A5A', tint: 'rosa', back: 'ondas', frame: 'madeira', extra: 'escuro' });
  assert.equal(await btn('Dama').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('.name').inputValue(), '<b>Ana</b>');

  // Peça e tabuleiro: prévia, partida, recarregar
  await go('perfil/estilo');
  await btn('Pixel').click();
  await btn('Noite').click();
  assert.equal(await page.locator('main .board .set-pixel').count(), 32);
  await click('e8');
  await click('g8');
  await go('jogar');
  assert.equal(await page.locator('main .board .set-pixel').count(), 32);
  assert.equal(await page.locator('main .board').getAttribute('data-board'), 'noite');
  await page.reload();
  await page.waitForSelector('main .board .set-pixel');
  // Troca com a partida aberta
  await btn('Começar partida').click();
  await page.evaluate(async () => { const { store } = await import('./js/core/store.js'); store.update((s) => { s.prefs.pieces = 'papel'; s.prefs.board = 'bosque'; }); });
  assert.ok(await page.locator('main .board .set-papel').count() >= 31);

  // Ajustes de sempre
  await go('ajustes');
  await page.getByLabel('Mostrar letras e números').uncheck();
  await page.getByLabel('Som').uncheck();
  await btn('Forte, 80 XP').click();
  assert.equal(await page.locator('.board.no-coords').count(), 1);
  let s = await saved();
  assert.deepEqual([s.prefs.coords, s.prefs.sound, s.goal.daily], [false, false, 80]);
  const [down] = await Promise.all([page.waitForEvent('download'), btn('Baixar cópia').click()]);
  const copy = `${OUT}copia.json`;
  await down.saveAs(copy);
  await btn('Apagar tudo').click();
  await page.locator('dialog').getByRole('button', { name: 'Apagar tudo' }).click();
  assert.equal((await saved()).games.length, 0);
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), btn('Abrir cópia').click()]);
  await chooser.setFiles(copy);
  await page.getByText('Cópia aberta.').waitFor();
  s = await saved();
  assert.deepEqual([s.games.length, s.goal.daily, s.prefs.pieces], [24, 80, 'papel']);

  // Cartão
  await go('amigos');
  await page.waitForSelector('canvas[data-ready]');
  const [png] = await Promise.all([page.waitForEvent('download'), btn('Baixar imagem').click()]);
  await png.saveAs(`${OUT}pf-cartao.png`);

  // Criar desafio
  await btn('Pretas').click();
  await btn('Final de torre').click();
  const link = await page.getByLabel('Link do desafio').inputValue();
  assert.match(link, /#\/amigos\/desafio\/b\/\d+\/r5k1\.5ppp/);
  assert.ok(!link.includes('Ana'));
  await btn('Colar posição').click();
  await page.getByLabel('Posição em FEN').fill('lixo');
  await page.getByText('Essa posição não existe').waitFor();
  assert.equal(await btn('Copiar desafio').isDisabled(), true);

  // Link torto: diz o erro e não quebra
  for (const bad of ['desafio', 'desafio/w', 'desafio/w/99999/inicio', 'desafio/w/800/%3Cimg%20src=x%3E', 'desafio/w/800/8.8.8.8.8.8.8.8_w_-_-_0_1', 'desafio/w/800/4k3.8.8.8.8.8.4R3.4K3_w_-_-_0_1']) {
    await go(`amigos/${bad}`);
    await page.getByText('Esse desafio não abre').waitFor();
  }
  await shot('desafio-torto');

  // Desafio bom: amigo sem nada salvo abre, joga e termina
  const other = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  other.setDefaultTimeout(20000);
  const friend = await other.newPage();
  friend.on('pageerror', (e) => errors.push(e.message));
  friend.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await friend.goto(link);
  await friend.getByRole('button', { name: 'Começar desafio' }).click();
  await friend.getByText('Sua vez').waitFor({ timeout: 30000 }); // IA de brancas joga antes
  await friend.screenshot({ path: `${OUT}pf-desafio.png` });
  await friend.getByRole('button', { name: 'Desistir' }).click();
  await friend.locator('dialog').getByRole('button', { name: 'Desistir' }).click();
  await friend.getByText('Você perdeu').waitFor();
  const fs = await friend.evaluate(() => JSON.parse(localStorage.getItem('chessio:v1')));
  assert.deepEqual([fs.duels.length, fs.elo.play, fs.games.length], [1, 500, 0]);
  // Mate em 1 pelo link
  await friend.goto(`${url}#/amigos/desafio/w/800/6k1.5ppp.8.8.8.8.5PPP.R5K1_w_-_-_0_1`);
  await friend.getByRole('button', { name: 'Começar desafio' }).click();
  for (const sq of ['a1', 'a8']) { const b = await friend.locator(`main [data-sq="${sq}"]`).boundingBox(); await friend.mouse.click(b.x + b.width / 2, b.y + b.height / 2); }
  await friend.getByText('Ganhei em 1 lance.').waitFor();
  await other.close();

  // Fotos ao mesmo tempo: claro e escuro, PC e celular
  await Promise.all(['light', 'dark'].flatMap((theme) => [[1440, 900], [390, 844]].map(async ([width, height]) => {
    const st = rich();
    st.prefs = { theme, pieces: theme === 'dark' ? 'neon' : 'chiclete', board: theme === 'dark' ? 'noite' : 'menta' };
    const ctx = await browser.newContext({ viewport: { width, height } });
    await ctx.addInitScript((x) => { if (!localStorage.getItem('chessio:v1')) localStorage.setItem('chessio:v1', JSON.stringify(x)); }, st);
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(e.message));
    for (const r of ['perfil', 'perfil/avatar', 'perfil/estilo', 'perfil/conquistas', 'ajustes', 'amigos', 'amigos/desafio/w/800/inicio']) {
      await p.goto(`${url}#/${r}`);
      await p.waitForSelector(`main[data-page="${r.split('/')[0]}"]`);
      await p.waitForTimeout(500);
      const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(over <= 0, `${r} passa da tela em ${width}: ${over}`);
      await shot(`${r.replaceAll('/', '-').slice(0, 18)}-${theme}-${width}`, p);
    }
    await ctx.close();
  })));
  assert.deepEqual(errors, []);
  console.log('Perfil, Ajustes e Amigos certos no navegador.');
} finally {
  if (errors.length) console.log('Erros:', errors);
  await browser.close();
  server.close();
}
