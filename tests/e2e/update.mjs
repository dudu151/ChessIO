// Navegador com arquivo velho guardado pega a versão nova sozinho, uma vez só.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from '../../scripts/serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const top = fileURLToPath(new URL('../../', import.meta.url));
const root = mkdtempSync(join(tmpdir(), 'chessio-'));
const put = (build) => { cpSync(join(top, 'public'), root, { recursive: true }); execFileSync(process.execPath, [join(top, 'scripts/stamp.mjs'), root, build]); };
put('v1');
const { server, url } = await serve(0, { root, cache: 'max-age=600' });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  let loads = 0;
  page.on('load', () => { loads += 1; });
  const title = () => page.locator('.unit-head h3').first().innerText();
  await page.goto(url);
  await page.waitForFunction(() => localStorage.getItem('chessio:build') === 'v1');
  await page.waitForSelector('.unit-head');
  assert.notEqual(await title(), 'Título novo');
  put('v2');
  const f = join(root, 'js/data/trilha.js');
  writeFileSync(f, readFileSync(f, 'utf8').replace("'Pare e pense'", "'Título novo'"));
  loads = 0;
  await page.goto('about:blank');
  await page.goto(url);
  await page.getByText('Título novo').first().waitFor({ timeout: 10000 });
  await page.waitForTimeout(800);
  assert.ok(loads <= 3, `recarregou demais: ${loads}`);
  console.log('Atualiza sozinho.');
} finally {
  await browser.close();
  server.close();
  rmSync(root, { recursive: true, force: true });
}
