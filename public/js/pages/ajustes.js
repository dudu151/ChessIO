import { store } from '../core/store.js';
import { h, fill, dialog, toast } from '../core/ui.js';
import { SETS, pieceSvg } from '../core/pieces.js';

export const BOARDS = { menta: 'Menta', madeira: 'Madeira', oceano: 'Oceano', ameixa: 'Ameixa', grafite: 'Grafite', papel: 'Papel' };

export default function mount(el) {
  const draw = () => {
    const { prefs, goal } = store.get();
    const set = (k, v) => store.update((s) => { s.prefs[k] = v; });
    const seg = (k, opts) => h('div.seg', {}, opts.map(([v, t]) => h('button', { 'aria-pressed': String(prefs[k] === v), onclick: () => set(k, v) }, t)));
    fill(el,
      h('h1', {}, 'Ajustes'),
      h('section.card', {}, h('h3', {}, 'Tema'), seg('theme', [['auto', 'Do sistema'], ['light', 'Claro'], ['dark', 'Escuro']])),
      h('section.card', {}, h('h3', {}, 'Peças'), h('div.picks', {}, Object.entries(SETS).map(([id, s]) =>
        h('button.pick', { 'aria-pressed': String(prefs.pieces === id), onclick: () => set('pieces', id) },
          h('span.pick-art.mini-board', { 'data-board': prefs.board }, ['wn', 'bk', 'bq', 'wp'].map((c, i) => h('i', { class: i === 1 || i === 2 ? 'dark' : 'light' }, pieceSvg(c, id)))), s.name)))),
      h('section.card', {}, h('h3', {}, 'Tabuleiro'), h('div.picks', {}, Object.entries(BOARDS).map(([id, name]) =>
        h('button.pick', { 'aria-pressed': String(prefs.board === id), onclick: () => set('board', id) },
          h('span.pick-art.mini-board', { 'data-board': id }, [0, 1, 2, 3].map((i) => h('i', { class: i === 1 || i === 2 ? 'dark' : 'light' }))), name)))),
      h('section.card', {}, h('h3', {}, 'Partida'),
        h('label.check', {}, h('input', { type: 'checkbox', checked: prefs.coords, onchange: (e) => set('coords', e.target.checked) }), 'Mostrar letras e números'),
        h('label.check', {}, h('input', { type: 'checkbox', checked: prefs.sound, onchange: (e) => set('sound', e.target.checked) }), 'Som')),
      h('section.card', {}, h('h3', {}, 'Meta por dia'), h('div.seg', {}, [[20, 'Leve, 20 XP'], [40, 'Normal, 40 XP'], [80, 'Forte, 80 XP']].map(([v, t]) =>
        h('button', { 'aria-pressed': String(goal.daily === v), onclick: () => store.update((s) => { s.goal.daily = v; }) }, t)))),
      h('section.card', {}, h('h3', {}, 'Seus dados'), h('p.muted', {}, 'Tudo fica salvo só neste navegador. Baixe uma cópia para não perder.'),
        h('div.row', {}, h('button.btn', { onclick: save }, 'Baixar cópia'), h('button.btn', { onclick: load }, 'Abrir cópia'), h('button.btn.danger', { onclick: wipe }, 'Apagar tudo'))));
  };
  draw();
  return store.on(draw);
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
