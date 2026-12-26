import { store } from '../core/store.js';
import { h, fill, dialog, toast } from '../core/ui.js';
import { icon } from '../core/icons.js';
import { SETS, BOARDS, pieceSvg } from '../core/pieces.js';
import { Board } from '../core/board.js';
import { isUnlocked, needText } from '../core/badges.js';

const SAMPLE = 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R b KQkq - 0 5';

// Redesenha sem perder o foco do teclado. Botão que muda leva data-k.
export function repaint(host, ...kids) {
  const k = host.contains(document.activeElement) ? document.activeElement.dataset.k : null;
  fill(host, ...kids);
  if (k) [...host.querySelectorAll('[data-k]')].find((e) => e.dataset.k === k)?.focus({ preventScroll: true });
}

// Botão de escolha. Fechado diz como abrir.
export function pick({ key, name, need, on, art, set }) {
  const open = isUnlocked(need, store.get());
  return h('button.pick', {
    class: open ? '' : 'shut', 'data-k': key, 'aria-pressed': String(on),
    'aria-label': open ? name : `${name}. ${needText(need)}`, title: open ? null : needText(need),
    onclick: () => (open ? set() : toast(needText(need))),
  }, art, h('span.pick-name', {}, name), !open && h('span.pick-lock', {}, icon('cadeado')));
}

const cells = (fn) => [0, 1, 2, 3].map((i) => h('i', { class: i === 1 || i === 2 ? 'dark' : 'light' }, fn?.(i)));

// Peças e tabuleiro com prévia de verdade. Usado em Ajustes e Perfil. Volta limpeza.
export function mountStyle(host) {
  const box = h('div.board-box');
  const picks = h('div.style-picks');
  fill(host, h('div.style-view', {}, box, h('small.muted', {}, 'Mexa nas peças para testar.')), picks);
  const board = new Board(box, { fen: SAMPLE, interactive: 'both' });
  board.setFen(SAMPLE, { animate: false, lastMove: ['d2', 'd3'] });
  const set = (k, v) => store.update((s) => { s.prefs[k] = v; });
  const draw = () => {
    const { prefs } = store.get();
    repaint(picks,
      h('h3', {}, 'Peças'),
      h('div.picks', {}, Object.entries(SETS).map(([id, s]) => pick({
        key: `p-${id}`, name: s.name, need: s.need, on: prefs.pieces === id, set: () => set('pieces', id),
        art: h('span.pick-art.mini-board', { 'data-board': prefs.board }, cells((i) => pieceSvg(['wn', 'bk', 'bq', 'wp'][i], id))),
      }))),
      h('h3', {}, 'Tabuleiro'),
      h('div.picks', {}, Object.entries(BOARDS).map(([id, b]) => pick({
        key: `b-${id}`, name: b.name, need: b.need, on: prefs.board === id, set: () => set('board', id),
        art: h('span.pick-art.mini-board', { 'data-board': id }, cells()),
      }))));
  };
  draw();
  const off = store.on(draw);
  return () => { off(); board.destroy(); };
}

export default function mount(el) {
  const top = h('div.stack');
  const style = h('section.card.style');
  const rest = h('div.stack');
  fill(el, h('h1', {}, 'Ajustes'), top, style, rest);
  const set = (k, v) => store.update((s) => { s.prefs[k] = v; });
  const seg = (now, key, opts, put) => h('div.seg', {}, opts.map(([v, t]) =>
    h('button', { 'data-k': `${key}-${v}`, 'aria-pressed': String(now === v), onclick: () => put(v) }, t)));
  const check = (k, label, on) => h('label.check', {}, h('input', { type: 'checkbox', 'data-k': k, checked: on, onchange: (e) => set(k, e.target.checked) }), label);
  const draw = () => {
    const { prefs, goal } = store.get();
    repaint(top, h('section.card', {}, h('h3', {}, 'Tema'),
      seg(prefs.theme, 'tema', [['auto', 'Do sistema'], ['light', 'Claro'], ['dark', 'Escuro']], (v) => set('theme', v))));
    repaint(rest,
      h('section.card', {}, h('h3', {}, 'Partida'), check('coords', 'Mostrar letras e números', prefs.coords), check('sound', 'Som', prefs.sound)),
      h('section.card', {}, h('h3', {}, 'Meta por dia'),
        seg(goal.daily, 'meta', [[20, 'Leve, 20 XP'], [40, 'Normal, 40 XP'], [80, 'Forte, 80 XP']], (v) => store.update((s) => { s.goal.daily = v; }))),
      h('section.card', {}, h('h3', {}, 'Seus dados'), h('p.muted', {}, 'Tudo fica salvo só neste navegador. Baixe uma cópia para não perder.'),
        h('div.row', {}, h('button.btn', { 'data-k': 'save', onclick: save }, 'Baixar cópia'), h('button.btn', { 'data-k': 'load', onclick: load }, 'Abrir cópia'), h('button.btn.danger', { 'data-k': 'wipe', onclick: wipe }, 'Apagar tudo'))));
  };
  draw();
  const off = store.on(draw);
  const offStyle = mountStyle(style);
  return () => { off(); offStyle(); };
}

function save() {
  const url = URL.createObjectURL(new Blob([store.exportJson()], { type: 'application/json' }));
  h('a', { href: url, download: 'chessio.json' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function load() {
  const input = h('input', { type: 'file', accept: '.json,application/json' });
  input.onchange = async () => {
    try {
      store.importJson(await input.files[0].text());
      toast('Cópia aberta.');
    } catch {
      toast('Esse arquivo não é uma cópia do ChessIO.', { kind: 'bad' });
    }
  };
  input.click();
}

async function wipe() {
  const ok = await dialog({ title: 'Apagar tudo?', body: 'XP, Elo, lições e partidas somem deste navegador. Não tem volta.', actions: [{ label: 'Cancelar', value: false, primary: true }, { label: 'Apagar tudo', value: true }] });
  if (ok) store.reset();
}
