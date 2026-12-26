// Liga o Stockfish no node, só para teste.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline';

const JS = fileURLToPath(new URL('../public/vendor/stockfish/stockfish-19-lite-single.js', import.meta.url));

export function nodePort(onLine) {
  const p = spawn(process.execPath, [JS], { stdio: ['pipe', 'pipe', 'inherit'] });
  p.on('exit', (code) => { if (code) throw new Error(`Motor saiu com código ${code}`); });
  createInterface({ input: p.stdout }).on('line', onLine);
  return { post: (t) => p.stdin.write(`${t}\n`), stop: () => p.kill() };
}
