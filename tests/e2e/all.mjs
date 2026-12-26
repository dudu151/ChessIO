// Roda todo teste de navegador, dois por vez.
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('./', import.meta.url));
const todo = readdirSync(dir).filter((f) => f.endsWith('.mjs') && f !== 'all.mjs');
let bad = 0;
const run = (f) => new Promise((ok) => {
  let out = '';
  const p = spawn(process.execPath, [dir + f]);
  const kill = setTimeout(() => p.kill(), 170000);
  p.stdout.on('data', (d) => { out += d; });
  p.stderr.on('data', (d) => { out += d; });
  p.on('close', (code) => {
    clearTimeout(kill);
    if (code !== 0) bad += 1;
    console.log(`${code === 0 ? 'ok   ' : 'FALHA'} ${f}${code === 0 ? '' : `\n${out.slice(-1500)}`}`);
    ok();
  });
});
await Promise.all([0, 1].map(async () => { while (todo.length) await run(todo.shift()); }));
process.exit(bad ? 1 : 0);
