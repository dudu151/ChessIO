// Tabuleiro. Clique, arraste, toque e teclado.
// A página é dona da partida. O tabuleiro mostra um FEN e avisa o lance.
import { Chess } from '../../vendor/chess.js';
import { h, svg, fill } from './ui.js';
import { pieceSvg, pieceName } from './pieces.js';
import { store } from './store.js';
import { play, moveSound } from './sound.js';
import { calm, landTime, slideTo, gaitBody, shakeBody, trembleBody, toppleBody, liftBody, growBody, sway, dust, sparkle } from './anim.js';
import { HOLD, toneOf, toggle, drawing } from './rabisco.js';

const FILES = 'abcdefgh';
export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export class Board {
  // interactive: 'w' | 'b' | 'both' | null
  // onMove({ from, to, promotion, san, uci, captured }): volte false para recusar.
  // onIllegal(de, para): o aluno tentou um lance que a regra não deixa.
  constructor(host, { fen = START, orientation = 'w', interactive = null, onMove = null, onIllegal = null, showDests = true } = {}) {
    Object.assign(this, { host, orientation, interactive, onMove, onIllegal, showDests });
    this.chess = new Chess();
    this.pieces = new Map();
    this.marks = [];
    this.drawn = []; // setas do aluno, ver rabisco.js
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
    this.under = h('div.fx');
    this.over = h('div.fx');
    this.arrowLayer = svg('<svg class="arrows" viewBox="0 0 8 8" aria-hidden="true"></svg>');
    this.drawLayer = svg('<svg class="riscos" viewBox="0 0 8 8" aria-hidden="true"></svg>');
    this.el = h('div.board', { role: 'application', 'aria-label': 'Tabuleiro. Use as setas e Enter.' }, this.sqLayer, this.under, this.pcLayer, this.over, this.arrowLayer, this.drawLayer);
    this.live = h('div.sr', { 'aria-live': 'polite' });
    fill(this.host, this.el, this.live);
    this.#layoutSquares();
    this.#restyle();
    this.el.addEventListener('pointerdown', (e) => this.#down(e));
    this.el.addEventListener('pointermove', (e) => this.#drag(e));
    this.el.addEventListener('pointerup', (e) => this.#up(e));
    this.el.addEventListener('pointercancel', () => { this.#stopDraw(); this.#cancelDrag(); });
    this.el.addEventListener('contextmenu', (e) => e.preventDefault());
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
      for (const p of this.pieces.values()) fill(p.body, pieceSvg(p.code, pieces));
    }
    this.set = pieces;
  }

  // ---- API ----

  setFen(fen, { animate = true, lastMove } = {}) {
    this.#cancelDrag();
    const was = this.chess.fen();
    this.chess.load(fen, { skipValidation: true });
    if (this.chess.fen() !== was) this.#wipe();
    this.selected = null;
    if (lastMove !== undefined) this.last = lastMove;
    this.#place(animate);
    this.#paint();
  }

  // Lance vindo de fora (bot, replay). uci: e7e8q
  move(uci, { sound = true } = {}) {
    this.#cancelDrag();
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
    this.#drawMine();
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
    if (p) this.#act(p, shakeBody(p.body));
  }

  destroy() {
    clearTimeout(this.hold);
    this.off?.();
    this.dragging?.sway?.stop();
    this.dragging = null;
    this.host.replaceChildren();
  }

  // ---- desenho ----

  // p: { code, el, body, at }. el anda pela casa. body faz a graça. at: casa onde está, null se veio da mão.
  #make(code) {
    const body = h('div.body', {}, pieceSvg(code, this.set));
    return { code, body, el: h('div.piece', {}, body), at: null };
  }

  // Volta quantos ms até o último pouso.
  #place(animate) {
    const want = new Map();
    this.chess.board().flat().forEach((p) => p && want.set(p.square, p.color + p.type));
    const next = new Map();
    const free = [];
    for (const [sq, p] of this.pieces) {
      if (want.get(sq) === p.code) { next.set(sq, p); want.delete(sq); } else free.push([sq, p]);
    }
    const born = [];
    for (const [sq, code] of want) {
      const near = animate && free.filter(([, p]) => p.code === code).sort((a, b) => this.#dist(a[0], sq) - this.#dist(b[0], sq))[0];
      if (near) {
        free.splice(free.indexOf(near), 1);
        next.set(sq, near[1]);
      } else {
        const p = this.#make(code);
        this.pcLayer.append(p.el);
        next.set(sq, p);
        born.push([sq, p]);
      }
    }
    this.pieces = next;
    const plain = animate && calm() && store.get().prefs.motion !== 'off';
    const land = animate && !calm() ? this.#animate(next, free, born) : plain ? this.#glide(next, free) : this.#still(next, free);
    this.#mate(land);
    return land;
  }

  // Para tudo e põe cada peça na casa.
  #still(next, free) {
    free.forEach(([, p]) => p.el.remove());
    fill(this.under);
    fill(this.over);
    for (const [sq, p] of next) {
      p.run?.cancel();
      p.act?.cancel();
      this.#skin(p);
      this.#put(p, sq);
    }
    return 0;
  }

  // Menos movimento: só o deslize, para dar para ver qual peça andou.
  #glide(next, free) {
    const movers = [...next].filter(([sq, p]) => p.at && p.at !== sq);
    const from = movers.map(([, p]) => this.#where(p).from);
    this.#still(next, free);
    if (!movers.length || movers.length > 2) return 0;
    movers.forEach(([, p], i) => { p.run = p.el.animate([{ transform: from[i] }, { transform: p.el.style.transform }], { duration: 200, easing: 'ease-out' }); });
    return 180;
  }

  #animate(next, free, born) {
    // Promoção: a peça nova sai de onde o peão estava. Voltando, o contrário.
    for (const [sq, p] of born) {
      const swap = free.find(([from, f]) => f.code[0] === p.code[0] && (f.code[1] === 'p') !== (p.code[1] === 'p')
        && '18'.includes(f.code[1] === 'p' ? sq[1] : from[1]) && Math.abs(from.charCodeAt(0) - sq.charCodeAt(0)) < 2 && Math.abs(from[1] - sq[1]) === 1);
      if (!swap) { this.#put(p, sq); this.#act(p, growBody(p.body)); continue; }
      const [from, old] = swap;
      free.splice(free.indexOf(swap), 1);
      old.run?.cancel();
      this.#put(p, old.at ?? from);
      if (old.at === null) { p.el.style.transform = old.el.style.transform; p.at = null; }
      old.el.remove();
      if (old.code[1] === 'p') p.pawn = old.code;
    }
    const movers = [...next].filter(([sq, p]) => p.at !== sq || p.pawn);
    const many = movers.length > 2;
    let land = 0;
    const hits = new Map(); // casa do pouso -> [ms, direção]
    // Roque: rei primeiro, torre assenta logo depois.
    const castle = movers.length === 2 && movers.some(([sq, p]) => p.code[1] === 'k' && p.at && this.#dist(p.at, sq) === 2) && movers.some(([, p]) => p.code[1] === 'r');
    for (const [sq, p] of movers) {
      const [x, y] = this.#xy(sq);
      const { from, fx, fy } = this.#where(p);
      const far = Math.max(Math.abs(x - fx), Math.abs(y - fy));
      const gait = many ? 'glide' : p.at === null || p.at === sq ? 'drop' : p.pawn ? 'p' : p.code[1];
      const delay = castle && gait === 'r' ? 70 : 0;
      const ms = delay ? 215 : landTime(gait, far);
      const dir = Math.sign(Math.round(x - fx)) || (gait === 'n' ? 1 : 0);
      p.run?.cancel();
      this.#put(p, sq);
      p.run = slideTo(p.el, from, p.el.style.transform, gait, ms, delay);
      this.#act(p, gaitBody(p.body, gait, dir, ms, { delay, from: p.pose }));
      p.pose = null;
      p.el.classList.add('going');
      const run = p.run;
      setTimeout(() => { if (p.run === run) p.el.classList.remove('going'); }, delay + ms + 60);
      const len = Math.hypot(x - fx, y - fy) || 1;
      hits.set(sq, [delay + ms, (x - fx) / len, (y - fy) / len]);
      if (gait === 'r' && !delay) dust(this.under, x, y, ms * 0.95, false);
      if (p.pawn) this.#promote(p, x, y, ms);
      land = Math.max(land, delay + ms);
    }
    for (const [sq, p] of free) this.#leave(sq, p, hits, many);
    return land;
  }

  // Onde a peça está na tela agora, em casas.
  #where(p) {
    if (p.at !== null && p.run?.playState !== 'running') {
      const [fx, fy] = this.#xy(p.at);
      return { from: `translate(${fx * 100}%, ${fy * 100}%)`, fx, fy };
    }
    const css = getComputedStyle(p.el);
    const m = new DOMMatrix(css.transform);
    const w = parseFloat(css.width) || 1;
    return { from: `translate(${(m.m41 / w) * 100}%, ${(m.m42 / w) * 100}%)`, fx: m.m41 / w, fy: m.m42 / w };
  }

  // Peão chega com cara de peão e vira a peça no pouso.
  #promote(p, x, y, ms) {
    const [now] = p.body.children;
    const was = pieceSvg(p.pawn, this.set);
    was.classList.add('was');
    p.body.append(was);
    now.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.25)', opacity: 1, offset: 0.55 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: ms, fill: 'backwards', easing: 'ease-out' });
    was.animate([{ opacity: 1 }, { transform: 'scale(1.3)', opacity: 0 }], { duration: 130, delay: ms, fill: 'both' });
    setTimeout(() => this.#skin(p), ms + 150);
    sparkle(this.over, x, y, ms);
  }

  #skin(p) {
    p.pawn = null;
    p.body.querySelector('.was')?.remove();
  }

  // Peça comida: empurrada, gira e some. Sem quem a comeu, só some.
  #leave(sq, p, hits, many) {
    p.run?.cancel();
    p.act?.cancel();
    this.#skin(p);
    if (p.at === null) this.#put(p, sq);
    p.el.className = 'ghost';
    this.under.append(p.el);
    let hit = hits.get(sq);
    if (!hit && hits.size === 1 && p.code[1] === 'p') { // en passant: o peão some ao lado
      const [to, h1] = [...hits][0];
      if (to[0] === sq[0] && Math.abs(to[1] - sq[1]) === 1) hit = h1;
    }
    let ms = 160;
    let delay = 0;
    if (hit && !many) {
      const [land, ux, uy] = hit;
      const spin = (ux || 1) < 0 ? -1 : 1;
      delay = land * 0.8;
      ms = 260;
      p.body.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${ux * 38}%, ${uy * 38}%) rotate(${spin * 50}deg) scale(.9)`, opacity: 0.95, offset: 0.4 },
        { transform: `translate(${ux * 75}%, ${uy * 75}%) rotate(${spin * 150}deg) scale(.35)`, opacity: 0 }], { duration: ms, delay, fill: 'both', easing: 'ease-out' });
      dust(this.under, ...this.#xy(sq), delay);
    } else p.body.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.6)', opacity: 0 }], { duration: ms, fill: 'both' });
    setTimeout(() => p.el.remove(), delay + ms + 20);
  }

  // Mate: rei no chão. Xeque: rei treme quando o golpe chega.
  #mate(land) {
    const mate = this.chess.isCheckmate();
    const king = this.chess.inCheck() ? this.pieces.get(this.chess.findPiece({ type: 'k', color: this.chess.turn() })[0]) : null;
    for (const p of this.pieces.values()) {
      const down = mate && p === king;
      const fell = down && !p.el.classList.contains('fallen');
      if (!down && !p.el.classList.contains('fallen')) continue;
      p.el.classList.toggle('fallen', down);
      if (fell && land) this.#act(p, toppleBody(p.body, land));
    }
    if (king && land && !mate) this.#act(king, trembleBody(king.body, land));
  }

  #act(p, run) {
    p.act?.cancel();
    p.act = run;
  }

  #dist(a, b) {
    return Math.abs(a.charCodeAt(0) - b.charCodeAt(0)) + Math.abs(a[1] - b[1]);
  }

  #put(p, sq) {
    const [x, y] = this.#xy(sq);
    p.at = sq;
    p.el.style.transform = `translate(${x * 100}%, ${y * 100}%)`;
  }

  // Volta para a casa de onde saiu.
  #home(p, sq) {
    const { from } = this.#where(p);
    p.run?.cancel();
    this.#put(p, sq);
    p.run = slideTo(p.el, from, p.el.style.transform, 'drop', 130);
    this.#act(p, gaitBody(p.body, 'drop', 0, 130, { from: p.pose }));
    p.pose = null;
  }

  #paint() {
    const dests = this.selected && this.showDests ? this.#legal(this.selected) : [];
    const check = this.chess.inCheck() ? this.chess.findPiece({ type: 'k', color: this.chess.turn() })[0] : null;
    for (const [sq, p] of this.pieces) p.el.classList.toggle('picked', sq === this.selected);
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
      const p = this.pieces.get(from);
      if (p.at === null) { this.#put(p, to); p.el.classList.add('going'); } // solto na casa: espera ali
      const pick = await this.#askPromotion(to, m.color);
      if (!this.el.isConnected || this.chess.fen() !== m.before) return true;
      if (!pick) { this.#place(true); return true; }
      m = options.find((o) => o.promotion === pick);
    }
    const info = { from, to, promotion: m.promotion, san: m.san, uci: m.lan, captured: m.captured };
    if (this.onMove?.(info) === false) {
      this.selected = null;
      this.#place(true);
      this.#paint();
      setTimeout(() => this.shake(from), 90);
      return true;
    }
    // A página pode ter mudado a posição dentro de onMove.
    if (this.chess.fen() === m.before) this.#after(this.chess.move(m.san), true);
    return true;
  }

  #after(m, sound) {
    this.selected = null;
    this.#wipe();
    this.last = [m.from, m.to];
    const wait = this.#place(true);
    this.#paint();
    this.live.textContent = m.san;
    // A animação só começa no quadro seguinte: meio quadro a mais põe o som no pouso.
    if (sound) play(moveSound(m, this.chess.inCheck(), m.color === this.orientation), { wait: wait && wait + 8 });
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

  // ---- setas do aluno ----

  #drawMine() {
    const d = this.drawing;
    const now = d?.to && (d.to !== d.from || !d.touch) ? [{ from: d.from, to: d.to, kind: d.kind }] : [];
    this.drawLayer.innerHTML = [...this.drawn, ...now].map((a) => drawing(a, (sq) => this.#xy(sq))).join('');
  }

  #wipe() {
    this.#stopDraw();
    if (!this.drawn.length) return;
    this.drawn = [];
    this.#drawMine();
  }

  #startDraw(from, id, touch) {
    this.#cancelDrag();
    if (this.selected) this.#select(null);
    this.drawing = { from, to: from, id, touch, kind: toneOf(from, this.chess, this.orientation, this.drawn) };
    this.el.setPointerCapture(id);
    if (touch) { this.squares.get(from).classList.add('risca'); navigator.vibrate?.(12); }
    this.#drawMine();
  }

  #stopDraw() {
    clearTimeout(this.hold);
    this.held = null;
    const d = this.drawing;
    if (!d) return;
    this.drawing = null;
    this.squares.get(d.from)?.classList.remove('risca');
    this.#drawMine();
  }

  #endDraw() {
    const { from, to, touch, kind } = this.drawing;
    if (to && !(touch && from === to)) this.drawn = toggle(this.drawn, { from, to, kind });
    this.#stopDraw();
  }

  #down(e) {
    const sq = this.#hit(e);
    if (e.button === 2 && sq && !this.drawing) { this.#startDraw(sq, e.pointerId, false); return; }
    if (e.button || !sq || (e.pointerType === 'touch' && !e.isPrimary)) return;
    if (e.pointerType === 'touch') {
      clearTimeout(this.hold);
      this.held = { x: e.clientX, y: e.clientY };
      this.hold = setTimeout(() => { if (this.held && !this.dragging?.on && this.el.isConnected) this.#startDraw(sq, e.pointerId, true); }, HOLD);
    }
    if (!this.interactive) { this.#wipeOnTap(e); return; }
    this.#focus(sq, false);
    if (this.selected && this.selected !== sq && this.#legal(this.selected).some((m) => m.to === sq)) {
      clearTimeout(this.hold);
      this.#try(this.selected, sq);
      return;
    }
    if (!this.#canMove(sq)) {
      this.#wipeOnTap(e);
      if (this.selected) { this.shake(this.selected); this.onIllegal?.(this.selected, sq); }
      this.#select(null);
      return;
    }
    const p = this.pieces.get(sq);
    if (this.selected !== sq) this.#act(p, liftBody(p.body));
    this.dragging = { sq, p, was: this.selected === sq, x: e.clientX, y: e.clientY, on: false };
    this.el.setPointerCapture(e.pointerId);
    this.#select(sq);
  }

  // Clique fora das suas peças limpa as setas. No toque espera soltar: pode ser o começo de outra.
  #wipeOnTap(e) {
    if (e.pointerType === 'touch') this.held.wipe = true; else this.#wipe();
  }

  #drag(e) {
    if (this.drawing) {
      if (e.pointerId !== this.drawing.id) return;
      const to = this.#hit(e);
      if (to !== this.drawing.to) { this.drawing.to = to; this.#drawMine(); }
      return;
    }
    if (this.held && Math.hypot(e.clientX - this.held.x, e.clientY - this.held.y) > 8) { clearTimeout(this.hold); this.held = null; }
    const d = this.dragging;
    if (!d) return;
    if (!d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return;
    if (!d.on) {
      d.on = true;
      d.lx = e.clientX;
      d.p.run?.cancel();
      this.#act(d.p, null);
      d.sway = sway(d.p.body);
      d.p.el.classList.add('drag');
      d.p.at = null;
    }
    const r = this.el.getBoundingClientRect();
    const s = r.width / 8;
    d.sway.push(e.clientX - d.lx);
    d.lx = e.clientX;
    d.p.el.style.transform = `translate(${e.clientX - r.left - s / 2}px, ${e.clientY - r.top - s / 2}px)`;
  }

  #letGo(d) {
    this.dragging = null;
    d.p.el.classList.remove('drag');
    if (d.sway) d.p.pose = d.sway.stop();
  }

  async #up(e) {
    if (this.drawing) { if (e.pointerId === this.drawing.id) this.#endDraw(); return; }
    clearTimeout(this.hold);
    if (this.held?.wipe) this.#wipe();
    this.held = null;
    const d = this.dragging;
    if (!d) return;
    this.#letGo(d);
    if (!d.on) { if (d.was) this.#select(null); return; }
    const to = this.#hit(e);
    if (!to || to === d.sq) this.#home(d.p, d.sq);
    else if (!(await this.#try(d.sq, to))) {
      this.#home(d.p, d.sq);
      play('illegal');
      this.onIllegal?.(d.sq, to);
      setTimeout(() => { if (this.pieces.get(d.sq) === d.p) this.shake(d.sq); }, 130);
    }
  }

  #cancelDrag() {
    if (!this.dragging) return;
    const d = this.dragging;
    this.#letGo(d);
    if (d.on) this.#home(d.p, d.sq);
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
      else if (this.selected && !this.#canMove(sq)) { this.onIllegal?.(this.selected, sq); this.#select(null); } else this.#select(this.#canMove(sq) && sq !== this.selected ? sq : null);
    } else if (e.key === 'Escape') { this.#wipe(); this.#select(null); }
  }
}
