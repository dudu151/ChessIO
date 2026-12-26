// Monta public/js/data/puzzles/*.json com o banco aberto do Lichess (CC0).
// Lê em fluxo. Não guarda o arquivo grande.
//   NODE_USE_ENV_PROXY=1 node scripts/puzzles.mjs           baixa
//   curl -s <URL> | node scripts/puzzles.mjs -              lê da entrada
//   node scripts/puzzles.mjs arquivo.csv.zst                lê do disco
import { createReadStream, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { Readable } from 'node:stream';
import { zstdDecompressSync } from 'node:zlib';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import { Chess } from '../public/vendor/chess.js';
import { Engine, passTurnFen } from '../public/js/core/engine.js';
import { BANDS, THEMES, bandOf, isMate, unpack, threatsFrom } from '../public/js/data/puzzles/bank.js';
import { nodePort } from '../tests/node-port.mjs';

const URL_DB = 'https://database.lichess.org/lichess_db_puzzle.csv.zst';
const OUT = fileURLToPath(new URL('../public/js/data/puzzles/', import.meta.url));
const QUOTA = { 400: 620, 600: 700, 800: 620, 1000: 620, 1200: 320, 1400: 280, 1600: 260, 1800: 240, 2000: 220, 2200: 200 };
const TAGS = { mateIn1: '1', mateIn2: '2', mateIn3: '3', fork: 'g', pin: 'c', skewer: 'e', discoveredAttack: 'd', doubleCheck: 'd', hangingPiece: 's', defensiveMove: 'x', endgame: 'f' };

function codes(themes) {
  const s = new Set(themes.split(' ').map((t) => TAGS[t]).filter(Boolean));
  if (/mate/i.test(themes)) s.delete('f'); // final aqui é final de verdade
  return [...s].sort().join('');
}

async function source() {
  const arg = process.argv[2];
  if (arg === '-') return process.stdin;
  if (arg) return createReadStream(arg);
  const r = await fetch(URL_DB);
  if (!r.ok) throw new Error(`Lichess respondeu ${r.status}`);
  return Readable.fromWeb(r.body);
}

// O arquivo vem em blocos (pzstd). Antes de cada um há um aviso de 12 bytes com o tamanho dele.
async function* text(stream) {
  let buf = Buffer.alloc(0);
  const src = stream[Symbol.asyncIterator]();
  const need = async (n) => {
    const got = [buf];
    let size = buf.length;
    while (size < n) {
      const { value, done } = await src.next();
      if (done) break;
      got.push(Buffer.from(value));
      size += value.length;
    }
    buf = Buffer.concat(got);
    return buf.length >= n;
  };
  const utf = new TextDecoder();
  while (await need(12)) {
    if (buf.readUInt32LE(0) !== 0x184d2a50 || buf.readUInt32LE(4) !== 4) throw new Error('Formato do arquivo mudou');
    const size = buf.readUInt32LE(8);
    if (!(await need(12 + size))) throw new Error('Arquivo cortado');
    yield utf.decode(zstdDecompressSync(buf.subarray(12, 12 + size)), { stream: true });
    buf = buf.subarray(12 + size);
  }
}

// 1. Filtra: muito jogado, nota estável, gente gostou.
const pool = new Map(BANDS.map((b) => [b, []]));
const mates = []; // para o treino do guia de mates
let total = 0;
for await (const line of createInterface({ input: Readable.from(text(await source())) })) {
  total += 1;
  const [id, fen, moves, rating, rd, pop, plays, themes] = line.split(',');
  const elo = Number(rating);
  // Puzzle muito fácil é raro no banco. Ali o filtro é mais solto.
  const [maxRd, minPop, minPlays] = elo < 600 ? [100, 75, 300] : [85, 90, 1000];
  if (!(elo >= 400 && elo <= 2400) || rd > maxRd || pop < minPop || plays < minPlays || moves.length > 60) continue;
  if (elo <= 1500 && plays >= 2000 && /mateIn[12]\b/.test(themes)) mates.push({ id, fen, moves, elo, themes, plays: Number(plays) });
  const c = codes(themes);
  if (c) pool.get(bandOf(elo)).push({ id, fen, moves, elo, themes: c, plays: Number(plays) });
}
console.log(`${total} linhas lidas.`);

// 2. Escolhe um tema por vez, do mais jogado para o menos. Assim todo tema aparece.
function choose(list, quota) {
  list.sort((a, b) => b.plays - a.plays);
  const lanes = THEMES.map((t) => list.filter((p) => p.themes.includes(t.c)));
  const got = new Map();
  while (got.size < quota && lanes.some((l) => l.length)) {
    for (const lane of lanes) {
      while (lane.length) {
        const p = lane.shift();
        if (got.has(p.id) || !valid(p)) continue;
        got.set(p.id, p);
        break;
      }
      if (got.size >= quota) break;
    }
  }
  return [...got.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
}
function valid(p) {
  try {
    const c = new Chess(p.fen);
    const m = p.moves.split(' ');
    m.forEach((u) => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }));
    return m.length % 2 === 0 && (!isMate(p) || c.isCheckmate());
  } catch { return false; }
}

// Mates com nome, de partidas reais. Uns o Lichess marca. Outros achamos pelo desenho final.
const TAGGED = { corredor: 'backRankMate', anastacia: 'anastasiaMate', boden: 'bodenMate', arabe: 'arabianMate', sufocado: 'smotheredMate' };
function shape(p) {
  const c = new Chess(p.fen);
  const m = p.moves.split(' ').map((u) => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] })).at(-1);
  if (!c.isCheckmate() || m.piece !== 'q') return null;
  const king = c.findPiece({ type: 'k', color: c.turn() })[0];
  const [df, dr] = [Math.abs(king.charCodeAt(0) - m.to.charCodeAt(0)), Math.abs(king[1] - m.to[1])];
  const helpers = c.attackers(m.to, m.color).map((s) => c.get(s).type);
  if (!helpers.length || df > 1 || dr > 1) return null;
  if (m.captured && /^f[27]$/.test(m.to) && /^e[18]$/.test(king) && helpers.includes('b') && Number(p.fen.split(' ')[5]) <= 8) return 'pastor';
  if (/^[gh][27]$/.test(m.to) && /^[gh][18]$/.test(king)) return 'apoio';
  if (df + dr === 1 && /^[a-f][18]$/.test(king) && m.to[1] !== king[1]) return 'beijo';
  return null;
}
const guide = { corredor: [], apoio: [], beijo: [], pastor: [], anastacia: [], boden: [], arabe: [], sufocado: [] };
mates.sort((a, b) => b.plays - a.plays);
for (const p of mates) {
  const tag = Object.keys(TAGGED).find((k) => p.themes.includes(TAGGED[k]));
  const open = Object.keys(guide).some((k) => guide[k].length < 8 && !TAGGED[k]);
  const key = tag || (open && shape(p));
  if (key && guide[key].length < 8) guide[key].push(p);
}
for (const k of Object.keys(guide)) {
  guide[k] = guide[k].sort((a, b) => a.elo - b.elo).map((p) => [p.id, p.fen, p.moves, p.elo, codes(p.themes)]);
}
console.log('guia', Object.entries(guide).map(([k, v]) => `${k} ${v.length}`).join(', '));
writeFileSync(`${OUT}mates.json`, `{\n${Object.entries(guide).map(([k, v]) => `"${k}": [\n${v.map((r) => JSON.stringify(r)).join(',\n')}\n]`).join(',\n')}\n}\n`);

// 3. O Stockfish diz o que o rival ameaça na vez do aluno.
const chosen = BANDS.map((b) => ({ band: b, list: choose(pool.get(b), QUOTA[b]) }));
const jobs = chosen.flatMap((c) => c.list);
let at = 0;
await Promise.all(cpus().map(async () => {
  const engine = new Engine(nodePort);
  while (at < jobs.length) {
    const p = jobs[at++];
    const c = new Chess(p.fen);
    const u = p.moves.slice(0, 5).trim();
    c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    const pass = passTurnFen(c);
    p.threats = pass && !new Chess(pass).isGameOver() ? threatsFrom(pass, (await engine.analyse(pass, { depth: 11, multipv: 5 })).lines).join(' ') : '';
  }
  engine.destroy();
}));

for (const { band, list } of chosen) {
  const rows = list.map((p) => JSON.stringify([p.id, p.fen, p.moves, p.elo, p.themes, p.threats]));
  writeFileSync(`${OUT}${band}.json`, `[\n${rows.join(',\n')}\n]\n`);
  const n = Object.fromEntries(THEMES.map((t) => [t.id, list.filter((p) => p.themes.includes(t.c)).length]));
  console.log(band, `de ${pool.get(band).length}`, list.length, JSON.stringify(n), 'ameaça', list.filter((p) => p.threats).length);
}
process.exit(0);
