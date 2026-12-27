// Mede cada som e grava WAV. uso: node scripts/sons.mjs   (saída em tests/e2e/out/sons/)
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.mjs';

export const RATE = 48000;
const OUT = fileURLToPath(new URL('../tests/e2e/out/sons/', import.meta.url));
const db = (x) => 20 * Math.log10(Math.max(x, 1e-9));

export function wav(x, rate = RATE) {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  x.forEach((v, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2));
  return b;
}

const biquad = (x, [b0, b1, b2, a1, a2]) => {
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  return x.map((v) => { const y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; return y; });
};
// Filtro K (ITU-R BS.1770, 48 kHz): pesa como o ouvido.
const ear = (x) => biquad(biquad(x, [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585]), [1, -2, 1, -1.99004745483398, 0.99007225036621]);

// Força: janela de 125 ms mais alta, em dB. x já no peso do ouvido.
export function loud(x) {
  const n = RATE / 8;
  const y = ear(Array.from(x));
  let [sum, top] = [0, 0];
  y.forEach((v, i) => { sum += v * v - (i >= n ? y[i - n] ** 2 : 0); top = Math.max(top, sum); });
  return 10 * Math.log10(top / n + 1e-12);
}

// Potência por faixa de frequência no som todo.
function spectrum(x) {
  const n = 2 ** Math.ceil(Math.log2(x.length));
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  re.set(x);
  for (let i = 1, j = 0; i < n; i += 1) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) [re[i], re[j]] = [re[j], re[i]]; }
  for (let len = 2; len <= n; len *= 2) {
    for (let k = 0; k < len / 2; k += 1) {
      const c = Math.cos((2 * Math.PI * k) / len);
      const s = -Math.sin((2 * Math.PI * k) / len);
      for (let i = k; i < n; i += len) {
        const j = i + len / 2;
        const a = re[j] * c - im[j] * s;
        const b = re[j] * s + im[j] * c;
        re[j] = re[i] - a; im[j] = im[i] - b; re[i] += a; im[i] += b;
      }
    }
  }
  return { hz: RATE / n, p: Float64Array.from({ length: n / 2 }, (_, i) => re[i] ** 2 + im[i] ** 2) };
}

// Timbre: centro (Hz), parte da força entre 400 Hz e 3 kHz e acima de 6 kHz, subida e queda de 20 dB (ms).
export function tone(x) {
  const { hz, p } = spectrum(x);
  let [all, sum, mid, high] = [1e-30, 0, 0, 0];
  p.forEach((v, i) => { const f = i * hz; all += v; sum += v * f; if (f >= 400 && f <= 3000) mid += v; if (f > 6000) high += v; });
  const w = RATE / 200;
  let e = 0;
  const env = Array.from(x, (v, i) => { e += v * v - (i >= w ? x[i - w] ** 2 : 0); return Math.max(0, e); });
  const top = env.reduce((m, v) => Math.max(m, v), 0);
  const at = env.indexOf(top);
  const last = env.findLastIndex((v) => v > top / 100);
  return { center: Math.round(sum / all), mid: mid / all, high: high / all, rise: Math.round((at - env.findIndex((v) => v > top / 100)) / 48), fall: Math.round((last - at) / 48) };
}

export function measure(x) {
  let peak = 0;
  let last = 0;
  x.forEach((v, i) => { const a = Math.abs(v); peak = Math.max(peak, a); if (a > 0.001) last = i; });
  const tail = x.slice(-RATE / 20).reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  return { ms: Math.round((last / RATE) * 1000), peak, loud: loud(x), first: Math.abs(x[0]), tail, dc: Math.abs(x.reduce((a, b) => a + b, 0) / x.length) };
}

// Abre o site e toca cada receita num OfflineAudioContext. "takes" vezes, com variação.
// wood: false usa a madeira de reserva, como antes de o arquivo chegar.
export async function render(page, name, opts = {}, takes = 1, { wood = true } = {}) {
  const all = await page.evaluate(async ([n, o, count, rate, real]) => {
    const { strike } = await import('./js/core/som/receitas.js');
    if (real) await (await import('./js/core/som/madeira.js')).loadWood(new OfflineAudioContext(1, 1, rate));
    const got = [];
    for (let i = 0; i < count; i += 1) {
      const off = new OfflineAudioContext(1, rate * 3.6, rate);
      const { dur } = strike(off, off.destination, 0, n, o);
      const x = (await off.startRendering()).getChannelData(0).slice(0, Math.ceil((dur + 0.06) * rate));
      let s = '';
      const bytes = new Uint8Array(x.buffer);
      for (let j = 0; j < bytes.length; j += 8192) s += String.fromCharCode(...bytes.subarray(j, j + 8192));
      got.push(btoa(s));
    }
    return got;
  }, [name, opts, takes, RATE, wood]);
  return all.map((s) => { const b = Buffer.from(s, 'base64'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); });
}

// Grava um WAV por som e a faixa única. Volta as medidas.
export async function renderAll(page) {
  mkdirSync(OUT, { recursive: true });
  const names = await page.evaluate(async () => Object.entries((await import('./js/core/som/receitas.js')).SOUNDS).map(([id, s]) => [id, s.label, s.group]));
  const track = [];
  const rows = [];
  const add = (x) => { const at = track.length / RATE; for (const v of x) track.push(v); for (let i = 0; i < RATE * 0.7; i += 1) track.push(0); return at; };
  for (const [id, label, group] of names) {
    const takes = await render(page, id, {}, 6);
    const m = takes.map(measure);
    const worst = (k) => Math.max(...m.map((v) => v[k]));
    rows.push({ id, label, group, at: add(takes[0]), ms: worst('ms'), peak: worst('peak'), loud: m.reduce((a, v) => a + v.loud, 0) / m.length, tail: worst('tail'), first: worst('first'), dc: worst('dc'), ...tone(takes[0]), takes });
    writeFileSync(`${OUT}${id}.wav`, wav(takes[0]));
  }
  const climbAt = track.length / RATE;
  for (let step = 0; step < 4; step += 1) add((await render(page, 'right', { step }))[0]);
  add((await render(page, 'combo'))[0]);
  writeFileSync(`${OUT}../chessio-sons.wav`, wav(track));
  return { rows, climbAt };
}

export async function withPage(fn) {
  const { chromium } = createRequire(import.meta.url)('playwright');
  const { server, url } = await serve();
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(url);
    return await fn(page, url, browser);
  } finally { await browser.close(); server.close(); }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { rows, climbAt } = await withPage(renderAll);
  for (const r of rows) console.log(`${r.at.toFixed(1).padStart(5)}s  ${r.id.padEnd(8)} ${r.label.padEnd(22)} ${String(r.ms).padStart(5)} ms  pico ${db(r.peak).toFixed(1).padStart(6)} dB  força ${r.loud.toFixed(1).padStart(6)} dB  centro ${String(r.center).padStart(4)} Hz  400-3k ${(r.mid * 100).toFixed(0).padStart(3)}%  >6k ${(r.high * 100).toFixed(2)}%  sobe ${r.rise} ms  cai ${r.fall} ms`);
  console.log(`${climbAt.toFixed(1).padStart(5)}s  sequência de cinco acertos`);
}
