// Instrumentos do ChessIO: madeira, marimba, sino e sopro. Tudo sintetizado aqui.
// Toque (k): { ctx, out, t, rnd, end }. Tempo "at" conta em segundos a partir de k.t.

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

// Aperta o pico da batida como a madeira faz. Fica mais cheia sem estourar.
const PRESS = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 2.6) / Math.tanh(2.6));

// Peça batendo na madeira: estalo do contato, corpo da tábua, modos da madeira.
// f: tom do corpo. hard: 0 feltro, 1 madeira seca.
export function wood(toque, at, { f = 175, vol = 1, hard = 0.7 } = {}) {
  const press = toque.ctx.createWaveShaper();
  press.curve = PRESS;
  press.connect(toque.bus);
  const k = { ...toque, bus: press };
  const p = f * wobble(k, 0.045);
  const v = vol * wobble(k, 0.09);
  tone(k, { f: p, from: p * 1.45, at, dur: 0.17, vol: 0.62 * v, attack: 0.0015 });
  tone(k, { f: p * 2.42 * wobble(k, 0.02), at, dur: 0.115, vol: 0.4 * v });
  tone(k, { f: p * 4.35 * wobble(k, 0.03), at, dur: 0.07, vol: 0.2 * hard * v });
  tone(k, { f: p * 6.9 * wobble(k, 0.03), at, dur: 0.045, vol: 0.1 * hard * v });
  noise(k, { f: p * 3.4, q: 1.6, at, dur: 0.075, vol: 0.75 * v });
  noise(k, { f: 2600 * wobble(k, 0.12), q: 0.8, at, dur: 0.022, vol: 0.55 * hard * v });
  toque.end = Math.max(toque.end, k.end);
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
