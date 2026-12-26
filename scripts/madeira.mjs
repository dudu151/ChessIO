// Monta public/sons/madeira.wav com gravações CC0 (fontes em public/sons/CREDITOS.md). Precisa de ffmpeg.
// uso: node scripts/madeira.mjs <pasta com os pacotes npm abertos> [seco|cheio] [saída.wav]
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { SLOT, KINDS, FILE_RATE } from '../public/js/core/som/madeira.js';
import { wav, loud, RATE } from './sons.mjs';

const KENNEY = 'game-sound-effects/package/public/sounds/';
const VCSL = 'music-samples-1/package/VCSL/Idiophones/Struck Idiophones/Woodblock/';
const FILES = {
  chop: `${KENNEY}rpg-audio/chop.mp3`, chip: `${KENNEY}casino-audio/chip-lay-3.mp3`,
  bloco0: `${VCSL}wood_click_f_rr1.wav`, bloco1: `${VCSL}wood_click_f_rr2.wav`,
  ...Object.fromEntries([0, 1, 2, 3].map((i) => [`tabua${i}`, `${KENNEY}impact-sounds/impactPlank_medium_00${[0, 2, 3, 4][i]}.mp3`])),
};

const biquad = (x, type, f, { q = 0.707, db = 0 } = {}, rate = RATE) => {
  const w = (2 * Math.PI * f) / rate;
  const c = Math.cos(w);
  const s = Math.sin(w) / (2 * q);
  const A = 10 ** (db / 40);
  const [b0, b1, b2, a0, a1, a2] = {
    low: [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + s, -2 * c, 1 - s],
    high: [(1 + c) / 2, -1 - c, (1 + c) / 2, 1 + s, -2 * c, 1 - s],
    peak: [1 + s * A, -2 * c, 1 - s * A, 1 + s / A, -2 * c, 1 - s / A],
  }[type];
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  return x.map((v) => { const y = (b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = v; y2 = y1; y1 = y; return y; });
};

// Lê, corta no ataque e deixa pico 1.
function load(path) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', path, '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
  const x = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
  const top = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  const on = Math.max(0, x.findIndex((v) => Math.abs(v) > top * 0.12) - 24);
  return Float64Array.from(x.subarray(on, on + RATE / 2), (v) => v / top);
}

// Outra velocidade: muda altura e tamanho juntos, como peça maior ou menor.
const speed = (x, r) => Float64Array.from({ length: Math.floor((x.length - 3) / r) }, (_, i) => {
  const p = i * r;
  const n = Math.floor(p);
  const t = p - n;
  const [a, b, c, d] = [x[n - 1] ?? 0, x[n], x[n + 1], x[n + 2]];
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
});
const decay = (x, ms60) => x.map((v, i) => v * 10 ** ((-3 * i) / ((RATE * ms60) / 1000)));

// Sala bem curta: poucos ecos entre 4 e 38 ms, sempre os mesmos.
function room(x, wet) {
  const y = Float64Array.from(x);
  const soft = biquad(x, 'low', 2600);
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let e = 0; e < 26; e += 1) {
    const d = Math.floor(RATE * (0.004 + 0.034 * (e + rnd()) / 26));
    const g = wet * (rnd() < 0.5 ? -1 : 1) * Math.exp(-e / 9);
    for (let i = d; i < y.length; i += 1) y[i] += g * soft[i - d];
  }
  return y;
}

// Mistura camadas, doma o agudo, fecha em silêncio e acerta a força.
function build(src, layers, { bright = 5200, wet = 0.1, ms = 150, level = -17 }) {
  const n = Math.round(SLOT * RATE);
  let y = new Float64Array(n);
  for (const { from, rate = 1, vol = 1, high = 0, low = 0, cut = null, tail = 110 } of layers) {
    let x = speed(src[from], rate);
    if (cut) for (const [f, db, q] of cut) x = biquad(x, 'peak', f * rate, { db, q });
    if (high) x = biquad(x, 'high', high);
    if (low) x = biquad(x, 'low', low);
    x = decay(x, tail);
    const top = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    for (let i = 0; i < n; i += 1) y[i] += ((x[i] ?? 0) * vol) / top;
  }
  y = room(y, wet);
  y = biquad(biquad(biquad(y, 'low', bright), 'low', bright * 1.25), 'high', 95);
  const end = Math.round((ms / 1000) * RATE);
  y = y.map((v, i) => v * Math.min(1, i / 20) * (i > end ? Math.max(0, 1 - (i - end) / (n - end - 240)) ** 2 : 1));
  // Aperta o pico de leve, como o ar e a madeira fazem.
  const top = y.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  y = y.map((v) => Math.tanh((v / top) * 1.7));
  const gain = 10 ** ((level - loud(y)) / 20);
  return y.map((v) => v * gain);
}

// Bloco de madeira canta numa nota só; o corte tira o canto e deixa a batida.
const DRY = [[1354, -15, 6]];
export const RECIPES = {
  // Mais seca: quase só o toque da peça.
  seco: { tabua: 0.45, chop: 1, bloco: 0.4, chip: 0.4, tail: 95, wet: 0.05, ms: 90 },
  // Mais cheia: a tábua responde.
  cheio: { tabua: 0.85, chop: 0.8, bloco: 0.35, chip: 0.6, tail: 165, wet: 0.15, ms: 140 },
};

export function takes(src, r) {
  const piece = (i, big, bright) => build(src, [
    { from: `tabua${i}`, rate: [1.5, 1.62, 1.44, 1.55][i] * big, vol: r.tabua * [1, 1, 0.75, 1.7][i], high: 130, low: 1800, tail: r.tail * 1.3 },
    { from: 'chop', rate: [0.8, 0.86, 0.77, 0.82][i] * big, vol: r.chop * [1, 1, 1.15, 0.8][i], high: 350, tail: r.tail },
    { from: `bloco${i % 2}`, rate: [0.66, 0.71, 0.62, 0.74][i] * big, vol: r.bloco * [1, 0.8, 1.1, 0.7][i], cut: DRY, tail: r.tail * 0.7 },
    { from: 'chip', rate: [1.05, 0.94, 1.12, 1][i] * big, vol: r.chip * [1, 1.15, 0.9, 1.05][i], high: 160, tail: r.tail },
  ], { bright, wet: r.wet, ms: r.ms, level: -17 + [0, -0.6, 0.3, -0.3][i] });
  // Peça batendo em peça: pouca tábua, mais clara e curta.
  const knock = (i) => build(src, [
    { from: 'chop', rate: [1.12, 1.24, 1.18][i], vol: 1, high: 600, tail: 60 },
    { from: `bloco${i % 2}`, rate: [0.98, 1.1, 1.04][i], vol: 0.55, cut: DRY, tail: 45 },
    { from: 'chip', rate: 1.5, vol: 0.5, high: 300, tail: 60 },
  ], { bright: 5600, wet: r.wet * 0.7, ms: 70, level: -17 });
  const make = { move: (i) => piece(i, 1, 5200), rival: (i) => piece(i, 0.76, 3800), bate: knock };
  return Object.entries(KINDS).flatMap(([kind, n]) => Array.from({ length: n }, (_, i) => make[kind](i)));
}

export const sources = (dir) => Object.fromEntries(Object.entries(FILES).map(([k, f]) => [k, load(`${dir}/${f}`)]));

// 48 para 24 kHz: filtra antes para não dobrar o agudo.
export function pack(list) {
  const all = list.flatMap((x) => {
    let y = x;
    for (const q of [0.51, 0.6, 0.9, 2.56]) y = biquad(y, 'low', 9500, { q });
    return Array.from(y.filter((_, i) => i % (RATE / FILE_RATE) === 0));
  });
  return wav(all, FILE_RATE);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [dir, recipe = 'cheio', out = new URL('../public/sons/madeira.wav', import.meta.url).pathname] = process.argv.slice(2);
  const file = pack(takes(sources(dir), RECIPES[recipe]));
  writeFileSync(out, file);
  console.log(`${out}: ${(file.length / 1024).toFixed(0)} KB`);
}
