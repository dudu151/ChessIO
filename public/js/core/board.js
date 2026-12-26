// Tabuleiro. Clique, arraste, toque e teclado.
// A página é dona da partida. O tabuleiro mostra um FEN e avisa o lance.
import { Chess } from '../../vendor/chess.js';
import { h, svg, fill } from './ui.js';
import { pieceSvg, pieceName } from './pieces.js';
import { store } from './store.js';
import { play, moveSound } from './sound.js';

const FILES = 'abcdefgh';
export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export class Board {
  // interactive: 'w' | 'b' | 'both' | null
  // onMove({ from, to, promotion, san, uci, captured }): volte false para recusar.
  constructor(host, { fen = START, orientation = 'w', interactive = null, onMove = null, showDests = true } = {}) {
    Object.assign(this, { host, orientation, interactive, onMove, showDests });
    this.chess = new Chess();
    this.pieces = new Map();
    this.marks = [];
    this.selected = null;
    this.focusSq = 'e2';
    this.#build();
    this.setFen(fen, { animate: false });
    this.off = store.on(() => this.#restyle());
  }

  #build() {
    this.squares = new Map();
    this.sqLayer = h('div.sqs');
    this.pcLayer = h('div.pcs');
    this.arrowLayer = svg('<svg class="arrows" viewBox="0 0 8 8" aria-hidden="true"></svg>');
    this.el = h('div.board', { role: 'application', 'aria-label': 'Tabuleiro. Use as setas e Enter.' }, this.sqLayer, this.pcLayer, this.arrowLayer);
    this.live = h('div.sr', { 'aria-live': 'polite' });
    fill(this.host, this.el, this.live);
    this.#layoutSquares();
    this.#restyle();
    this.el.addEventListener('pointerdown', (e) => this.#down(e));
    this.el.addEventListener('pointermove', (e) => this.#drag(e));
    this.el.addEventListener('pointerup', (e) => this.#up(e));
    this.el.addEventListener('pointercancel', () => this.#cancelDrag());
    this.el.addEventListener('keydown', (e) => this.#key(e));
  }

  #layoutSquares() {
    this.squares.clear();
    const nodes = [];
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        const sq = this.#at(x, y);
        const dark = (x + y) % 2 === 1;
        const el = h('div.sq', { class: dark ? 'dark' : 'light', 'data-sq': sq, tabindex: sq === this.focusSq ? '0' : '-1', role: 'button' },
          y === 7 && h('span.file', {}, sq[0]), x === 0 && h('span.rank', {}, sq[1]));
        this.squares.set(sq, el);
        nodes.push(el);
      }
    }
    fill(this.sqLayer, nodes);
  }

  #at(x, y) {
    return this.orientation === 'w' ? FILES[x] + (8 - y) : FILES[7 - x] + (y + 1);
  }

  #xy(sq) {
    const f = FILES.indexOf(sq[0]);
    const r = Number(sq[1]) - 1;
    return this.orientation === 'w' ? [f, 7 - r] : [7 - f, r];
  }

  #restyle() {
    const { pieces, board, coords } = store.get().prefs;
    this.el.dataset.board = board;
    this.el.classList.toggle('no-coords', !coords);
    if (this.set && this.set !== pieces) {
      for (const p of this.pieces.values()) fill(p.el, pieceSvg(p.code, pieces));
    }
    this.set = pieces;
  }

  // ---- API ----

  setFen(fen, { animate = true, lastMove } = {}) {
    this.#cancelDrag();
    this.chess.load(fen, { skipValidation: true });
    this.selected = null;
    if (lastMove !== undefined) this.last = lastMove;
    this.#place(animate);
    this.#paint();
  }

  // Lance vindo de fora (bot, replay). uci: e7e8q
  move(uci, { sound = true } = {}) {
    const m = this.chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    this.#after(m, sound);
    return m;
  }

  setOrientation(color) {
    this.orientation = color;
    this.#layoutSquares();
    this.#place(false);
    this.#paint();
    this.#drawArrows();
  }

  setInteractive(who) {
    this.interactive = who;
    this.#select(null);
  }

  // marks: [{ sq, kind }]. kind: ok | bad | hint | threat
  mark(marks) {
    this.marks = marks;
    this.#paint();
  }

  // arrows: [{ from, to, kind }]. kind: ok | bad | hint | threat
  arrows(list) {
    this.arrowList = list;
    this.#drawArrows();
  }

  clear() {
    this.marks = [];
    this.arrowList = [];
    this.#paint();
    this.#drawArrows();
  }

  shake(sq) {
    const p = this.pieces.get(sq);
    if (!p) return;
    p.el.classList.remove('shake');
    void p.el.offsetWidth;
    p.el.classList.add('shake');
  }

  destroy() {
    this.off?.();
    this.host.replaceChildren();
  }

  // ---- desenho ----

  #place(animate) {
    this.pcLayer.classList.toggle('still', !animate);
    const want = new Map();
    this.chess.board().flat().forEach((p) => p && want.set(p.square, p.color + p.type));
    const next = new Map();
    const free = [];
    for (const [sq, p] of this.pieces) {
      if (want.get(sq) === p.code) { next.set(sq, p); want.delete(sq); } else free.push([sq, p]);
    }
    for (const [sq, code] of want) {
      const near = free.filter(([, p]) => p.code === code).sort((a, b) => this.#dist(a[0], sq) - this.#dist(b[0], sq))[0];
      let p;
      if (near && animate) {
        free.splice(free.indexOf(near), 1);
        [, p] = near;
      } else {
        p = { code, el: h('div.piece', {}, pieceSvg(code, this.set)) };
        this.pcLayer.append(p.el);
      }
      next.set(sq, p);
    }
    free.forEach(([, p]) => p.el.remove());
    this.pieces = next;
    for (const [sq, p] of next) this.#put(p.el, sq);
  }

  #dist(a, b) {
    return Math.abs(a.charCodeAt(0) - b.charCodeAt(0)) + Math.abs(a[1] - b[1]);
  }

  #put(el, sq) {
    const [x, y] = this.#xy(sq);
    el.style.transform = `translate(${x * 100}%, ${y * 100}%)`;
  }

  #paint() {
    const dests = this.selected && this.showDests ? this.#legal(this.selected) : [];
    const check = this.chess.inCheck() ? this.chess.findPiece({ type: 'k', color: this.chess.turn() })[0] : null;
    for (const [sq, el] of this.squares) {
      const c = el.classList;
      c.toggle('last', !!this.last?.includes(sq));
      c.toggle('sel', sq === this.selected);
      c.toggle('check', sq === check);
      const to = dests.find((m) => m.to === sq);
      c.toggle('dest', !!to && !to.captured);
      c.toggle('take', !!to?.captured);
      for (const k of ['ok', 'bad', 'hint', 'threat']) c.toggle(k, this.marks.some((m) => m.sq === sq && m.kind === k));
      const p = this.chess.get(sq);
      el.setAttribute('aria-label', p ? `${sq}, ${pieceName(p.type)} ${p.color === 'w' ? 'branco' : 'preto'}` : sq);
    }
  }

  #drawArrows() {
    this.arrowLayer.innerHTML = (this.arrowList || []).map(({ from, to, kind = 'hint' }) => {
      const [x1, y1] = this.#xy(from).map((n) => n + 0.5);
      const [x2, y2] = this.#xy(to).map((n) => n + 0.5);
      const len = Math.hypot(x2 - x1, y2 - y1) || 1;
      const [ux, uy] = [(x2 - x1) / len, (y2 - y1) / len];
      const [tx, ty] = [x2 - ux * 0.12, y2 - uy * 0.12];
      const [bx, by] = [tx - ux * 0.38, ty - uy * 0.38];
      return `<g class="arrow ${/^\w+$/.test(kind) ? kind : ''}"><line x1="${x1 + ux * 0.3}" y1="${y1 + uy * 0.3}" x2="${bx}" y2="${by}"/>`
        + `<polygon points="${tx},${ty} ${bx - uy * 0.24},${by + ux * 0.24} ${bx + uy * 0.24},${by - ux * 0.24}"/></g>`;
    }).join('');
  }

  // ---- jogar ----

  #canMove(sq) {
    const p = this.chess.get(sq);
    return !!p && p.color === this.chess.turn() && (this.interactive === 'both' || this.interactive === p.color);
  }

  #legal(sq) {
    return this.chess.moves({ square: sq, verbose: true });
  }

  #select(sq) {
    this.selected = sq;
    this.#paint();
  }

  async #try(from, to) {
    const options = this.#legal(from).filter((m) => m.to === to);
    if (!options.length) return false;
    let m = options[0];
    if (m.promotion) {
      const pick = await this.#askPromotion(to, m.color);
      if (!pick) { this.#place(true); return true; }
      m = options.find((o) => o.promotion === pick);
    }
    const info = { from, to, promotion: m.promotion, san: m.san, uci: m.lan, captured: m.captured };
    if (this.onMove?.(info) === false) {
      this.selected = null;
      this.#place(true);
      this.#paint();
      this.shake(from);
      return true;
    }
    // A página pode ter mudado a posição dentro de onMove.
    if (this.chess.fen() === m.before) this.#after(this.chess.move(m.san), true);
    return true;
  }

  #after(m, sound) {
    this.selected = null;
    this.last = [m.from, m.to];
    this.#place(true);
    this.#paint();
    this.live.textContent = m.san;
    if (sound) play(moveSound(m, this.chess.inCheck(), m.color === this.orientation));
  }

  #askPromotion(to, color) {
    return new Promise((resolve) => {
      const [x] = this.#xy(to);
      const top = this.#xy(to)[1] === 0;
      const end = (v) => { box.remove(); resolve(v); };
      const box = h('div.promo', { onclick: () => end(null), onpointerdown: (e) => e.stopPropagation() },
        h('div.promo-list', { class: top ? '' : 'up', style: { left: `${x * 12.5}%` } },
          ['q', 'n', 'r', 'b'].map((t) => h('button', { 'aria-label': pieceName(t), onclick: (e) => { e.stopPropagation(); end(t); } }, pieceSvg(color + t, this.set)))));
      this.el.append(box);
      box.querySelector('button').focus();
    });
  }

  #hit(e) {
    const r = this.el.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * 8);
    const y = Math.floor(((e.clientY - r.top) / r.height) * 8);
    return x >= 0 && x < 8 && y >= 0 && y < 8 ? this.#at(x, y) : null;
  }

  #down(e) {
    if (e.button || !this.interactive) return;
    const sq = this.#hit(e);
    if (!sq) return;
    this.#focus(sq, false);
    if (this.selected && this.selected !== sq && this.#legal(this.selected).some((m) => m.to === sq)) {
      this.#try(this.selected, sq);
      return;
    }
    if (!this.#canMove(sq)) { this.#select(null); return; }
    this.dragging = { sq, el: this.pieces.get(sq).el, was: this.selected === sq, x: e.clientX, y: e.clientY, on: false };
    this.el.setPointerCapture(e.pointerId);
    this.#select(sq);
  }

  #drag(e) {
    const d = this.dragging;
    if (!d) return;
    if (!d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return;
    d.on = true;
    const r = this.el.getBoundingClientRect();
    const s = r.width / 8;
    d.el.classList.add('drag');
    d.el.style.transform = `translate(${e.clientX - r.left - s / 2}px, ${e.clientY - r.top - s / 2}px)`;
  }

  async #up(e) {
    const d = this.dragging;
    if (!d) return;
    this.dragging = null;
    d.el.classList.remove('drag');
    if (!d.on) { if (d.was) this.#select(null); return; }
    const to = this.#hit(e);
    if (!to || to === d.sq) this.#put(d.el, d.sq);
    else if (!(await this.#try(d.sq, to))) { this.#put(d.el, d.sq); play('illegal'); }
  }

  #cancelDrag() {
    if (!this.dragging) return;
    const { el, sq } = this.dragging;
    this.dragging = null;
    el.classList.remove('drag');
    this.#put(el, sq);
  }

  #focus(sq, move = true) {
    this.squares.get(this.focusSq)?.setAttribute('tabindex', '-1');
    this.focusSq = sq;
    const el = this.squares.get(sq);
    el.setAttribute('tabindex', '0');
    if (move) el.focus();
  }

  #key(e) {
    if (!e.target.dataset?.sq) return;
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (step) {
      e.preventDefault();
      const [x, y] = this.#xy(this.focusSq);
      this.#focus(this.#at(Math.min(7, Math.max(0, x + step[0])), Math.min(7, Math.max(0, y + step[1]))));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const sq = this.focusSq;
      if (!this.interactive) return;
      if (this.selected && this.#legal(this.selected).some((m) => m.to === sq)) this.#try(this.selected, sq);
      else this.#select(this.#canMove(sq) && sq !== this.selected ? sq : null);
    } else if (e.key === 'Escape') this.#select(null);
  }
}
