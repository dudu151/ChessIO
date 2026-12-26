// Stockfish 19 lite em Worker. Uma busca por vez, em fila.
// Placar sempre do lado de quem joga na posição pedida.

const MATE = 100000;
const WORKER_URL = new URL('../../vendor/stockfish/stockfish-19-lite-single.js', import.meta.url);

// Placar em número só. Mate vale muito.
export const scoreValue = (l) => (l.mate != null ? Math.sign(l.mate || -1) * (MATE - Math.abs(l.mate) * 100) : l.cp);

export function parseInfo(line) {
  const m = /\bdepth (\d+)\b.*?\bmultipv (\d+)\b.*?\bscore (cp|mate) (-?\d+)( lowerbound| upperbound)?.*?\bpv (.+)$/.exec(line);
  if (!m || m[5]) return null;
  const pv = m[6].trim().split(/\s+/);
  const out = { depth: +m[1], rank: +m[2], move: pv[0], pv, cp: null, mate: null };
  out[m[3]] = +m[4];
  return out;
}

// Quanto o bot erra, em centipeões. Elo menor, erro maior.
// Curva medida com scripts/arena.mjs contra o Stockfish limitado a 1400:
// erro 114 empata com 1400, e cada 660 de Elo muda o erro por um fator e.
export const temperature = (elo) => 114 * Math.exp((1400 - Math.max(200, elo)) / 660);

// Escolhe lance por sorteio com peso. Lance bom tem mais chance.
export function pickHuman(lines, t, rnd = Math.random) {
  if (!lines.length) return null;
  const cap = (l) => Math.max(-1500, Math.min(1500, scoreValue(l)));
  const best = Math.max(...lines.map(cap));
  const w = lines.map((l) => Math.exp((cap(l) - best) / t));
  let r = rnd() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lines.length; i += 1) {
    r -= w[i];
    if (r <= 0) return lines[i].move;
  }
  return lines[0].move;
}

export class Engine {
  // makePort: só para teste no node. Volta { post(txt), onLine, stop() }.
  constructor(makePort = null) {
    this.makePort = makePort;
    this.port = null;
    this.queue = Promise.resolve();
    this.waiters = [];
  }

  #open() {
    if (this.ready) return this.ready;
    if (this.makePort) {
      this.port = this.makePort((line) => this.#line(line));
    } else {
      const w = new Worker(WORKER_URL);
      w.onmessage = (e) => String(e.data).split('\n').forEach((l) => this.#line(l));
      w.onerror = () => this.#fail(new Error('Motor de xadrez não abriu'));
      this.port = { post: (t) => w.postMessage(t), stop: () => w.terminate() };
    }
    this.ready = (async () => {
      await this.#ask(['uci'], (l) => l === 'uciok');
      await this.#ask(['isready'], (l) => l === 'readyok');
    })();
    return this.ready;
  }

  #line(line) {
    for (const w of [...this.waiters]) w(line);
  }

  #fail(err) {
    this.broken = err;
    this.rejecters?.forEach((r) => r(err));
  }

  #ask(cmds, done, onLine) {
    return new Promise((resolve, reject) => {
      if (this.broken) return reject(this.broken);
      (this.rejecters ??= new Set()).add(reject);
      const w = (line) => {
        onLine?.(line);
        if (!done(line)) return;
        this.waiters = this.waiters.filter((x) => x !== w);
        this.rejecters.delete(reject);
        resolve(line);
      };
      this.waiters.push(w);
      cmds.forEach((c) => this.port.post(c));
      return undefined;
    });
  }

  #run(job) {
    const p = this.queue.then(() => this.#open()).then(job);
    this.queue = p.catch(() => {});
    return p;
  }

  async #search(fen, { depth, movetime, multipv = 1, options = {} }) {
    const opts = { UCI_LimitStrength: false, MultiPV: multipv, ...options };
    const best = new Map();
    const go = movetime ? `go movetime ${movetime}` : `go depth ${depth || 12}`;
    const cmds = [...Object.entries(opts).map(([k, v]) => `setoption name ${k} value ${v}`), `position fen ${fen}`, go];
    const end = await this.#ask(cmds, (l) => l.startsWith('bestmove'), (l) => {
      const info = l.startsWith('info') && parseInfo(l);
      if (info) best.set(info.rank, info);
    });
    const move = end.split(/\s+/)[1];
    const lines = [...best.values()].sort((a, b) => a.rank - b.rank);
    return { bestmove: move === '(none)' ? null : move, lines };
  }

  // Volta { bestmove, lines: [{ move, cp, mate, pv, depth }] }. move em UCI: e2e4.
  analyse(fen, opts = {}) {
    return this.#run(() => this.#search(fen, opts));
  }

  // Lance do bot no Elo pedido. Até 1400 erra como gente. Acima usa o limite do Stockfish.
  // temp e movetime: só para medir na arena.
  botMove(fen, elo, { temp = temperature(elo), movetime = 350 } = {}) {
    return this.#run(async () => {
      if (elo >= 1400) {
        const strong = elo >= 3000;
        const options = strong ? {} : { UCI_LimitStrength: true, UCI_Elo: Math.round(elo) };
        return (await this.#search(fen, { movetime: strong ? 900 : movetime, options })).bestmove;
      }
      const r = await this.#search(fen, { depth: 6, multipv: 40 });
      return pickHuman(r.lines, temp) || r.bestmove;
    });
  }

  stop() {
    this.port?.post('stop');
  }

  destroy() {
    this.port?.stop();
    this.#fail(new Error('Motor fechado'));
  }
}

// Um motor para o app todo. Abre só quando precisa.
let shared = null;
export function getEngine() {
  if (!shared || shared.broken) shared = new Engine();
  return shared;
}

// O que o rival faria se jogasse agora? Troca a vez no FEN.
// Volta null se quem joga está em xeque: aí a ameaça é o próprio xeque.
export function passTurnFen(chess) {
  if (chess.inCheck()) return null;
  const p = chess.fen().split(' ');
  p[1] = p[1] === 'w' ? 'b' : 'w';
  p[3] = '-';
  return p.join(' ');
}
