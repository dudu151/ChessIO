// Banco de puzzles do Lichess (CC0). Uma faixa de Elo por arquivo, aberta só quando precisa.
// Linha do arquivo: [id, fen, lances, elo, temas, ameaças]. O primeiro lance é do rival.
import { Chess } from '../../../vendor/chess.js';

export const STEP = 200;
export const BANDS = [400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000, 2200];
export const bandOf = (elo) => Math.min(2200, Math.max(400, Math.floor(elo / STEP) * STEP));

// letra: código curto no arquivo.
export const THEMES = [
  { id: 'mate1', c: '1', name: 'Mate em 1', tip: 'Dê o xeque e confira: o rei foge, alguém captura, alguém tapa?', done: 'Xeque sem fuga, sem captura e sem tapar. Isso é mate.' },
  { id: 'mate2', c: '2', name: 'Mate em 2', tip: 'Olhe primeiro os xeques. Depois a única resposta do rival.', done: 'O primeiro lance tirou a saída. O segundo fechou.' },
  { id: 'mate3', c: '3', name: 'Mate em 3', tip: 'Siga os xeques, um por um. O rival quase não tem escolha.', done: 'Lances forçados deixam a conta curta, mesmo em 3 lances.' },
  { id: 'garfo', c: 'g', name: 'Garfo', tip: 'Procure um lance que ataca duas coisas de uma vez.', done: 'Garfo: um lance ataca dois alvos. O rival só salva um.' },
  { id: 'cravada', c: 'c', name: 'Cravada', tip: 'Tem peça presa na frente do rei ou da dama?', done: 'Cravada: a peça da frente não sai, ou entrega a de trás.' },
  { id: 'espeto', c: 'e', name: 'Espeto', tip: 'Ataque a peça grande. O que tem atrás dela?', done: 'Espeto: a peça grande sai da frente e a de trás cai.' },
  { id: 'descoberto', c: 'd', name: 'Descoberto', tip: 'Mova uma peça e abra a linha da outra.', done: 'Descoberto: uma peça sai e a de trás ataca.' },
  { id: 'solta', c: 's', name: 'Peça solta', tip: 'Qual peça do rival não tem defesa?', done: 'Peça sem defesa é peça para pegar.' },
  { id: 'defesa', c: 'x', name: 'Defesa', tip: 'Primeiro ache a ameaça. Depois ache o lance que para ela.', done: 'Você achou a ameaça e parou o plano do rival.' },
  { id: 'final', c: 'f', name: 'Final', tip: 'Rei ativo e peão passado. Quem chega primeiro?', done: 'Poucas peças: cada lance conta.' },
];
export const themeById = (id) => THEMES.find((t) => t.id === id);
export const themesOf = (p) => [...p.themes].map((c) => THEMES.find((t) => t.c === c)).filter(Boolean);
export const isMate = (p) => /[123]/.test(p.themes);
export const mateIn = (p) => Number(/[123]/.exec(p.themes)?.[0]) || null;

export function unpack([id, fen, moves, elo, themes, threats]) {
  return { id, fen, moves: moves.split(' '), elo, themes, threats: threats ? threats.split(' ') : [] };
}

const cache = new Map();
export function loadBand(band) {
  if (!cache.has(band)) {
    const p = fetch(new URL(`./${band}.json`, import.meta.url)).then((r) => {
      if (!r.ok) throw new Error(`Faixa ${band} não abriu`);
      return r.json();
    }).then((rows) => rows.map(unpack));
    p.catch(() => cache.delete(band));
    cache.set(band, p);
  }
  return cache.get(band);
}

// Escolhe puzzle perto do Elo. Prefere os que o aluno não viu. Abre faixas vizinhas se faltar.
export async function pick(elo, { theme = null, seen = {}, skip = new Set(), rnd = Math.random, load = loadBand } = {}) {
  const goal = Math.min(2400, Math.max(400, elo));
  const code = theme && themeById(theme).c;
  const near = [...BANDS].sort((a, b) => Math.abs(a + STEP / 2 - goal) - Math.abs(b + STEP / 2 - goal));
  let all = [];
  for (let i = 0; i < near.length; i += 1) {
    all = all.concat((await load(near[i])).filter((p) => !skip.has(p.id) && (!code || p.themes.includes(code))));
    const fresh = all.filter((p) => !seen[p.id]);
    if (i >= 1 && fresh.length >= 12) return near12(fresh, goal, rnd);
  }
  const fresh = all.filter((p) => !seen[p.id]);
  const list = fresh.length ? fresh : all;
  return list.length ? near12(list, goal, rnd) : null;
}
function near12(list, goal, rnd) {
  const top = list.sort((a, b) => Math.abs(a.elo - goal) - Math.abs(b.elo - goal)).slice(0, 12);
  return top[Math.floor(rnd() * top.length)];
}

export async function findPuzzle(id, band) {
  return (await loadBand(band)).find((p) => p.id === id) || null;
}

// Mesmo puzzle para todo mundo no mesmo dia.
export const DAILY_BAND = 800;
export const dayNumber = (key) => { const [y, m, d] = key.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
export const dailyOf = (list, key) => list[(dayNumber(key) * 7) % list.length];

// ---- conta de material ----
export const WORTH = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

// Quanto quem joga ganha na linha, em pontos de peça. Olha até `plies` lances.
export function lineGain(fen, pv, plies = 6) {
  const c = new Chess(fen);
  let gain = 0;
  let sign = 1;
  for (const uci of pv.slice(0, plies)) {
    const m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    gain += sign * ((m.captured ? WORTH[m.captured] : 0) + (m.promotion ? WORTH[m.promotion] - 1 : 0));
    sign = -sign;
  }
  return gain;
}

// Lances de ameaça de verdade: mate em até 3, ou captura que ganha 2 pontos ou mais.
export function threatsFrom(fen, lines) {
  return lines.filter((l) => {
    if (l.mate > 0 && l.mate <= 3) return true;
    const m = new Chess(fen).move({ from: l.move.slice(0, 2), to: l.move.slice(2, 4), promotion: l.move[4] });
    return (m.captured || m.promotion) && lineGain(fen, l.pv) >= 2;
  }).map((l) => l.move);
}

// ---- repetir os erros ----
// Errou volta amanhã. Acertou volta em 3, 7 e 21 dias. Depois sai da fila.
export const GAPS = [1, 3, 7, 21];
export function nextReview(old, ok, today, band) {
  const day = dayNumber(today);
  const base = { ok, tries: (old?.tries || 0) + 1, at: new Date().toISOString(), band };
  if (!ok) return { ...base, step: 0, due: day + GAPS[0] };
  if (old?.due == null) return base;
  if (day < old.due) return { ...base, step: old.step, due: old.due }; // acertou antes da hora: fila não muda
  const step = old.step + 1;
  return step < GAPS.length ? { ...base, step, due: day + GAPS[step] } : base;
}
export const dueList = (puzzles, today) => Object.entries(puzzles)
  .filter(([, v]) => v.due != null && v.due <= dayNumber(today)).sort((a, b) => a[1].due - b[1].due).map(([id, v]) => ({ id, band: v.band }));

// ---- teste de nível ----
export const TEST = { min: 12, max: 15, start: 700 };

// Elo mais provável pelas respostas. Volta { elo, sd }.
export function estimate(answers) {
  let sum = 0;
  let mean = 0;
  let sq = 0;
  for (let e = 200; e <= 2500; e += 10) {
    let log = -((e - TEST.start) ** 2) / (2 * 450 ** 2);
    for (const a of answers) {
      const p = 1 / (1 + 10 ** ((a.elo - e) / 400));
      log += Math.log(a.ok ? p : 1 - p);
    }
    const w = Math.exp(log);
    sum += w; mean += w * e; sq += w * e * e;
  }
  mean /= sum;
  return { elo: Math.round(mean), sd: Math.sqrt(sq / sum - mean * mean) };
}
export const testDone = (answers) => answers.length >= TEST.max || (answers.length >= TEST.min && estimate(answers).sd < 150);
// Puzzle do Lichess dá número maior que partida. Descontamos.
export const playFromPuzzle = (elo) => Math.max(200, Math.round((elo - 100) / 10) * 10);
