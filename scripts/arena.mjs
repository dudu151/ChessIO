// Bot contra bot, em paralelo. Mede se Elo maior ganha mesmo.
// uso: node scripts/arena.mjs 24 400:600 600:800 t40:1400
// t40 = temperatura crua 40. Para sozinho em 55 s (ou SEG=300) e conta só jogo acabado.
import { availableParallelism } from 'node:os';
import { Chess } from '../public/vendor/chess.js';
import { Engine, scoreValue } from '../public/js/core/engine.js';
import { nodePort } from '../tests/node-port.mjs';

const [n, ...pairs] = process.argv.slice(2);
const end = Date.now() + (Number(process.env.SEG) || 55) * 1000;
const jobs = [];
for (let i = 0; i < Number(n); i += 1) for (const p of pairs) jobs.push({ p, i });
const res = Object.fromEntries(pairs.map((p) => [p, { pts: 0, n: 0 }]));
const go = (e, fen, spec) => (spec[0] === 't' ? e.botMove(fen, 1000, { temp: Number(spec.slice(1)) }) : e.botMove(fen, Number(spec), { movetime: 40 }));

async function game(e, a, b, i) {
  const c = new Chess();
  const white = i % 2 ? b : a;
  const black = i % 2 ? a : b;
  while (!c.isGameOver() && c.history().length < 120) {
    if (Date.now() > end) return null;
    c.move(await go(e, c.fen(), c.turn() === 'w' ? white : black));
  }
  let w = 0.5;
  if (c.isCheckmate()) w = c.turn() === 'w' ? 0 : 1;
  else if (!c.isGameOver()) {
    const v = scoreValue((await e.analyse(c.fen(), { depth: 10 })).lines[0]) * (c.turn() === 'w' ? 1 : -1);
    w = v > 300 ? 1 : v < -300 ? 0 : 0.5;
  }
  return i % 2 ? w : 1 - w; // pontos do segundo
}

await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 1) }, async () => {
  const e = new Engine(nodePort);
  while (jobs.length && Date.now() < end) {
    const { p, i } = jobs.shift();
    const s = await game(e, ...p.split(':'), i);
    if (s != null) { res[p].pts += s; res[p].n += 1; }
  }
  e.destroy();
}));
for (const [p, { pts, n: k }] of Object.entries(res)) {
  const q = (pts + 0.5) / (k + 1);
  console.log(`${p.padEnd(12)} segundo fez ${pts}/${k}, diferença medida ${Math.round(400 * Math.log10(q / (1 - q)))} (erro ±${Math.round(400 / Math.LN10 / Math.sqrt((k + 1) * q * (1 - q)))})`);
}
