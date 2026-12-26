// XP, nível, Elo, ofensiva (dias seguidos). Contas puras em cima, ações embaixo.
import { store } from './store.js';

// Nível 4 sai em uns 2 ou 3 dias com meta de 40 XP.
export const levelCost = (level) => 25 + 10 * (level - 1);

export function levelInfo(xp) {
  let level = 1;
  let left = Math.max(0, Math.floor(xp));
  while (left >= levelCost(level)) {
    left -= levelCost(level);
    level += 1;
  }
  const need = levelCost(level);
  return { level, into: left, need, pct: left / need };
}

export const expectedScore = (me, opp) => 1 / (1 + 10 ** ((opp - me) / 400));

// score: 1 vitória, 0.5 empate, 0 derrota
export function nextElo(me, opp, score, games = 100) {
  const k = games < 15 ? 48 : 24;
  return Math.max(100, Math.round(me + k * (score - expectedScore(me, opp))));
}

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function nextStreak(streak, today) {
  if (streak.last === today) return streak;
  const [y, m, d] = today.split('-').map(Number);
  const yesterday = dayKey(new Date(y, m - 1, d - 1));
  const count = streak.last === yesterday ? streak.count + 1 : 1;
  return { count, best: Math.max(streak.best || 0, count), last: today };
}

// Ofensiva que vale para mostrar hoje. Perdeu um dia, mostra 0.
export function liveStreak(streak, today = dayKey()) {
  if (!streak.last) return 0;
  const [y, m, d] = today.split('-').map(Number);
  return streak.last === today || streak.last === dayKey(new Date(y, m - 1, d - 1)) ? streak.count : 0;
}

export const goalToday = (goal, today = dayKey()) => (goal.day === today ? goal.today : 0);

// Escada: cada faixa de Elo é uma peça.
export const RANKS = [
  { id: 'peao', piece: 'p', name: 'Peão', min: 0 },
  { id: 'cavalo', piece: 'n', name: 'Cavalo', min: 600 },
  { id: 'bispo', piece: 'b', name: 'Bispo', min: 1000 },
  { id: 'torre', piece: 'r', name: 'Torre', min: 1400 },
  { id: 'dama', piece: 'q', name: 'Dama', min: 1800 },
  { id: 'rei', piece: 'k', name: 'Rei', min: 2200 },
];
export const rankFor = (elo) => RANKS.findLast((r) => elo >= r.min) || RANKS[0];

// ---- ações ----

// Dá XP. Dispara evento 'chessio:xp' para a casca mostrar aviso.
export function addXp(amount, reason = '') {
  const before = levelInfo(store.get().xp).level;
  const today = dayKey();
  const newDay = store.get().streak.last !== today;
  store.update((s) => {
    s.xp += amount;
    s.goal.today = goalToday(s.goal, today) + amount;
    s.goal.day = today;
    s.streak = nextStreak(s.streak, today);
  });
  const after = levelInfo(store.get().xp).level;
  globalThis.dispatchEvent?.(new CustomEvent('chessio:xp', { detail: { amount, reason, levelUp: after > before ? after : null, streak: newDay ? store.get().streak.count : 0 } }));
}

// Nível que escolhe a dificuldade dos puzzles. Desce no erro; o Elo mostrado não.
export const puzzleLevel = (s = store.get()) => s.puzzleLevel ?? s.elo.puzzle;

// Resposta de puzzle. Só partida tira Elo: aqui ele sobe quando o nível passa dele. Volta { before, after }.
export function applyPuzzle(oppElo, score) {
  const s = store.get();
  const before = s.elo.puzzle;
  const level = nextElo(puzzleLevel(s), oppElo, score, Object.keys(s.puzzles).length);
  const after = Math.max(before, level);
  store.update((d) => { d.puzzleLevel = level; d.elo.puzzle = after; });
  return { before, after };
}

// stars: 1 a 3. Guarda o melhor.
export function completeLesson(id, stars, xp) {
  store.update((s) => {
    const old = s.lessons[id];
    s.lessons[id] = { stars: Math.max(stars, old?.stars || 0), doneAt: new Date().toISOString() };
  });
  addXp(xp, 'Lição');
}
