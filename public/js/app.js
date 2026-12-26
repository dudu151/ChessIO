// Casca: menu, topo, trilho da direita, rotas.
import { store } from './core/store.js';
import { levelInfo, liveStreak, goalToday, RANKS, rankFor } from './core/progress.js';
import { h, fill, bar, toast } from './core/ui.js';
import { icon } from './core/icons.js';
import { glyph, mountDefs } from './core/pieces.js';
import { play } from './core/sound.js';
import { updateIfOld } from './core/update.js';

// focus: página cheia, sem menu e sem trilho.
const ROUTES = {
  aprender: { label: 'Aprender', icon: 'casa', load: () => import('./pages/aprender.js') },
  jogar: { label: 'Jogar', icon: 'jogar', load: () => import('./pages/jogar.js'), wide: true },
  puzzles: { label: 'Puzzles', icon: 'puzzle', load: () => import('./pages/puzzles.js'), wide: true },
  mates: { label: 'Mates', icon: 'alvo', load: () => import('./pages/mates.js') },
  aberturas: { label: 'Gambitos', icon: 'livro', load: () => import('./pages/aberturas.js') },
  videos: { label: 'Vídeos', icon: 'video', load: () => import('./pages/videos.js') },
  amigos: { label: 'Amigos', icon: 'amigos', load: () => import('./pages/amigos.js') },
  perfil: { label: 'Perfil', icon: 'perfil', load: () => import('./pages/perfil.js') },
  ajustes: { label: 'Ajustes', icon: 'ajustes', load: () => import('./pages/ajustes.js') },
  licao: { load: () => import('./pages/licao.js'), focus: true },
};
const HOME = 'aprender';

const side = h('nav.side', { 'aria-label': 'Menu' });
const main = h('main.main', { id: 'conteudo', tabindex: '-1' });
const rail = h('aside.rail', { 'aria-label': 'Seu progresso' });
const app = document.getElementById('app');

export const nav = (path) => { location.hash = `#/${path}`; };

const isDark = () => {
  const t = document.documentElement.dataset.theme;
  return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
};

function applyTheme() {
  const { theme } = store.get().prefs;
  if (theme === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
}

function drawSide(current) {
  const dark = isDark();
  fill(side,
    h('a.logo', { href: `#/${HOME}`, 'aria-label': 'ChessIO, início' }, h('span.logo-mark', {}, glyph('n')), h('span.logo-word', {}, 'Chess', h('b', {}, 'IO'))),
    h('div.side-links', {}, Object.entries(ROUTES).filter(([, r]) => r.label).map(([id, r]) =>
      h('a.side-link', { href: `#/${id}`, 'aria-current': id === current ? 'page' : null }, icon(r.icon), h('span', {}, r.label)))),
    h('button.side-link.theme-btn', {
      onclick: () => store.update((s) => { s.prefs.theme = isDark() ? 'light' : 'dark'; }),
    }, icon(dark ? 'sol' : 'lua'), h('span', {}, dark ? 'Tema claro' : 'Tema escuro')));
}

const stat = (ico, value, label, cls) => h('div.stat', { class: cls, title: label }, icon(ico), h('b', {}, value), h('span.sr', {}, label));

function drawRail() {
  const s = store.get();
  const lv = levelInfo(s.xp);
  const today = goalToday(s.goal);
  const rank = rankFor(s.elo.play);
  const next = RANKS[RANKS.indexOf(rank) + 1];
  fill(rail,
    h('div.stats', {},
      stat('fogo', liveStreak(s.streak), 'Dias seguidos', 'c-orange'),
      stat('raio', `Nv ${lv.level}`, 'Nível', 'c-gold'),
      stat('pulso', s.elo.play, 'Elo de partida', 'c-brand')),
    h('section.card', {},
      h('h3', {}, 'Meta de hoje'),
      h('div.goal', {}, icon('raio'), bar(today / s.goal.daily, { color: 'var(--gold)', label: 'Meta de hoje' }), h('b', {}, `${Math.min(today, s.goal.daily)}/${s.goal.daily}`)),
      h('p.muted', {}, today >= s.goal.daily ? 'Meta batida. Volte amanhã para manter os dias.' : `Faltam ${s.goal.daily - today} XP.`)),
    h('section.card', {},
      h('h3', {}, 'Sua escada'),
      h('div.ladder', {}, RANKS.map((r, i) => h('div.step', {
        class: r === rank ? 'now' : s.elo.play >= r.min ? 'done' : 'far', style: { '--i': String(i % 2) }, title: `${r.name}: Elo ${r.min}+`,
      }, h('span.tile', {}, glyph(r.piece)), h('span.sr', {}, `${r.name}, Elo ${r.min}`)))),
      h('p.muted', {}, next ? `${rank.name}. Faltam ${next.min - s.elo.play} de Elo para ${next.name}.` : 'Rei. Topo da escada.')));
}

let cleanup = null;
let turn = 0;

async function go() {
  let hash = location.hash.replace(/^#\/?/, '');
  try { hash = decodeURIComponent(hash); } catch { /* link torto: usa como veio */ }
  const [id, ...params] = hash.split('/');
  const name = ROUTES[id] ? id : HOME;
  const route = ROUTES[name];
  const mine = (turn += 1);
  cleanup?.();
  cleanup = null;
  app.className = route.focus ? 'focus' : route.wide ? 'wide' : '';
  drawSide(name);
  drawRail();
  document.title = route.label ? `${route.label} · ChessIO` : 'ChessIO';
  try {
    const page = await route.load();
    if (mine !== turn) return;
    main.replaceChildren();
    main.dataset.page = name;
    scrollTo(0, 0);
    cleanup = page.default(main, { params, nav }) || null;
  } catch (err) {
    console.error(err);
    fill(main, h('div.empty', {}, h('h1', {}, 'Página não abriu'), h('p.muted', {}, 'Recarregue. Se continuar, a internet pode ter caído.'), h('button.btn.primary', { onclick: () => location.reload() }, 'Recarregar')));
  }
}

mountDefs();
applyTheme();
app.append(side, main, rail);
store.on(() => {
  applyTheme();
  drawSide(main.dataset.page);
  drawRail();
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => drawSide(main.dataset.page));
addEventListener('hashchange', go);
addEventListener('chessio:xp', ({ detail }) => {
  toast(`+${detail.amount} XP`, { kind: 'xp' });
  play(detail.levelUp ? 'level' : detail.streak > 1 ? 'streak' : 'xp');
  if (detail.streak > 1) toast(`${detail.streak} dias seguidos!`, { kind: 'level' });
  if (detail.levelUp) toast(`Nível ${detail.levelUp}!`, { kind: 'level', ms: 4000 });
});
addEventListener('click', (e) => { if (e.target.closest?.('.btn, .node, .side-link') && !e.target.closest('.sound-card')) play('tap'); });
if (!(await updateIfOld())) go();
import('./core/badges.js').then((m) => m.watchBadges());
