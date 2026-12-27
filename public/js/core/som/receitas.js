// Os sons. Melodias próprias, todas em ré maior como 'win', para combinar entre si.
// group: 'board' ou 'prize'. pri: maior vence. hold: segundos em que som menor não corta.
// lead (só tabuleiro): quando um prêmio pode entrar depois dele. vol: acertado com scripts/sons.mjs.
import { begin, wood, tecla, sininho, marimba, bell, pad, whoosh, brass, choir, cymbal, pop } from './instrumentos.js';

const NOTE = { C: -9, D: -7, E: -5, 'F#': -3, G: -2, A: 0, B: 2, 'C#': -8 };
// hz('A4') = 440
export const hz = (n) => 440 * 2 ** ((NOTE[n.slice(0, -1)] + (Number(n.at(-1)) - 4) * 12) / 12);
const roll = (k, play, notes, at, step, opts) => notes.forEach((n, i) => play(k, hz(n), at + i * step, opts));

// Sequência de acertos: cada certo sobe um degrau em ré maior. O quinto vira combo.
const CLIMB = [['A4', 'D5'], ['B4', 'E5'], ['D5', 'F#5'], ['E5', 'A5'], ['F#5', 'B5']];
export const climb = (n) => CLIMB[Math.max(0, Math.min(CLIMB.length - 1, n))];

export const SOUNDS = {
  // ---- tabuleiro ----
  move: { label: 'Seu lance', group: 'board', pri: 10, hold: 0.04, lead: 0.13, vol: 0.97,
    make: (k) => wood(k, 0) },
  rival: { label: 'Lance do rival', group: 'board', pri: 10, hold: 0.04, lead: 0.13, vol: 0.94,
    make: (k) => wood(k, 0, { kind: 'rival' }) },
  // Peça bate em peça e logo assenta na tábua.
  capture: { label: 'Captura', group: 'board', pri: 11, hold: 0.08, lead: 0.17, vol: 0.78,
    make: (k) => { wood(k, 0, { kind: 'bate', vol: 0.75 }); wood(k, 0.045, { rate: 0.92 }); } },
  castle: { label: 'Roque', group: 'board', pri: 12, hold: 0.14, lead: 0.24, vol: 0.76,
    make: (k) => { wood(k, 0, { rate: 0.93 }); wood(k, 0.115, { rate: 1.08, vol: 0.85 }); } },
  promote: { label: 'Promoção', group: 'board', pri: 13, hold: 0.25, lead: 0.42, vol: 0.75, eco: 0.15,
    make: (k) => { wood(k, 0, { vol: 0.8 }); roll(k, tecla, ['D5', 'F#5', 'A5'], 0.07, 0.065, { vol: 0.75, dur: 0.38 }); } },
  // Batida e quinta aberta: pede atenção, não grita.
  check: { label: 'Xeque', group: 'board', pri: 14, hold: 0.15, lead: 0.3, vol: 0.86, eco: 0.08,
    make: (k) => { wood(k, 0, { rate: 1.05 }); tecla(k, hz('A4'), 0.06, { vol: 0.55, dur: 0.26 }); tecla(k, hz('E5'), 0.13, { vol: 0.6, dur: 0.34 }); } },
  illegal: { label: 'Lance proibido', group: 'board', pri: 9, hold: 0.04, lead: 0.16, vol: 0.62,
    make: (k) => { wood(k, 0, { kind: 'rival', rate: 0.8, low: 900 }); wood(k, 0.09, { kind: 'rival', rate: 0.74, low: 800, vol: 0.75 }); } },
  lowtime: { label: 'Pouco tempo', group: 'board', pri: 15, hold: 0.3, lead: 0.5, vol: 0.83,
    make: (k) => [0, 0.15, 0.3, 0.45].forEach((at, i) => wood(k, at, { kind: 'bate', rate: i % 2 ? 0.66 : 0.8 })) },
  start: { label: 'Começo de partida', group: 'board', pri: 16, hold: 0.3, lead: 0.55, vol: 0.63, eco: 0.15,
    make: (k) => { wood(k, 0, { kind: 'rival' }); wood(k, 0.13); roll(k, tecla, ['D4', 'A4', 'D5'], 0.27, 0.012, { dur: 0.55, vol: 0.6 }); } },
  end: { label: 'Fim de partida', group: 'board', pri: 17, hold: 0.4, lead: 0.6, vol: 0.56, eco: 0.2,
    make: (k) => { tecla(k, hz('A4'), 0, { dur: 0.4 }); tecla(k, hz('F#4'), 0.15, { dur: 0.4 }); roll(k, tecla, ['D4', 'A4'], 0.31, 0, { dur: 0.6, vol: 0.7 }); wood(k, 0.31, { kind: 'rival', vol: 0.5 }); } },

  // ---- lição e prêmio ----
  right: { label: 'Certo', group: 'prize', pri: 30, hold: 0.2, vol: 0.71, eco: 0.14,
    make: (k, { step = 0 } = {}) => {
      const [low, high] = climb(step);
      tecla(k, hz(low), 0, { dur: 0.24, vol: 0.75 });
      tecla(k, hz(high), 0.085, { dur: 0.42 });
      sininho(k, hz(high) * 2, 0.095, { dur: 0.3, vol: 0.22 });
    } },
  // Dois passos para baixo, de baqueta mole. Não é bronca.
  wrong: { label: 'Errou', group: 'prize', pri: 31, hold: 0.2, vol: 0.79, eco: 0.08,
    make: (k) => { tecla(k, hz('E4'), 0, { dur: 0.24, vol: 0.8 }); tecla(k, hz('D4'), 0.12, { dur: 0.34 }); tecla(k, hz('A3'), 0.12, { dur: 0.3, vol: 0.45 }); } },
  combo: { label: 'Cinco certos seguidos', group: 'prize', pri: 32, hold: 0.35, vol: 0.53, eco: 0.2,
    make: (k) => {
      roll(k, tecla, ['D5', 'E5', 'F#5', 'A5'], 0, 0.07, { dur: 0.28, vol: 0.75 });
      roll(k, tecla, ['D5', 'F#5', 'D6'], 0.3, 0.008, { dur: 0.52, vol: 0.7 });
      sininho(k, hz('A5'), 0.31, { dur: 0.5, vol: 0.6 });
    } },
  streak: { label: 'Dias seguidos', group: 'prize', pri: 40, hold: 0.5, vol: 0.59, eco: 0.2,
    make: (k) => {
      tecla(k, hz('D4'), 0, { dur: 0.5 });
      roll(k, tecla, ['A4', 'D5', 'F#5'], 0.12, 0.1, { dur: 0.6, vol: 0.85 });
      sininho(k, hz('A5'), 0.42, { dur: 0.55, vol: 0.8 });
      pad(k, hz('D4'), 0.3, { dur: 0.7, vol: 0.7 });
    } },
  solved: { label: 'Resolvido', group: 'prize', pri: 41, hold: 0.45, vol: 0.46, eco: 0.2,
    make: (k) => {
      tecla(k, hz('F#5'), 0, { dur: 0.3, vol: 0.8 });
      tecla(k, hz('D5'), 0.09, { dur: 0.3, vol: 0.8 });
      tecla(k, hz('A5'), 0.18, { dur: 0.35, vol: 0.9 });
      roll(k, tecla, ['D5', 'F#5', 'D6'], 0.32, 0.008, { dur: 0.65, vol: 0.75 });
      sininho(k, hz('A5'), 0.33, { dur: 0.6, vol: 0.5 });
    } },
  lesson: { label: 'Lição completa', group: 'prize', pri: 42, hold: 0.95, vol: 0.33, eco: 0.25,
    make: (k) => {
      // Pulinho, resposta e acorde aberto.
      for (const [n, at] of [['D5', 0], ['D5', 0.11], ['F#5', 0.22], ['B5', 0.39], ['A5', 0.5]]) tecla(k, hz(n), at, { dur: 0.32, vol: 0.85 });
      for (const [n, at] of [['D4', 0], ['G4', 0.39]]) pad(k, hz(n), at, { dur: 0.4 });
      roll(k, tecla, ['D4', 'A4', 'F#5', 'D6'], 0.68, 0.012, { dur: 0.95, vol: 0.7 });
      roll(k, pad, ['D4', 'F#4', 'A4'], 0.68, 0, { dur: 0.95, vol: 0.9 });
      roll(k, sininho, ['F#6', 'D6'], 0.76, 0.09, { dur: 0.6, vol: 0.45 });
    } },
  badge: { label: 'Conquista', group: 'prize', pri: 43, hold: 0.75, vol: 0.45, eco: 0.25,
    make: (k) => {
      tecla(k, hz('G4'), 0, { dur: 0.45, vol: 0.9 });
      roll(k, tecla, ['B4', 'D5', 'G5'], 0.07, 0.08, { dur: 0.45, vol: 0.75 });
      roll(k, pad, ['D4', 'A4', 'F#5'], 0.38, 0, { dur: 0.85, vol: 0.9 });
      roll(k, tecla, ['D5', 'A5'], 0.38, 0.01, { dur: 0.8, vol: 0.8 });
      roll(k, sininho, ['D6', 'F#6'], 0.46, 0.09, { dur: 0.65, vol: 0.6 });
    } },
  level: { label: 'Nível novo', group: 'prize', pri: 44, hold: 0.95, vol: 0.30, eco: 0.25,
    make: (k) => {
      roll(k, tecla, ['D4', 'F#4', 'A4', 'D5', 'E5', 'A5'], 0, 0.075, { dur: 0.35, vol: 0.85 });
      roll(k, tecla, ['D4', 'D5', 'A5', 'D6'], 0.5, 0.01, { dur: 1, vol: 0.75 });
      roll(k, pad, ['D4', 'A4', 'F#5'], 0.5, 0, { dur: 1.05 });
      roll(k, sininho, ['F#6', 'A5'], 0.62, 0.12, { dur: 0.6, vol: 0.5 });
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
