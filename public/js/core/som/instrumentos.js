// Instrumentos do ChessIO: madeira gravada, tecla, sino e sopro. O resto é sintetizado aqui.
// 'win' usa marimba, bell, whoosh, brass, choir, cymbal e pop: não mexa neles, o dono aprovou.
// Toque (k): { ctx, out, t, rnd, end }. Tempo "at" conta em segundos a partir de k.t.

import { woodTake } from './madeira.js';

const ZERO = 0.0001;
const cache = new WeakMap(); // ctx -> { ruido, sala }

function buffers(ctx) {
  if (cache.has(ctx)) return cache.get(ctx);
  const rate = ctx.sampleRate;
  const ruido = ctx.createBuffer(1, rate, rate);
  const d = ruido.getChannelData(0);
  for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
  // Eco curto de sala pequena.
  const n = Math.floor(rate * 0.32);
  const sala = ctx.createBuffer(2, n, rate);
  for (let c = 0; c < 2; c += 1) {
    const s = sala.getChannelData(c);
    let low = 0;
    for (let i = 0; i < n; i += 1) {
      low += 0.35 * ((Math.random() * 2 - 1) - low);
      s[i] = low * (1 - i / n) ** 3;
    }
  }
  const got = { ruido, sala };
  cache.set(ctx, got);
  return got;
}

// Começa um toque. "eco" vai de 0 a 1.
export function begin(ctx, dest, t, { vol = 1, eco = 0, rnd = Math.random } = {}) {
  const out = ctx.createGain();
  out.gain.value = vol;
  out.connect(dest);
  const k = { ctx, out, t, rnd, end: 0, tail: 0, bus: out };
  if (eco) {
    k.bus = ctx.createGain();
    const room = ctx.createConvolver();
    const wet = ctx.createGain();
    room.buffer = buffers(ctx).sala;
    wet.gain.value = eco;
    k.bus.connect(out);
    k.bus.connect(room).connect(wet).connect(out);
    k.tail = 0.32;
  }
  return k;
}

// Sobe rápido, cai redondo, termina em zero de verdade.
function envelope(k, at, dur, vol, attack) {
  const g = k.ctx.createGain();
  const t = k.t + at;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(vol * ZERO, t + dur);
  g.gain.linearRampToValueAtTime(0, t + dur + 0.005);
  g.connect(k.bus);
  k.end = Math.max(k.end, at + dur + 0.01);
  return g;
}

function tone(k, { f, at = 0, dur, vol, attack = 0.002, from = null, type = 'sine' }) {
  const osc = k.ctx.createOscillator();
  const t = k.t + at;
  osc.type = type;
  osc.frequency.setValueAtTime(from ?? f, t);
  if (from) osc.frequency.exponentialRampToValueAtTime(f, t + Math.min(0.03, dur / 3));
  osc.connect(envelope(k, at, dur, vol, attack));
  osc.start(t);
  osc.stop(t + dur + 0.01);
}

function noise(k, { f, to = null, q = 1, at = 0, dur, vol, attack = 0.001, type = 'bandpass' }) {
  const src = k.ctx.createBufferSource();
  const filter = k.ctx.createBiquadFilter();
  const t = k.t + at;
  src.buffer = buffers(k.ctx).ruido;
  src.loop = true;
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(f, t);
  if (to) filter.frequency.exponentialRampToValueAtTime(to, t + dur);
  src.connect(filter).connect(envelope(k, at, dur, vol, attack));
  src.start(t, k.rnd() * 0.9);
  src.stop(t + dur + 0.01);
}

const wobble = (k, by) => 1 + (k.rnd() * 2 - 1) * by;

// Peça na madeira. kind: move, rival ou bate (peça em peça). rate: maior é peça menor. low: abafa acima daqui, em Hz.
// Usa a gravação; enquanto ela não chega, usa a síntese.
export function wood(k, at, { kind = 'move', rate = 1, vol = 1, low = 0 } = {}) {
  const speed = rate * wobble(k, 0.018);
  const v = vol * wobble(k, 0.07);
  const take = woodTake(kind, k.rnd());
  let bus = k.bus;
  if (low) {
    bus = k.ctx.createBiquadFilter();
    bus.type = 'lowpass';
    bus.frequency.value = low;
    bus.connect(k.bus);
  }
  if (!take) { knock({ ...k, bus }, at, kind, speed, v); k.end = Math.max(k.end, at + 0.18); return; }
  const src = k.ctx.createBufferSource();
  const g = k.ctx.createGain();
  src.buffer = take;
  src.playbackRate.value = speed;
  g.gain.value = v;
  src.connect(g).connect(bus);
  src.start(k.t + at);
  k.end = Math.max(k.end, at + take.duration / speed);
}

// Reserva sintetizada: ruído do contato, corpo da tábua e modos da madeira fora de harmonia. [Hz, força, segundos]
const MODES = {
  move: [[218, 0.17, 0.12], [347, 0.17, 0.11], [803, 0.22, 0.085], [1290, 0.18, 0.07], [1830, 0.12, 0.055], [2610, 0.05, 0.04]],
  rival: [[166, 0.17, 0.13], [262, 0.2, 0.12], [610, 0.24, 0.095], [985, 0.16, 0.075], [1400, 0.09, 0.06], [1960, 0.04, 0.045]],
  bate: [[640, 0.12, 0.06], [1130, 0.24, 0.055], [1470, 0.18, 0.05], [2430, 0.18, 0.045], [3510, 0.06, 0.03]],
};
// Aperta o pico: a batida fica cheia sem estourar.
const PRESS = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 2.4) / Math.tanh(2.4));
function knock(toque, at, kind, speed, v) {
  const press = toque.ctx.createWaveShaper();
  const g = toque.ctx.createGain();
  press.curve = PRESS;
  g.gain.value = 0.74 * v;
  press.connect(g).connect(toque.bus);
  const k = { ...toque, bus: press };
  for (const [f, a, dur] of MODES[kind]) tone(k, { f: f * speed * wobble(k, 0.03), at, dur, vol: a * 1.25, attack: 0.0008 });
  const mid = { move: 900, rival: 650, bate: 1900 }[kind] * speed;
  noise(k, { f: mid, q: 0.8, at, dur: 0.06, vol: 1.2 });
  noise(k, { f: mid * 2.4, q: 1, at, dur: 0.01, vol: 0.25 });
}

// Tecla de madeira macia, entre marimba e kalimba. Base de todos os prêmios.
export function tecla(k, f, at, { vol = 1, dur = 0.5 } = {}) {
  tone(k, { f, at, dur, vol: 0.46 * vol, attack: 0.005 });
  tone(k, { f: f * 1.002, at, dur: dur * 0.7, vol: 0.12 * vol, attack: 0.005, type: 'triangle' });
  // Nota grave ganha mais oitava: alto-falante de celular quase não toca abaixo de 400 Hz.
  tone(k, { f: f * 2.001, at, dur: dur * (f < 400 ? 0.7 : 0.45), vol: (f < 400 ? 0.32 : 0.1) * vol, attack: 0.004 });
  if (f * 3.93 < 5200) tone(k, { f: f * 3.93, at, dur: Math.min(0.11, dur * 0.35), vol: 0.06 * vol, attack: 0.003 });
  noise(k, { f: Math.min(1100, f * 1.5), q: 1, at, dur: 0.018, vol: 0.1 * vol, attack: 0.002 });
}

// Sino macio: entra devagar e não chia.
export function sininho(k, f, at, { vol = 1, dur = 0.7 } = {}) {
  tone(k, { f, at, dur, vol: 0.26 * vol, attack: 0.008 });
  if (f * 2.76 < 5200) tone(k, { f: f * 2.76, at, dur: dur * 0.25, vol: 0.03 * vol, attack: 0.006 });
}

// Marimba: nota redonda com batida de baqueta macia.
export function marimba(k, f, at, { vol = 1, dur = 0.5 } = {}) {
  tone(k, { f, at, dur, vol: 0.5 * vol, attack: 0.004 });
  tone(k, { f: f * 1.003, at, dur: dur * 0.8, vol: 0.16 * vol, attack: 0.004, type: 'triangle' });
  tone(k, { f: f * 3.98, at, dur: Math.min(0.13, dur * 0.4), vol: 0.09 * vol });
  noise(k, { f: Math.min(1800, f * 2), q: 1.1, at, dur: 0.02, vol: 0.12 * vol });
}

// Sino pequeno: brilho que fica.
export function bell(k, f, at, { vol = 1, dur = 0.8 } = {}) {
  tone(k, { f, at, dur, vol: 0.34 * vol, attack: 0.003 });
  tone(k, { f: f * 2.004, at, dur: dur * 0.6, vol: 0.12 * vol, attack: 0.003 });
  tone(k, { f: f * 3.01, at, dur: dur * 0.3, vol: 0.05 * vol, attack: 0.002 });
}

// Corda macia que segura o acorde das fanfarras.
export function pad(k, f, at, { vol = 1, dur = 0.8 } = {}) {
  for (const d of [0.997, 1.003]) tone(k, { f: f * d, at, dur, vol: 0.13 * vol, attack: 0.03, type: 'triangle' });
}

export function whoosh(k, at, { from = 300, to = 2400, dur = 0.3, vol = 1 } = {}) {
  noise(k, { f: from, to, q: 1.3, at, dur, vol: 0.3 * vol, attack: dur * 0.55 });
}

// Nota que segura: sobe, fica e cai. Vários osciladores num filtro só.
function hold(k, f, at, { dur, vol, attack, release, waves, filters, vib = 0 }) {
  const t = k.t + at;
  const g = k.ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.linearRampToValueAtTime(vol * 0.75, t + Math.max(attack, dur - release));
  g.gain.linearRampToValueAtTime(0, t + dur);
  g.connect(k.bus);
  const ins = filters.map(({ type, f: hz, to, q = 0.7, v = 1 }) => {
    const b = k.ctx.createBiquadFilter();
    const a = k.ctx.createGain();
    b.type = type;
    b.Q.value = q;
    b.frequency.setValueAtTime(hz, t);
    if (to) b.frequency.linearRampToValueAtTime(to, t + attack * 2);
    a.gain.value = v;
    b.connect(a).connect(g);
    return b;
  });
  for (const cents of waves) {
    const osc = k.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = f;
    osc.detune.value = cents;
    if (vib) {
      const lfo = k.ctx.createOscillator();
      const deep = k.ctx.createGain();
      lfo.frequency.value = 5.2 + k.rnd() * 0.6;
      deep.gain.value = vib;
      lfo.connect(deep).connect(osc.detune);
      lfo.start(t);
      lfo.stop(t + dur + 0.01);
    }
    for (const b of ins) osc.connect(b);
    osc.start(t);
    osc.stop(t + dur + 0.01);
  }
  k.end = Math.max(k.end, at + dur + 0.01);
}

// Corneta: abre o brilho no ataque.
export function brass(k, f, at, { vol = 1, dur = 0.3 } = {}) {
  hold(k, f, at, { dur, vol: 0.2 * vol, attack: 0.025, release: Math.min(0.3, dur * 0.4), waves: [-6, 5], filters: [{ type: 'lowpass', f: f * 1.5, to: Math.min(6000, f * 6) }], vib: dur > 0.6 ? 9 : 0 });
}

// Coro cantando "aaah": três faixas de voz.
export function choir(k, f, at, { vol = 1, dur = 1 } = {}) {
  hold(k, f, at, { dur, vol: 0.3 * vol, attack: 0.12, release: dur * 0.5, waves: [-13, 0, 12], vib: 16,
    filters: [{ type: 'bandpass', f: 780, q: 5 }, { type: 'bandpass', f: 1200, q: 7, v: 0.7 }, { type: 'bandpass', f: 2800, q: 8, v: 0.3 }] });
}

// Prato que abre e some.
export function cymbal(k, at, { vol = 1, dur = 1.2 } = {}) {
  noise(k, { f: 5200, q: 0.5, at, dur, vol: 0.4 * vol, attack: 0.004, type: 'highpass' });
}

// Estouro de confete.
export function pop(k, at, { vol = 1 } = {}) {
  tone(k, { f: 190, from: 620, at, dur: 0.09, vol: 0.4 * vol });
  noise(k, { f: 1900, q: 0.8, at, dur: 0.06, vol: 0.5 * vol });
}
