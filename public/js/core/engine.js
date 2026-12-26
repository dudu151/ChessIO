// Stockfish 19 lite em Worker. Uma busca por vez, em fila.
// Placar sempre do lado de quem joga na posição pedida.
import { Chess } from '../../vendor/chess.js';
import { lanceDoLivro } from '../data/livro.js';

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
// Curva medida com scripts/arena.mjs, já com livro, distração e peça solta.
// A curva pura saía apertada embaixo e larga em cima. O seno acerta isso.
export const temperature = (elo) => {
  const e = Math.max(200, elo);
  const fix = e < 1400 ? 110 * Math.sin((Math.PI * (e - 500)) / 900) : 0;
  return 114 * Math.exp((1400 - e - fix) / 660);
};

// Chance de não ver a ameaça que já está no tabuleiro.
export const blindness = (elo) => Math.max(0, Math.min(0.5, 0.5 * (1400 - elo) / 1100));
// Chance de ver que tem peça solta para comer.
export const sharpness = (elo) => Math.min(0.98, 0.88 + 0.1 * (elo - 200) / 1000);

export const VALUE = { p: 100, n: 300, b: 300, r: 500, q: 900, k: 10000 };

// Quanto rende comer em sq, com as trocas até o fim. Só lance legal.
export function see(chess, sq) {
  const takes = chess.moves({ verbose: true }).filter((m) => m.to === sq && m.captured && (!m.promotion || m.promotion === 'q'));
  if (!takes.length) return 0;
  return Math.max(0, takeValue(chess, takes.reduce((a, m) => (VALUE[m.piece] < VALUE[a.piece] ? m : a))));
}

// O mesmo, mas para uma captura certa. Pode dar negativo.
export function takeValue(chess, m) {
  const c = new Chess(chess.fen(), { skipValidation: true });
  const won = (m.captured ? VALUE[m.captured] : 0) + (m.promotion ? VALUE[m.promotion] - 100 : 0);
  c.move({ from: m.from, to: m.to, promotion: m.promotion });
  return won - see(c, m.to);
}

const center = (sq) => Math.abs('abcdefgh'.indexOf(sq[0]) - 3.5) + Math.abs(sq[1] - 4.5);
const near = (a, b) => Math.max(Math.abs(a.charCodeAt(0) - b.charCodeAt(0)), Math.abs(a[1] - b[1]));

// Gosto de cada estilo. Só puxa o sorteio, não cria lance ruim.
const STYLES = {
  casca: (m) => (/^O/.test(m.san) ? 2.5 : (m.color === 'w' ? m.to[1] > 4 : m.to[1] < 5) ? 0.6 : m.piece === 'p' ? 1.4 : 1),
  calma: (m) => (/^O/.test(m.san) ? 2.5 : m.captured ? 1.8 : 1),
  xeque: (m) => (/[+#]/.test(m.san) ? 2.2 : m.piece === 'q' ? 1.5 : m.captured ? 1.3 : 1),
  bispo: (m) => (m.piece === 'b' ? 1.8 : 1),
  caca: (m, king) => (/[+#]/.test(m.san) ? 1.7 : near(m.to, king) <= 2 ? 1.7 : 1),
};

// Peso de gente: no começo quase ninguém anda com torre, rei ou peão da ponta.
function habit(m, king, ply, style) {
  let w = STYLES[style]?.(m, king) || 1;
  if (ply < 20 && !m.captured && !/^O/.test(m.san)) {
    if (m.piece === 'k') w *= 0.1;
    else if (m.piece === 'r') w *= 0.2;
    else if (m.piece === 'p' && 'ah'.includes(m.from[0])) w *= 0.25;
    else if (m.piece === 'n' && 'ah'.includes(m.to[0])) w *= 0.4;
    else if (center(m.to) < center(m.from)) w *= 1.3;
  }
  return w;
}

// Escolhe lance por sorteio com peso. Lance bom tem mais chance.
export function pickHuman(lines, t, rnd = Math.random) {
  if (!lines.length) return null;
  const cap = (l) => Math.max(-1500, Math.min(1500, scoreValue(l)));
  const best = Math.max(...lines.map(cap));
  const w = lines.map((l) => Math.exp((cap(l) - best) / t) * (l.weight ?? 1));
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
  // style: nome em STYLES. temp, movetime e book: para medir na arena.
  botMove(fen, elo, { temp = temperature(elo), movetime = 350, style = '', book = true } = {}) {
    const known = book && lanceDoLivro(fen, elo);
    if (known) return Promise.resolve(known);
    return this.#run(async () => {
      if (elo >= 1400) {
        const strong = elo >= 3000;
        const options = strong ? {} : { UCI_LimitStrength: true, UCI_Elo: Math.round(elo) };
        return (await this.#search(fen, { movetime: strong ? 900 : movetime, options })).bestmove;
      }
      const r = await this.#search(fen, { depth: 6, multipv: 40 });
      return (await this.#human(fen, elo, r.lines, temp, style)) || r.bestmove;
    });
  }

  async #human(fen, elo, lines, temp, style) {
    if (lines.length < 2) return lines[0]?.move;
    const chess = new Chess(fen);
    const legal = new Map(chess.moves({ verbose: true }).map((m) => [m.lan, m]));
    const top = scoreValue(lines[0]);
    // Peça solta: quase todo mundo vê.
    if (Math.random() < sharpness(elo)) {
      const free = lines.filter((l) => legal.get(l.move)?.captured && legal.get(l.move).captured !== 'p'
        && scoreValue(l) > top - 150 && takeValue(chess, legal.get(l.move)) >= 200);
      if (free.length) return free[0].move;
    }
    const seen = Math.random() < blindness(elo) ? await this.#ignoreThreat(chess, lines) : lines;
    const king = chess.findPiece({ type: 'k', color: chess.turn() === 'w' ? 'b' : 'w' })[0];
    const ply = 2 * (chess.moveNumber() - 1) + (chess.turn() === 'b' ? 1 : 0);
    return pickHuman(seen.map((l) => ({ ...l, weight: habit(legal.get(l.move), king, ply, style) })), temp);
  }

  // Distraído: lance que deixa a ameaça acontecer parece tão bom quanto o melhor.
  async #ignoreThreat(chess, lines) {
    const pass = passTurnFen(chess);
    if (!pass) return lines;
    const threat = (await this.#search(pass, { depth: 6 })).lines[0];
    const top = scoreValue(lines[0]);
    if (!threat || scoreValue(threat) + top < 150) return lines;
    return lines.map((l) => {
      if (scoreValue(l) > top - 100) return l;
      // Só esquece a ameaça velha. Perigo novo ele ainda vê.
      return l.pv[1] === threat.move ? { ...l, cp: top, mate: null } : l;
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
