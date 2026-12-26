// Vídeos por tema. O tocador do YouTube só carrega depois do clique.
import { store } from '../core/store.js';
import { h, fill } from '../core/ui.js';
import { icon, sagaz } from '../core/icons.js';
import { cena } from '../core/cenario.js';
import { icone } from './aprender/icones.js';
import { addXp } from '../core/progress.js';
import { play } from '../core/sound.js';
import { UNITS, NODES, currentNode, isOpen } from '../data/trilha.js';
import { VIDEOS, QUIZ, TOPICS, LEVELS, LANGS } from '../data/videos.js';

const VIDEO_XP = 5;
const EMPTY = { q: '', topic: '', level: '', lang: '' };
let filter = { ...EMPTY }; // Fica guardado ao abrir e fechar um vídeo.

const plain = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const unitOf = (id) => UNITS.find((u) => u.id === id);

export function filterVideos({ q, topic, level, lang }) {
  const words = plain(q).split(/\s+/).filter(Boolean);
  return VIDEOS.filter((v) => {
    if ((topic && v.topic !== topic) || (level && v.level !== level) || (lang && v.lang !== lang)) return false;
    const text = plain([v.title, v.channel, v.why, TOPICS[v.topic], unitOf(v.unit).title].join(' '));
    return words.every((w) => text.includes(w));
  });
}

export function videosForNow(s) {
  const { lessons, videos } = s;
  const unit = unitOf(currentNode(lessons, s)?.unit) || UNITS.at(-1);
  const list = VIDEOS.filter((v) => v.unit === unit.id)
    .sort((a, b) => !!videos[a.id]?.seenAt - !!videos[b.id]?.seenAt)
    .slice(0, 3);
  return { unit, list };
}

export const ytLink = (id) => `https://www.youtube.com/watch?v=${id}`;

// Visto na aba ou na lição: o mesmo registro. XP só vem das perguntas da aba.
export function markSeen(id, on = true) {
  store.update((s) => { s.videos[id] = { ...s.videos[id], seenAt: on ? s.videos[id]?.seenAt || new Date().toISOString() : null }; });
}

// Tocador. O YouTube pede a origem da página para tocar.
export const player = (v, extra = '') => h('iframe', {
  src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?autoplay=1&rel=0&hl=pt-BR${v.lang === 'en' ? '&cc_load_policy=1' : ''}${extra}`,
  title: v.title, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin',
});

// Desenho de cada tema, os mesmos da trilha.
const DESENHO = { '': 'galhos', pensar: 'olho', pecas: 'solta', mates: 'mate1', abertura: 'centro', tatica: 'garfo', gambito: 'presente', plano: 'bandeira', ataque: 'espadas', finais: 'coroa', calculo: 'dez', peoes: 'ilha', profilaxia: 'escudo', estudo: 'livro' };

export function cover(v) {
  const img = h('img', { src: `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`, alt: '', loading: 'lazy', width: '320', height: '180' });
  img.addEventListener('error', () => img.remove()); // Sem capa, fica o desenho de trás.
  return h('span.v-cover', {}, icon('video'), img);
}

const enTag = (v) => v.lang === 'en' && h('span.v-tag.en', {}, 'Em inglês');

function card(v, videos) {
  const seen = !!videos[v.id]?.seenAt;
  return h('a.v-card', { href: `#/videos/${v.id}`, 'data-id': v.id },
    h('span.v-pic', {}, cover(v), h('span.v-min', {}, `${v.min} min`), seen && h('span.v-seen', {}, icon('certo'), 'Visto')),
    h('span.v-info', {},
      h('b.v-title', {}, v.title),
      h('span.muted', {}, v.channel),
      h('span.v-why', {}, v.why),
      h('span.v-tags', {}, h('span.v-tag', {}, TOPICS[v.topic]), h('span.v-tag', {}, LEVELS[v.level]), enTag(v))));
}

function mountList(el) {
  const s = store.get();
  const now = videosForNow(s);
  const count = h('p.muted', { role: 'status' });
  const grid = h('div.v-grid');
  const chips = h('div.v-chips', { role: 'group', 'aria-label': 'Tema' });

  const search = h('input.v-field', { type: 'search', placeholder: 'Buscar: garfo, gambito, canal...', 'aria-label': 'Buscar vídeo', oninput: () => { filter.q = search.value; draw(); } });
  search.value = filter.q;
  const pick = (key, label, names) => {
    const sel = h('select.v-field', { 'aria-label': label, onchange: () => { filter[key] = sel.value; draw(); } },
      h('option', { value: '' }, `${label}: todos`.replace('Língua: todos', 'Língua: todas')),
      Object.entries(names).map(([id, name]) => h('option', { value: id }, name)));
    sel.value = filter[key];
    return sel;
  };
  const level = pick('level', 'Nível', LEVELS);
  const lang = pick('lang', 'Língua', LANGS);
  for (const [id, name] of [['', 'Todos'], ...Object.entries(TOPICS)]) {
    chips.append(h('button.v-chip', { 'data-topic': id, onclick: () => { filter.topic = id; draw(); } }, h('span.tile.small', {}, icone(DESENHO[id])), h('span', {}, name)));
  }
  const clear = () => {
    filter = { ...EMPTY };
    search.value = level.value = lang.value = '';
    draw();
  };

  function draw() {
    const list = filterVideos(filter);
    for (const c of chips.children) c.setAttribute('aria-pressed', String(c.dataset.topic === filter.topic));
    count.textContent = list.length === 1 ? '1 vídeo' : `${list.length} vídeos`;
    fill(grid, list.length ? list.map((v) => card(v, s.videos))
      : h('div.v-none', {}, sagaz('pensa'), h('b', {}, 'Nenhum vídeo com esse filtro.'), h('button.btn', { onclick: clear }, 'Limpar filtros')));
  }

  el.append(
    h('header.v-head.capa', {}, h('div', {}, h('h1', {}, 'Vídeos'), h('p.muted', {}, 'Veja, pense, responda. Depois treine o tema.')), cena('tv')),
    h('section.v-now', { 'aria-label': 'Para você agora' },
      h('div', {}, h('h2', {}, 'Para você agora'), h('p.muted', {}, `Sua unidade: ${now.unit.title}`)),
      h('div.v-grid', {}, now.list.map((v) => card(v, s.videos)))),
    h('section.v-all', { 'aria-label': 'Todos os vídeos' },
      h('h2', {}, 'Todos os vídeos'),
      h('div.v-filters', {}, search, level, lang),
      chips, count, grid));
  draw();
  chips.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  if (scrollY) scrollTo(0, 0);
}

// Ordem fixa por pergunta. A certa não fica sempre no mesmo lugar.
function shuffled(a) {
  const all = [a.right, ...a.wrong];
  const n = [...a.q].reduce((t, c) => t + c.charCodeAt(0), 0) % all.length;
  return [...all.slice(n), ...all.slice(0, n)];
}

function practice(v) {
  const { lessons } = store.get();
  const { lesson } = QUIZ[v.quiz];
  if (isOpen(lesson, lessons, store.get())) return { path: `licao/${lesson}`, label: `Lição: ${NODES.find((n) => n.id === lesson).title}` };
  if (v.topic === 'gambito') return { path: 'aberturas', label: 'Treinar gambitos' };
  if (v.topic === 'mates') return { path: 'mates', label: 'Treinar mates' };
  if (['tatica', 'calculo', 'pecas', 'ataque'].includes(v.topic)) return { path: 'puzzles', label: 'Treinar com puzzles' };
  return { path: 'aprender', label: 'Ir para a trilha' };
}

function mountWatch(el, v, nav) {
  const quiz = QUIZ[v.quiz];
  const right = new Set();
  const buttons = [];
  const stage = h('div.v-stage');
  const seenBtn = h('button.btn', { onclick: () => setSeen(!store.get().videos[v.id]?.seenAt) });
  const note = h('p.v-note', { role: 'status' });
  const rec = () => store.get().videos[v.id] || {};

  function setSeen(on) {
    markSeen(v.id, on);
    drawState();
  }
  function drawState() {
    const { seenAt, xpAt } = rec();
    fill(seenBtn, seenAt ? icon('certo') : null, seenAt ? 'Visto' : 'Marcar como visto');
    seenBtn.setAttribute('aria-pressed', String(!!seenAt));
    note.textContent = xpAt ? 'XP deste vídeo já é seu.'
      : buttons[0]?.disabled ? `Abra o vídeo para responder. Vale ${VIDEO_XP} XP.` : `Acerte todas para ganhar ${VIDEO_XP} XP.`;
  }
  function unlock() {
    for (const b of buttons) b.disabled = false;
    drawState();
  }
  function start() {
    unlock();
    const frame = player(v);
    fill(stage, frame);
    frame.focus();
  }
  function finish() {
    const first = !rec().xpAt;
    const at = new Date().toISOString();
    store.update((s) => {
      const old = s.videos[v.id];
      s.videos[v.id] = { ...old, seenAt: old?.seenAt || at, xpAt: old?.xpAt || at };
    });
    if (first) addXp(VIDEO_XP, 'Vídeo');
    drawState();
  }
  function question(a, i) {
    const why = h('p.v-answer', { role: 'status' });
    const opts = shuffled(a).map((text) => {
      const b = h('button.v-opt', { disabled: true, onclick: () => {
        if (right.has(i)) return;
        const ok = text === a.right;
        b.classList.add(ok ? 'ok' : 'bad');
        play(ok ? 'right' : 'wrong');
        why.className = `v-answer ${ok ? 'ok' : 'bad'}`;
        why.textContent = ok ? `Certo. ${a.why}` : 'Ainda não. Tente outra.';
        if (!ok) return;
        right.add(i);
        if (right.size === quiz.ask.length) finish();
      } }, text);
      buttons.push(b);
      return b;
    });
    return h('div.v-q', { role: 'group', 'aria-label': a.q }, h('b', {}, `${i + 1}. ${a.q}`), opts, why);
  }

  stage.append(h('button.v-play', { onclick: start, 'aria-label': `Tocar: ${v.title}` }, cover(v), h('span.v-big', {}, icon('video'))));
  const go = practice(v);
  const more = VIDEOS.filter((x) => x.unit === v.unit && x.id !== v.id)
    .sort((a, b) => (b.quiz === v.quiz) - (a.quiz === v.quiz)).slice(0, 3);

  el.append(
    h('a.btn.small.v-back', { href: '#/videos' }, 'Todos os vídeos'),
    h('div.v-watch', {},
      h('div.v-left', {},
        stage,
        h('h1', {}, v.title),
        h('p.muted', {}, `${v.channel} · ${v.min} min · ${LEVELS[v.level]} · ${unitOf(v.unit).title}`),
        v.lang === 'en' && h('p.v-warn', {}, h('b', {}, 'Vídeo em inglês. '), 'Se faltar legenda, abra a engrenagem do vídeo e escolha traduzir para português.'),
        h('div.row', {}, h('a.btn', { href: ytLink(v.id), target: '_blank', rel: 'noopener', onclick: unlock }, icon('video'), 'Abrir no YouTube'), seenBtn)),
      h('aside.v-side', { 'aria-label': 'Pense enquanto vê' },
        h('div.card', {},
          h('h2', {}, 'Pense enquanto vê'),
          h('p', {}, v.why),
          quiz.moves && h('p.v-moves', {}, h('span.muted', {}, 'A linha: '), quiz.moves.replace(/\. /g, '.\u00a0')),
          quiz.ask.map(question), note),
        h('button.btn.primary.wide', { onclick: () => nav(go.path) }, go.label))),
    more.length > 0 && h('section.v-all', { 'aria-label': 'Mais deste tema' }, h('h2', {}, 'Mais deste tema'), h('div.v-grid', {}, more.map((x) => card(x, store.get().videos)))));
  drawState();
  return () => stage.replaceChildren(); // Para o som ao sair.
}

export default function mount(el, { params, nav }) {
  const v = VIDEOS.find((x) => x.id === params[0]);
  return v ? mountWatch(el, v, nav) : mountList(el);
}
