// Mede as partidas da trilha: um bot faz o aluno. É motor contra motor, não é gente.
// uso: node scripts/chefes.mjs 40 [Elo do aluno=600] [lição...]   Lição pode ter outro bot: tatica1-5@450
// Para sozinho em 55 s (ou SEG=300) e conta só jogo acabado.
import { availableParallelism } from 'node:os';
import { Chess } from '../public/vendor/chess.js';
import { Engine } from '../public/js/core/engine.js';
import { feio, nota } from '../public/js/pages/licao.js';
import { READY } from '../public/js/data/trilha.js';
import { nodePort } from '../tests/node-port.mjs';

const [n = 40, elo = 600, ...only] = process.argv.slice(2);
const end = Date.now() + (Number(process.env.SEG) || 55) * 1000;
const all = {};
for (const u of READY) for (const [id, l] of Object.entries((await import(`../public/js/data/licoes/${u}.js`)).default)) {
  const s = l.steps.find((x) => x.type === 'partida' && x.goal !== 'mate');
  if (s) all[id] = s;
}
const jobs = [];
const res = {};
const names = only.length ? only : Object.keys(all);
for (let i = 0; i < Number(n); i += 1) for (const name of names) {
  const [id, bot] = name.split('@');
  res[name] ??= { win: 0, draw: 0, loss: 0, slips: 0, plies: 0 };
  jobs.push({ name, s: { ...all[id], botElo: Number(bot) || all[id].botElo } });
}

// 'limpa': conta erro feio como o leitor conta, sem voltar lance.
async function game(e, s) {
  const c = new Chess(s.fen);
  let mine = 0;
  let bad = 0;
  while (!c.isGameOver() && c.history().length < 400) {
    if (Date.now() > end) return null;
    const me = c.turn() === s.me;
    const was = me && s.goal === 'limpa' && nota((await e.analyse(c.fen(), { depth: 10 })).lines[0]);
    c.move(await e.botMove(c.fen(), me ? Number(elo) : s.botElo));
    if (!me) continue;
    mine += 1;
    if (s.goal !== 'limpa' || c.isCheckmate()) continue;
    if (feio(was, c, c.isGameOver() ? null : (await e.analyse(c.fen(), { depth: 10 })).lines[0])) bad += 1;
    if (bad > s.erros) return { out: 'loss', bad, plies: c.history().length };
    if (mine >= s.moves) return { out: 'win', bad, plies: c.history().length };
  }
  const out = c.isCheckmate() ? (c.turn() === s.me ? 'loss' : 'win') : s.goal === 'limpa' ? 'loss' : 'draw';
  return { out, bad, plies: c.history().length };
}

await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 1) }, async () => {
  const e = new Engine(nodePort);
  while (jobs.length && Date.now() < end) {
    const { name, s } = jobs.shift();
    const r = await game(e, s);
    if (!r) continue;
    res[name][r.out] += 1;
    res[name].slips += r.bad;
    res[name].plies += r.plies;
  }
  e.destroy();
}));
console.log(`Aluno: bot de ${elo}. Medida entre motores.`);
for (const [name, r] of Object.entries(res)) {
  const k = r.win + r.draw + r.loss;
  if (!k) { console.log(`${name}: nenhum jogo acabou`); continue; }
  const p = (r.win + r.draw / 2) / k;
  console.log(`${name.padEnd(14)} ${k} jogos: ${r.win} ganha, ${r.draw} empata, ${r.loss} perde. Pontos ${Math.round(p * 100)}% (±${Math.round(196 * Math.sqrt((p * (1 - p)) / k))}). ${Math.round(r.plies / k / 2)} lances${r.slips ? `, ${(r.slips / k).toFixed(1)} erros feios` : ''}`);
}
