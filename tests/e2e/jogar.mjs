// Jogar no navegador: guiado, erro grave com volta, relógio, revisão. Fotos em claro e escuro.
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
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light', permissions: ['clipboard-read', 'clipboard-write'] });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

const btn = (name) => page.getByRole('button', { name, exact: true });
const bubble = (t) => page.locator('.bubble', { hasText: t }).waitFor({ timeout: 20000 });
const tap = async (sq) => { const b = await page.locator(`[data-sq="${sq}"]`).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
const move = async (a, b) => { await tap(a); await tap(b); };
const state = () => page.evaluate(async () => (await import('./js/core/store.js')).store.get());
const plies = async () => (await page.locator('.moves li span').allInnerTexts()).filter(Boolean).length;
const until = (n) => page.waitForFunction((k) => [...document.querySelectorAll('.moves li span')].filter((x) => x.textContent).length >= k, n, { timeout: 20000 });
// Foto em 4 jeitos. Confere que nada passa da largura.
async function shots(name) {
  for (const [w, hgt] of [[1440, 900], [390, 844]]) {
    await page.setViewportSize({ width: w, height: hgt });
    for (const theme of ['light', 'dark']) {
      await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
      await page.waitForTimeout(250);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(over <= 0, `${name} ${w} passa da tela: ${over}`);
      await page.screenshot({ path: `${OUT}${name}-${w}-${theme}.png` });
    }
  }
  await page.evaluate(() => { delete document.documentElement.dataset.theme; });
  await page.setViewportSize({ width: 1440, height: 900 });
}
// Põe uma partida aberta e entra nela.
async function openGame(extra) {
  await page.goto(`${url}#/perfil`);
  await page.waitForSelector('main[data-page="perfil"]');
  await page.evaluate(async (g) => {
    const { store } = await import('./js/core/store.js');
    store.update((s) => { s.current = { id: `t${Math.random()}`.replace('.', ''), at: new Date().toISOString(), me: 'b', rival: 'moringa', elo: 500, mode: 'guiado', time: 'livre', helps: 0, habit: { asked: 0, right: 0 }, clock: null, ...g }; });
  }, extra);
  await page.goto(`${url}#/jogar`);
  await btn('Continuar partida').click();
}
const PASTOR = ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'd1h5'];

try {
  // Começar
  await page.goto(`${url}#/jogar`);
  await btn('Começar partida').waitFor();
  assert.equal(await page.locator('.rival').count(), 6);
  await shots('jogar-comecar');
  await btn('Começar partida').click();
  await move('e2', 'e4');
  await until(2);
  assert.equal((await state()).current.moves.length >= 2, true);
  // Recarregar guarda a partida
  await page.reload();
  await btn('Continuar partida').click();
  await until(2);

  // Sagaz: nenhum texto pisca. Ameaça velha e captura não viram pergunta.
  await openGame({ moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6'], me: 'w' });
  await bubble('Sem ameaça séria');
  await page.evaluate(() => {
    window.said = [];
    const look = () => { const t = document.querySelector('.coach-row .bubble')?.textContent; if (t !== said.at(-1)?.t) said.push({ t, at: performance.now() }); requestAnimationFrame(look); };
    look();
  });
  await move('a2', 'a3');
  await page.locator('.thinking').waitFor();
  await until(6);
  await page.waitForFunction(() => !document.querySelector('.coach-row.olhando, .coach-row.rival'));
  await page.waitForTimeout(900);
  const said = await page.evaluate(() => said.map((x, i) => ({ t: x.t, ms: (said[i + 1]?.at ?? performance.now()) - x.at })));
  for (const s of said) assert.ok(s.ms > 700, `texto piscou ${Math.round(s.ms)} ms: ${s.t}`);
  await openGame({ moves: [...PASTOR, 'a7a6', 'a2a3'] });
  await bubble('Tem perigo no tabuleiro');
  assert.equal(await page.locator('.coach-row.pergunta').count(), 0);
  await openGame({ moves: ['e2e4', 'd7d5', 'e4d5'] });
  await bubble('Ele comeu o peão em d5');
  assert.equal(await page.locator('.coach-row.pergunta').count(), 0);

  // Guiado: pergunta, erro, acerto
  await openGame({ moves: PASTOR });
  await page.locator('.coach-row.pergunta').waitFor();
  await shots('jogar-pergunta');
  await tap('a8');
  await bubble('Não é aí. Olhe a dama em h5.');
  assert.equal(await plies(), 5);
  await tap('f7');
  await bubble('O rival quer dar mate: dama come em f7.');
  assert.equal(await page.locator('.arrow.threat').count(), 1);
  await page.locator('.chip', { hasText: 'Capturas' }).waitFor();
  await shots('jogar-ameaca');

  // Erro grave: aviso e volta
  await move('g8', 'f6');
  await bubble('Espere! Esse lance perde muito.');
  await bubble('O rival dá mate: dama come em f7. Essa ameaça já estava lá.');
  await shots('jogar-aviso');
  await btn('Voltar o lance').click();
  await bubble('Pense de novo');
  await page.getByText('1 ajuda usada. Vale metade do Elo.').waitFor();
  assert.equal(await plies(), 5);
  await page.waitForTimeout(300);
  await move('g7', 'g6');
  await until(7);
  await page.waitForFunction(() => !document.querySelector('.coach-row.olhando, .coach-row.rival'));
  if (await btn('Pular').isVisible()) await btn('Pular').click();
  await btn('Voltar lance').click();
  await page.getByText('2 ajudas usadas').waitFor();
  assert.equal(await plies(), 5);
  await btn('Me mostra').click();
  await btn('Dica').click();
  await page.getByText('3 ajudas usadas. Não conta no Elo.').waitFor();
  await btn('Girar').click();
  // Deixar levar mate: não conta no Elo
  const elo0 = (await state()).elo.play;
  await page.getByRole('button', { name: 'Desistir' }).click();
  await page.locator('dialog').getByRole('button', { name: 'Desistir' }).click();
  await page.getByText('Você perdeu').waitFor();
  assert.equal((await state()).elo.play, elo0);
  assert.equal((await state()).current, undefined);
  await page.locator('dialog').getByRole('button', { name: 'Ver tabuleiro' }).click();
  await btn('Copiar PGN').click();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /\[Result "1-0"\][\s\S]*1\. e4 e5 2\. Bc4 Nc6 3\. Qh5 1-0/);
  await btn('Revanche').click();
  await page.locator('.chip, .coach-row').first().waitFor();

  // Sem ameaça não inventa. Aviso e livre ficam quietos.
  await openGame({ me: 'w', moves: ['e2e4', 'e7e5'] });
  await bubble('Sem ameaça séria');
  await openGame({ mode: 'aviso', moves: PASTOR });
  await bubble('Só aviso erro grande.');
  await move('g8', 'f6');
  await bubble('Espere!');
  await btn('Jogar assim mesmo').click();
  await until(7);
  await openGame({ mode: 'livre', moves: PASTOR });
  await page.locator('.quiet').waitFor();
  assert.equal(await page.locator('.bubble').count(), 0);
  assert.equal(await btn('Dica').count(), 0);

  // Relógio
  const before = (await state()).elo.play;
  await openGame({ moves: PASTOR, time: 'm5', clock: { w: 200000, b: 4000 } });
  await page.locator('.coach-row.pergunta').waitFor();
  await shots('jogar-relogio');
  await page.locator('dialog').getByText('Seu tempo acabou.').waitFor({ timeout: 8000 });
  assert.ok((await state()).elo.play < before);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}jogar-derrota.png` });

  // Revisão
  const pgn = '1. e4 e5 2. Nf3 Nc6 3. Bc4 h6 4. Ng5 hxg5 5. d3 Nf6 6. O-O d5 7. exd5 Nxd5 8. Qf3 Nd4 9. Qxd5 Qxd5 10. Bxd5 Nxc2 11. Bxb7 Bxb7 12. Bxg5 Nxa1 13. Nc3 Bd6 14. Rxa1 Rxh2 15. Re1 f6 16. Be3 Rxg2+ 17. Kf1 Rh2 18. d4 Rh1+ 19. Ke2 Rxe1+ 20. Kxe1 exd4 0-1';
  await page.evaluate(async (p) => {
    const { store } = await import('./js/core/store.js');
    store.update((s) => s.games.unshift({ id: 'rev1', at: new Date().toISOString(), me: 'w', botElo: 500, rival: 'moringa', rivalName: 'Moringa', score: 0, why: 'Você desistiu.', pgn: p, eloBefore: 500, eloAfter: 490 }));
  }, pgn);
  await page.locator('dialog').getByRole('button', { name: 'Ver tabuleiro' }).click();
  await page.goto(`${url}#/jogar/revisao/rev1`);
  await page.getByText('Revendo a partida').waitFor();
  // A tela responde durante a análise
  await page.getByRole('button', { name: 'Lance anterior' }).click();
  await page.getByText('39 de 40', { exact: false }).or(page.getByText('38 de 39')).first().waitFor({ timeout: 1500 });
  const t0 = Date.now();
  await page.locator('.tally').waitFor({ timeout: 60000 });
  console.log(`Revisão em ${Date.now() - t0} ms`);
  await page.locator('.moves.tagged button', { hasText: 'Ng5' }).click();
  await page.getByText('Seu', { exact: false }).first().waitFor();
  assert.match(await page.locator('.why').innerText(), /Erro grave[\s\S]*peão em h6 come seu cavalo em g5/);
  assert.match(await page.locator('.why').innerText(), /Melhor: .+\. (Esse lance|Não tem um motivo simples)/);
  await shots('revisao');
  await page.getByRole('button', { name: /Tente de novo/ }).click();
  await bubble('Posição 1 de');
  await page.waitForTimeout(300);
  await shots('revisao-treino');
  const n = await page.evaluate(async () => {
    const { store } = await import('./js/core/store.js');
    const { worst } = await import('./js/core/coach.js');
    const r = store.get().games.find((g) => g.id === 'rev1').review;
    return worst(r, 'w').map((i) => r.moves[i].best);
  });
  for (let k = 0; k < n.length; k += 1) {
    if (k === 0) { await move(n[0].slice(0, 2), n[0].slice(2, 4)); await bubble('É o melhor.'); } else { await btn('Ver resposta').click(); await bubble('A resposta'); }
    await btn(k + 1 < n.length ? 'Próxima' : 'Terminar').click();
    await page.waitForTimeout(300);
  }
  await page.locator('.tally').waitFor();
  assert.equal((await state()).games.find((g) => g.id === 'rev1').redo, true);
  await page.goto(`${url}#/jogar/revisao/nao-existe`);
  await page.getByText('Partida não achada').waitFor();

  assert.deepEqual(errors, []);
  console.log('Jogar: tudo certo no navegador.');
} catch (err) {
  await page.screenshot({ path: `${OUT}jogar-falha.png` });
  throw err;
} finally {
  if (errors.length) console.log('Erros:', errors);
  await browser.close();
  server.close();
}
