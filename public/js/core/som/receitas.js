// Os sons. Melodias próprias, quase todas em ré maior para combinar entre si.
// group: 'board' ou 'prize'. pri: maior vence. hold: segundos em que som menor não corta.
// lead (só tabuleiro): quando um prêmio pode entrar depois dele. vol: acertado com scripts/sons.mjs.
import { begin, wood, marimba, bell, pad, whoosh, brass, choir, cymbal, pop } from './instrumentos.js';

const NOTE = { C: -9, D: -7, E: -5, 'F#': -3, G: -2, A: 0, B: 2, 'C#': -8 };
// hz('A4') = 440
export const hz = (n) => 440 * 2 ** ((NOTE[n.slice(0, -1)] + (Number(n.at(-1)) - 4) * 12) / 12);
const roll = (k, play, notes, at, step, opts) => notes.forEach((n, i) => play(k, hz(n), at + i * step, opts));

// Sequência de acertos: sobe pela escala de cinco notas e para no topo.
const CLIMB = [0, 2, 4, 7, 9, 12];
export const climb = (n) => 2 ** (CLIMB[Math.max(0, Math.min(CLIMB.length - 1, n))] / 12);

export const SOUNDS = {
  // ---- tabuleiro ----
  move: { label: 'Seu lance', group: 'board', pri: 10, hold: 0.04, lead: 0.13, vol: 0.54,
    make: (k) => wood(k, 0) },
  rival: { label: 'Lance do rival', group: 'board', pri: 10, hold: 0.04, lead: 0.13, vol: 0.47,
    make: (k) => wood(k, 0, { f: 142, hard: 0.4 }) },
  capture: { label: 'Captura', group: 'board', pri: 11, hold: 0.08, lead: 0.17, vol: 0.44,
    make: (k) => { wood(k, 0, { f: 290, vol: 0.6, hard: 1 }); wood(k, 0.05, { f: 150, hard: 1 }); } },
  castle: { label: 'Roque', group: 'board', pri: 12, hold: 0.14, lead: 0.24, vol: 0.45,
    make: (k) => { wood(k, 0, { f: 165 }); wood(k, 0.115, { f: 205, vol: 0.85 }); } },
  promote: { label: 'Promoção', group: 'board', pri: 13, hold: 0.25, lead: 0.42, vol: 0.54, eco: 0.25,
    make: (k) => { wood(k, 0, { vol: 0.8 }); roll(k, marimba, ['A4', 'D5', 'E5', 'A5'], 0.07, 0.055, { vol: 0.75, dur: 0.38 }); } },
  check: { label: 'Xeque', group: 'board', pri: 14, hold: 0.15, lead: 0.3, vol: 0.53, eco: 0.12,
    make: (k) => { wood(k, 0, { hard: 1, vol: 0.9 }); marimba(k, hz('B4'), 0.055, { vol: 0.8, dur: 0.22 }); marimba(k, hz('F#5'), 0.135, { vol: 0.8, dur: 0.32 }); } },
  illegal: { label: 'Lance proibido', group: 'board', pri: 9, hold: 0.04, lead: 0.16, vol: 0.31,
    make: (k) => { wood(k, 0, { f: 118, hard: 0.1 }); wood(k, 0.085, { f: 108, hard: 0.1, vol: 0.75 }); } },
  lowtime: { label: 'Pouco tempo', group: 'board', pri: 15, hold: 0.3, lead: 0.5, vol: 0.5,
    make: (k) => [0, 0.14, 0.28, 0.42].forEach((at, i) => wood(k, at, { f: i % 2 ? 330 : 420, hard: 1, vol: 0.8 })) },
  start: { label: 'Começo de partida', group: 'board', pri: 16, hold: 0.3, lead: 0.55, vol: 0.51, eco: 0.2,
    make: (k) => { wood(k, 0, { f: 160 }); wood(k, 0.13, { f: 200 }); marimba(k, hz('D4'), 0.27, { dur: 0.55 }); marimba(k, hz('A4'), 0.27, { dur: 0.6, vol: 0.8 }); } },
  end: { label: 'Fim de partida', group: 'board', pri: 17, hold: 0.4, lead: 0.6, vol: 0.43, eco: 0.25,
    make: (k) => { marimba(k, hz('A4'), 0, { dur: 0.4 }); marimba(k, hz('F#4'), 0.14, { dur: 0.4 }); roll(k, marimba, ['D4', 'A3'], 0.29, 0, { dur: 0.6, vol: 0.8 }); wood(k, 0.29, { f: 140, vol: 0.8 }); } },

  // ---- lição e prêmio ----
  right: { label: 'Certo', group: 'prize', pri: 30, hold: 0.2, vol: 0.48, eco: 0.2,
    make: (k, { step = 0 } = {}) => {
      const up = climb(step);
      marimba(k, hz('A4') * up, 0, { dur: 0.25, vol: 0.8 });
      marimba(k, hz('C#5') * up, 0.075, { dur: 0.42, vol: 0.75 });
      marimba(k, hz('E5') * up, 0.085, { dur: 0.46 });
      bell(k, hz('E6') * up, 0.09, { dur: 0.3, vol: 0.25 });
    } },
  wrong: { label: 'Errou', group: 'prize', pri: 31, hold: 0.2, vol: 0.56, eco: 0.12,
    make: (k) => { marimba(k, hz('G4'), 0, { dur: 0.3, vol: 0.8 }); marimba(k, hz('E4'), 0.13, { dur: 0.42 }); } },
  combo: { label: 'Cinco certos seguidos', group: 'prize', pri: 32, hold: 0.35, vol: 0.44, eco: 0.25,
    make: (k) => {
      roll(k, marimba, ['D5', 'E5', 'F#5', 'A5', 'B5'], 0, 0.06, { dur: 0.3, vol: 0.8 });
      roll(k, bell, ['D6', 'F#6'], 0.31, 0.01, { dur: 0.55, vol: 0.9 });
      marimba(k, hz('D5'), 0.31, { dur: 0.5 });
    } },
  streak: { label: 'Dias seguidos', group: 'prize', pri: 40, hold: 0.5, vol: 0.47, eco: 0.25,
    make: (k) => {
      whoosh(k, 0, { dur: 0.34 });
      marimba(k, hz('D4'), 0.2, { dur: 0.5 });
      roll(k, marimba, ['A4', 'D5', 'F#5'], 0.3, 0.09, { dur: 0.6, vol: 0.85 });
      pad(k, hz('D4'), 0.3, { dur: 0.75 });
    } },
  solved: { label: 'Resolvido', group: 'prize', pri: 41, hold: 0.45, vol: 0.47, eco: 0.25,
    make: (k) => {
      marimba(k, hz('F#5'), 0, { dur: 0.3, vol: 0.8 });
      marimba(k, hz('D5'), 0.09, { dur: 0.3, vol: 0.8 });
      marimba(k, hz('A5'), 0.18, { dur: 0.35, vol: 0.9 });
      roll(k, marimba, ['D5', 'F#5', 'D6'], 0.32, 0.008, { dur: 0.65, vol: 0.75 });
      bell(k, hz('D6'), 0.33, { dur: 0.6, vol: 0.5 });
    } },
  lesson: { label: 'Lição completa', group: 'prize', pri: 42, hold: 0.95, vol: 0.32, eco: 0.3,
    make: (k) => {
      // Pulinho, resposta e acorde aberto.
      for (const [n, at] of [['D5', 0], ['D5', 0.11], ['F#5', 0.22], ['B5', 0.39], ['A5', 0.5]]) marimba(k, hz(n), at, { dur: 0.32, vol: 0.85 });
      for (const [n, at] of [['D4', 0], ['G4', 0.39]]) pad(k, hz(n), at, { dur: 0.4 });
      roll(k, marimba, ['D4', 'A4', 'F#5', 'D6'], 0.68, 0.012, { dur: 0.95, vol: 0.7 });
      roll(k, pad, ['D4', 'F#4', 'A4'], 0.68, 0, { dur: 0.95, vol: 0.9 });
      roll(k, bell, ['A6', 'F#6', 'D6'], 0.74, 0.07, { dur: 0.6, vol: 0.4 });
    } },
  badge: { label: 'Conquista', group: 'prize', pri: 43, hold: 0.75, vol: 0.6, eco: 0.35,
    make: (k) => {
      marimba(k, hz('G4'), 0, { dur: 0.45 });
      roll(k, bell, ['B4', 'D5', 'G5', 'A5'], 0.05, 0.07, { dur: 0.7, vol: 0.9 });
      roll(k, pad, ['D4', 'A4', 'F#5'], 0.38, 0, { dur: 0.85 });
      roll(k, bell, ['D6', 'F#6', 'A6'], 0.4, 0.06, { dur: 0.75, vol: 0.6 });
    } },
  level: { label: 'Nível novo', group: 'prize', pri: 44, hold: 0.95, vol: 0.29, eco: 0.3,
    make: (k) => {
      whoosh(k, 0, { from: 400, to: 3200, dur: 0.42, vol: 0.7 });
      roll(k, marimba, ['D4', 'F#4', 'A4', 'D5', 'E5', 'A5'], 0, 0.07, { dur: 0.35, vol: 0.85 });
      roll(k, marimba, ['D4', 'D5', 'A5', 'D6'], 0.46, 0.01, { dur: 1, vol: 0.75 });
      roll(k, pad, ['D4', 'A4', 'F#5'], 0.46, 0, { dur: 1.05 });
      roll(k, bell, ['F#6', 'A6'], 0.58, 0.12, { dur: 0.6, vol: 0.45 });
    } },
  // Só para partida ganha. Corneta chama, coro abre, confete estoura.
  win: { label: 'Vitória', group: 'prize', pri: 45, hold: 1.9, vol: 0.37, eco: 0.4,
    make: (k) => {
      for (const [n, low, at, dur] of [['A4', 'D4', 0, 0.12], ['A4', 'D4', 0.14, 0.12], ['D5', 'F#4', 0.28, 0.2], ['B4', 'G4', 0.5, 0.12], ['E5', 'A4', 0.64, 0.24]]) {
        brass(k, hz(n), at, { dur });
        brass(k, hz(low), at, { dur, vol: 0.7 });
      }
      whoosh(k, 0.5, { from: 500, to: 5000, dur: 0.42, vol: 0.8 });
      roll(k, brass, ['D4', 'A4', 'D5', 'F#5'], 0.92, 0, { dur: 1.35, vol: 0.62 });
      roll(k, choir, ['D4', 'A4', 'D5', 'F#5', 'A5'], 0.92, 0, { dur: 1.9, vol: 0.8 });
      cymbal(k, 0.92, { dur: 1.5 });
      marimba(k, hz('D3'), 0.92, { dur: 0.8, vol: 1.2 });
      [0.96, 1.14, 1.27, 1.5].forEach((at, i) => pop(k, at, { vol: 0.9 - i * 0.15 }));
      roll(k, bell, ['D6', 'F#6', 'A6', 'F#6', 'A6', 'D7'], 1.1, 0.13, { dur: 0.5, vol: 0.45 });
    } },
};

// Monta o som no ctx. Volta { out, dur }. Serve ao vivo e no OfflineAudioContext.
export function strike(ctx, dest, t, name, opts = {}) {
  const s = SOUNDS[name];
  const k = begin(ctx, dest, t, { vol: s.vol, eco: s.eco, rnd: opts.rnd });
  s.make(k, opts);
  return { out: k.out, dur: k.end + k.tail };
}
