// Cópia congelada do 'win' que o dono aprovou. Não edite: sons.mjs compara amostra por amostra.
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
function begin(ctx, dest, t, { vol = 1, eco = 0, rnd = Math.random } = {}) {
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

// Marimba: nota redonda com batida de baqueta macia.
function marimba(k, f, at, { vol = 1, dur = 0.5 } = {}) {
  tone(k, { f, at, dur, vol: 0.5 * vol, attack: 0.004 });
  tone(k, { f: f * 1.003, at, dur: dur * 0.8, vol: 0.16 * vol, attack: 0.004, type: 'triangle' });
  tone(k, { f: f * 3.98, at, dur: Math.min(0.13, dur * 0.4), vol: 0.09 * vol });
  noise(k, { f: Math.min(1800, f * 2), q: 1.1, at, dur: 0.02, vol: 0.12 * vol });
}

// Sino pequeno: brilho que fica.
function bell(k, f, at, { vol = 1, dur = 0.8 } = {}) {
  tone(k, { f, at, dur, vol: 0.34 * vol, attack: 0.003 });
  tone(k, { f: f * 2.004, at, dur: dur * 0.6, vol: 0.12 * vol, attack: 0.003 });
  tone(k, { f: f * 3.01, at, dur: dur * 0.3, vol: 0.05 * vol, attack: 0.002 });
}

// Corda macia que segura o acorde das fanfarras.
function pad(k, f, at, { vol = 1, dur = 0.8 } = {}) {
  for (const d of [0.997, 1.003]) tone(k, { f: f * d, at, dur, vol: 0.13 * vol, attack: 0.03, type: 'triangle' });
}

function whoosh(k, at, { from = 300, to = 2400, dur = 0.3, vol = 1 } = {}) {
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
function brass(k, f, at, { vol = 1, dur = 0.3 } = {}) {
  hold(k, f, at, { dur, vol: 0.2 * vol, attack: 0.025, release: Math.min(0.3, dur * 0.4), waves: [-6, 5], filters: [{ type: 'lowpass', f: f * 1.5, to: Math.min(6000, f * 6) }], vib: dur > 0.6 ? 9 : 0 });
}

// Coro cantando "aaah": três faixas de voz.
function choir(k, f, at, { vol = 1, dur = 1 } = {}) {
  hold(k, f, at, { dur, vol: 0.3 * vol, attack: 0.12, release: dur * 0.5, waves: [-13, 0, 12], vib: 16,
    filters: [{ type: 'bandpass', f: 780, q: 5 }, { type: 'bandpass', f: 1200, q: 7, v: 0.7 }, { type: 'bandpass', f: 2800, q: 8, v: 0.3 }] });
}

// Prato que abre e some.
function cymbal(k, at, { vol = 1, dur = 1.2 } = {}) {
  noise(k, { f: 5200, q: 0.5, at, dur, vol: 0.4 * vol, attack: 0.004, type: 'highpass' });
}

// Estouro de confete.
function pop(k, at, { vol = 1 } = {}) {
  tone(k, { f: 190, from: 620, at, dur: 0.09, vol: 0.4 * vol });
  noise(k, { f: 1900, q: 0.8, at, dur: 0.06, vol: 0.5 * vol });
}

const NOTE = { C: -9, D: -7, E: -5, 'F#': -3, G: -2, A: 0, B: 2, 'C#': -8 };
// hz('A4') = 440
const hz = (n) => 440 * 2 ** ((NOTE[n.slice(0, -1)] + (Number(n.at(-1)) - 4) * 12) / 12);
const roll = (k, play, notes, at, step, opts) => notes.forEach((n, i) => play(k, hz(n), at + i * step, opts));

const SOUNDS = {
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
