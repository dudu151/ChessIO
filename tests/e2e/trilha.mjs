// Trilha: placa cai na casa, encosta na vizinha, barra de baixo, lista, teclado.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { serve } from '../../scripts/serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const { server, url } = await serve();
const browser = await chromium.launch();
const errors = [];
const DONE = ['pense-0', 'pense-roque', 'pense-1', 'pense-2'];

async function open(width) {
  const page = await browser.newPage({ viewport: { width, height: 860 } });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript((ids) => {
    if (!localStorage.getItem('chessio:v1')) localStorage.setItem('chessio:v1', JSON.stringify({ v: 1, xp: 60, lessons: Object.fromEntries(ids.map((x) => [x, { stars: 2 }])), basico: { torre: { niveis: [3], stars: 3, doneAt: 'x' }, bispo: { niveis: [3] } }, prefs: { motion: 'off' } }));
  }, DONE);
  await page.goto(`${url}#/aprender`);
  await page.waitForSelector('.barra');
  await page.waitForTimeout(250);
  return page;
}

try {
  await Promise.all([1440, 1280, 1000, 800, 390].map(async (width) => {
    const page = await open(width);
    const r = await page.evaluate(() => {
      const css = getComputedStyle(document.querySelector('.trilha'));
      const [a, b] = ['--a', '--b'].map((k) => parseFloat(css.getPropertyValue(k)));
      const fora = [];
      const at = [...document.querySelectorAll('.node')].map((n) => { const c = n.getBoundingClientRect(); return [c.x + c.width / 2, c.y + scrollY + c.height / 2]; });
      // Fundo da seção: losango claro no centro do ladrilho 2a x 2b.
      document.querySelectorAll('.sec').forEach((sec) => {
        const box = sec.getBoundingClientRect();
        const fase = parseFloat(getComputedStyle(sec, '::before').backgroundPositionY) || 0;
        sec.querySelectorAll('.node').forEach((n) => {
          const c = n.getBoundingClientRect();
          const i = (c.x + c.width / 2 - box.x - box.width / 2) / a;
          const j = (c.y + c.height / 2 - box.y - fase) / b;
          const ok = Math.abs(i - Math.round(i)) < 0.05 && Math.abs(j - Math.round(j)) < 0.05 && Math.abs((Math.round(i) + Math.round(j)) % 2) === 1;
          if (!ok) fora.push(`${n.getAttribute('aria-label')} ${i.toFixed(2)} ${j.toFixed(2)}`);
        });
      });
      const names = [...document.querySelectorAll('.node-name')].map((x) => x.getBoundingClientRect());
      return { a, b, fora, at, sai: names.filter((x) => x.left < 0 || x.right > innerWidth).length, over: document.documentElement.scrollWidth - innerWidth };
    });
    assert.deepEqual(r.fora, [], `placa fora da casa em ${width}`);
    assert.ok(r.over <= 0 && r.sai === 0, `passa da tela em ${width}: ${r.over}, ${r.sai} nomes`);
    if (width > 940) {
      const [[x1, y1], [x2, y2]] = r.at;
      assert.ok(Math.abs(Math.abs(x2 - x1) - r.a) < 1 && Math.abs(y2 - y1 - r.b) < 1, 'placas não se encostam');
    }
    await page.close();
  }));

  const page = await open(1280);
  assert.equal(await page.locator('.now .node-name').textContent(), 'Seu lance é seguro?');
  assert.ok(await page.locator('.seta').isHidden(), 'atual na tela: sem seta');
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await page.locator('.barra.k-rei').waitFor();
  await page.locator('.seta.cima').click();
  await page.locator('.barra.k-peao').waitFor();
  // Placa vizinha não rouba o clique: a ponta de baixo é da placa certa.
  const roubo = await page.evaluate(() => [...document.querySelectorAll('.node')].slice(0, 7).map((n) => { n.scrollIntoView({ block: 'center' }); const c = n.getBoundingClientRect(); const x = document.elementFromPoint(c.x + c.width / 2, c.y + c.height / 2); return x.closest('.node') === n ? '' : `${n.ariaLabel}: ${x.outerHTML.slice(0, 80)}`; }).filter(Boolean));
  assert.deepEqual(roubo, [], 'clique cai na placa errada');
  // Lista de lições: fechada não abre, feita abre.
  await page.getByRole('button', { name: 'Lista de lições' }).click();
  const list = page.locator('dialog .lista');
  assert.ok(await list.getByRole('button', { name: 'Partida pensada' }).isDisabled());
  await list.getByRole('button', { name: /O roque/ }).click();
  await page.waitForSelector('main[data-page="licao"]');
  assert.match(page.url(), /licao\/pense-roque/);
  assert.equal(await page.locator('dialog').count(), 0);
  // Entrada do básico: diz quanto falta e abre a página, com o menu em Aprender.
  await page.goBack();
  await page.waitForSelector('.barra');
  await page.waitForFunction(() => document.querySelector('.porta-conta').textContent === '1 de 20');
  await page.locator('.basico-porta').click();
  await page.waitForSelector('main[data-page="basico"] .bs-card');
  assert.equal(await page.locator('.side-link[aria-current]').innerText(), 'Aprender');
  // Teclado e barra.
  await page.goBack();
  await page.waitForSelector('.barra');
  await page.locator('.now .node').focus();
  await page.keyboard.press('Enter');
  await page.waitForURL(/licao\/pense-3/);
  await page.goBack();
  await page.getByRole('button', { name: 'Próxima lição' }).click();
  await page.waitForURL(/licao\/pense-3/);
  assert.deepEqual(errors, []);
  console.log('Trilha certa.');
} finally {
  await browser.close();
  server.close();
}
