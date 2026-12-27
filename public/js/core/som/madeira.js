// Batidas de madeira gravadas. Fonte e licença em sons/CREDITOS.md. Feito por scripts/madeira.mjs.
// Um arquivo só, em pedaços iguais: move 4, rival 4, bate 3 (peça em peça).
export const FILE_RATE = 24000;
export const SLOT = 0.2; // segundos de cada pedaço
export const KINDS = { move: 4, rival: 4, bate: 3 };
const URL_WAV = new URL('../../../sons/madeira.wav', import.meta.url);

let takes = null; // { move: [AudioBuffer], ... }
let loading = null;
let tries = 0;
const last = {};

export function cut(ctx, all) {
  const n = Math.round(SLOT * all.sampleRate);
  const got = {};
  let at = 0;
  for (const [kind, count] of Object.entries(KINDS)) {
    got[kind] = Array.from({ length: count }, () => {
      const b = ctx.createBuffer(1, n, all.sampleRate);
      b.copyToChannel(all.getChannelData(0).subarray(at, at + n), 0);
      at += n;
      return b;
    });
  }
  return got;
}

// Baixa e abre fora da página. Falhou: a síntese toca no lugar.
export function loadWood(ctx) {
  if (!loading && tries < 3) {
    tries += 1;
    loading = fetch(URL_WAV)
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then((b) => ctx.decodeAudioData(b))
      .then((all) => { takes = cut(ctx, all); })
      .catch(() => { loading = null; });
  }
  return loading ?? Promise.resolve();
}

// Sorteia uma batida sem repetir a última do mesmo tipo.
export function pick(n, before, r) {
  if (before === undefined) return Math.floor(r * n) % n;
  return (before + 1 + (Math.floor(r * (n - 1)) % (n - 1))) % n;
}

export function woodTake(kind, r) {
  if (!takes) return null;
  last[kind] = pick(KINDS[kind], last[kind], r);
  return takes[kind][last[kind]];
}
