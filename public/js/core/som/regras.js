// Regras puras do som: preferências, prioridade, som de cada lance.
import { SOUNDS } from './receitas.js';

// Salvo antigo só tem prefs.sound. O resto ganha padrão aqui.
export function soundPrefs(prefs = {}) {
  const v = prefs.soundVolume;
  return {
    on: prefs.sound !== false,
    volume: Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.8,
    board: prefs.soundBoard !== false,
    prize: prefs.soundPrize !== false,
  };
}

export const canPlay = (name, prefs) => {
  const p = soundPrefs(prefs);
  return Object.hasOwn(SOUNDS, name) && p.on && p.volume > 0 && p[SOUNDS[name].group];
};

// Ouvido não é reta: metade da barra soa perto de metade.
export const gainOf = (volume) => volume ** 1.5;

// Vários pedidos no mesmo instante: no máximo um de tabuleiro, depois um de prêmio.
export function pickSounds(names) {
  const top = (group) => names.filter((n) => SOUNDS[n].group === group)
    .reduce((a, b) => (a && SOUNDS[a].pri >= SOUNDS[b].pri ? a : b), null);
  return [top('board'), top('prize')].filter(Boolean);
}

// now: som tocando { name, at } ou null. Volta a hora de começar, ou null para calar.
export function startAt(now, name, t) {
  if (!now) return t;
  const old = SOUNDS[now.name];
  const s = SOUNDS[name];
  // Batida da peça termina antes de o prêmio entrar.
  if (old.group === 'board' && s.group === 'prize') return s.pri < old.pri && t < now.at + old.hold ? null : Math.max(t, now.at + old.lead);
  return s.pri < old.pri && t < now.at + old.hold ? null : t;
}

// Som de um lance do chess.js.
export function moveSound(m, check, mine) {
  if (check) return 'check';
  if (m.promotion) return 'promote';
  if (/^O-O/.test(m.san)) return 'castle';
  if (m.captured) return 'capture';
  return mine ? 'move' : 'rival';
}

// Acertos seguidos: conta sozinho. Errou ou parou 3 minutos, volta ao começo.
export function countRight(run, name, ms) {
  const fresh = ms - run.ms > 180000 ? 0 : run.n;
  if (name === 'wrong') return { n: 0, ms };
  return name === 'right' ? { n: fresh + 1, ms } : { n: fresh, ms: run.ms };
}
