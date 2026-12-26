// Som feito na hora com WebAudio. Sem arquivo.
import { store } from './store.js';

let ctx = null;

// [freq, início, duração, forma, volume]
const SOUNDS = {
  move: [[210, 0, 0.07, 'triangle', 0.35]],
  capture: [[150, 0, 0.09, 'square', 0.16], [90, 0.03, 0.12, 'triangle', 0.35]],
  check: [[520, 0, 0.09, 'triangle', 0.25], [660, 0.08, 0.12, 'triangle', 0.25]],
  right: [[660, 0, 0.1, 'sine', 0.3], [880, 0.09, 0.18, 'sine', 0.3]],
  wrong: [[220, 0, 0.14, 'sawtooth', 0.1], [165, 0.12, 0.22, 'sawtooth', 0.1]],
  win: [[523, 0, 0.12, 'sine', 0.3], [659, 0.11, 0.12, 'sine', 0.3], [784, 0.22, 0.12, 'sine', 0.3], [1047, 0.33, 0.3, 'sine', 0.3]],
};

export function play(name) {
  if (!store.get().prefs.sound || !SOUNDS[name] || !globalThis.AudioContext) return;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  for (const [freq, at, dur, type, vol] of SOUNDS[name]) {
    const t = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  }
}
