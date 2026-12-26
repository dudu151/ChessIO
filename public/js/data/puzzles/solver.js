// Resolve uma linha no tabuleiro. Serve puzzles e treino de mates.
import { Chess } from '../../../vendor/chess.js';
import { Board } from '../../core/board.js';
import { getEngine } from '../../core/engine.js';
import { play } from '../../core/sound.js';
import { lineGain, WORTH } from './bank.js';

const NAMES = { p: ['peão', 'seu'], n: ['cavalo', 'seu'], b: ['bispo', 'seu'], r: ['torre', 'sua'], q: ['dama', 'sua'], k: ['rei', 'seu'] };
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
export const parts = (uci) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });

// "dama em g7"
export function say(fen, uci) {
  const m = new Chess(fen).move(parts(uci));
  if (m.san.startsWith('O-O')) return m.san.startsWith('O-O-O') ? 'roque grande' : 'roque';
  return `${NAMES[m.piece][0]} em ${m.to}${m.promotion ? `, vira ${NAMES[m.promotion][0]}` : ''}`;
}

// Por que o lance foi ruim? after: posição depois dele. lines: respostas do rival.
// Volta { text, reply }. reply é o castigo em UCI.
export function explain(after, lines, { mate = false, threat = false } = {}) {
  const c = new Chess(after);
  if (c.isStalemate()) return { text: 'Você afogou o rei: ele não está em xeque e não tem lance. É empate.', reply: null };
  if (c.isDraw()) return { text: 'Assim dá empate. Falta peça para ganhar.', reply: null };
  const top = lines[0];
  if (!top) return { text: 'Não é esse. Olhe xeques, capturas e ameaças.', reply: null };
  const how = say(after, top.move);
  if (top.mate > 0) return { text: top.mate === 1 ? `O rival dá mate agora: ${how}.` : `O rival responde ${how} e dá mate em ${top.mate}.`, reply: top.move };
  const m = c.move(parts(top.move));
  if (m.captured && WORTH[m.captured] >= 1 && lineGain(after, top.pv) >= (WORTH[m.captured] === 1 ? 1 : 2)) {
    const [name, your] = NAMES[m.captured];
    return { text: `O rival captura ${your} ${name} em ${m.to}.`, reply: top.move };
  }
  if (mate) return { text: `Ainda não é o mate. O rival responde ${how} e escapa.`, reply: top.move };
  if (threat) return { text: `Isso não para a ameaça. O rival responde ${how}.`, reply: top.move };
  return { text: `Você não perde peça na hora, mas deixa passar o golpe. O rival responde ${how}.`, reply: top.move };
}

export class Solver {
  // onTurn(), onWrong({ text, reply }), onDone(), onThink()
  constructor(host, on) {
    this.on = on;
    this.board = new Board(host, { onMove: (m) => this.#user(m) });
    this.run = 0;
  }

  // lead: o primeiro lance é do rival. coach: explica o erro com o motor.
  async load({ fen, moves, lead = true, mate = false, defend = false, coach = true, pause = 550 }) {
    const run = (this.run += 1);
    Object.assign(this, { moves: [...moves], at: 0, mate, defend, coach, done: false, back: null });
    this.chess = new Chess(fen);
    this.me = lead === (this.chess.turn() === 'w') ? 'b' : 'w';
    this.board.setInteractive(null);
    this.board.clear();
    this.board.setOrientation(this.me);
    this.board.setFen(fen, { animate: false, lastMove: null });
    if (lead) {
      await wait(pause);
      if (run !== this.run) return;
      this.#rival();
    }
    this.#turn();
  }

  #turn() {
    this.start = this.chess.fen();
    this.board.setInteractive(this.me);
    this.on.onTurn?.();
  }

  #rival() {
    const uci = this.moves[this.at];
    this.chess.move(parts(uci));
    this.board.move(uci);
    this.at += 1;
  }

  get left() { return Math.ceil((this.moves.length - this.at) / 2); }

  #user(m) {
    if (this.done || this.chess.turn() !== this.me) return false;
    const run = this.run;
    this.chess.move(parts(m.uci));
    this.board.clear();
    this.board.setInteractive(null);
    const right = m.uci === this.moves[this.at] || this.chess.isCheckmate();
    setTimeout(() => { if (run === this.run) (right ? this.#right(run) : this.#wrong(run)); }, 0);
    return true;
  }

  async #right(run) {
    this.at += 1;
    if (this.chess.isCheckmate() || this.at >= this.moves.length) { this.#finish(); return; }
    this.on.onStep?.();
    await wait(450);
    if (run !== this.run) return;
    this.#rival();
    this.#turn();
  }

  #finish() {
    this.done = true;
    this.board.setInteractive(null);
    this.board.mark([{ sq: this.board.last[1], kind: 'ok' }]);
    this.on.onDone();
  }

  async #wrong(run) {
    const sq = this.board.last[1];
    if (!this.coach) { this.board.mark([{ sq, kind: 'bad' }]); this.on.onWrong({ text: '', reply: null }); return; }
    this.on.onThink?.();
    const after = this.chess.fen();
    let lines = [];
    if (!this.chess.isGameOver()) {
      try { ({ lines } = await getEngine().analyse(after, { depth: 13 })); } catch (err) { console.error(err); }
      if (run !== this.run) return;
      const top = lines[0];
      // Outro caminho que dá mate no mesmo tempo também vale.
      if (this.mate && top?.mate < 0 && -top.mate <= this.left - 1) {
        this.moves = [...this.moves.slice(0, this.at), 'xxxx', ...top.pv.slice(0, -top.mate * 2)];
        this.#right(run);
        return;
      }
      if (this.defend && top && top.mate == null && top.cp < 100) { this.#finish(); return; }
    }
    this.back = this.start;
    this.board.mark([{ sq, kind: 'bad' }]);
    const e = explain(after, lines, { mate: this.mate, threat: this.defend });
    if (e.reply) this.board.arrows([{ ...parts(e.reply), kind: 'bad' }]);
    play('wrong');
    this.on.onWrong(e);
  }

  retry() {
    this.back = null;
    this.run += 1;
    this.chess = new Chess(this.start);
    this.board.clear();
    this.board.setFen(this.start, { lastMove: null });
    this.board.setInteractive(this.me);
  }

  // 1: mostra a peça. 2: mostra o lance.
  hint(level) {
    const { from, to } = parts(this.moves[this.at]);
    this.board.clear();
    if (level === 1) this.board.mark([{ sq: from, kind: 'hint' }]);
    else this.board.arrows([{ from, to, kind: 'hint' }]);
  }

  async show() {
    if (this.back) this.retry();
    const run = (this.run += 1);
    this.board.clear();
    this.board.setInteractive(null);
    while (this.at < this.moves.length) {
      await wait(700);
      if (run !== this.run) return;
      this.#rival();
    }
    this.done = true;
    this.on.onShown?.();
  }

  destroy() {
    this.run += 1;
    this.board.destroy();
  }
}
