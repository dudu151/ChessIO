// Casca: menu, topo, trilho da direita, rotas.
import { store } from './core/store.js';
import { levelInfo, liveStreak, goalToday, RANKS, rankFor } from './core/progress.js';
import { h, fill, bar, toast } from './core/ui.js';
import { calm, countTo, enterPage, reduced, setMotion } from './core/anim.js';
import { icon } from './core/icons.js';
import { glyph, mountDefs } from './core/pieces.js';
import { play } from './core/sound.js';
import { updateIfOld } from './core/update.js';

// focus: página cheia, sem menu e sem trilho.
const ROUTES = {
  aprender: { label: 'Aprender', icon: 'casa', load: () => import('./pages/aprender.js') },
  basico: { title: 'O básico', menu: 'aprender', load: () => import('./pages/basico.js'), wide: true },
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
  const { theme, motion } = store.get().prefs;
  setMotion(motion);
  if (theme === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
}

// Menu nasce uma vez. Depois só muda no lugar, senão a animação morre.
const links = new Map(Object.entries(ROUTES).filter(([, r]) => r.label).map(([id, r]) =>
  [id, h('a.side-link', { href: `#/${id}` }, icon(r.icon), h('span', {}, r.label))]));
// Celular: cinco na barra. O resto abre numa segunda fileira.
const EXTRA = ['aberturas', 'videos', 'amigos', 'perfil', 'ajustes'];
EXTRA.forEach((id) => links.get(id).classList.add('extra'));
const mais = h('button.side-link.mais', { 'aria-expanded': 'false', onclick: () => abreMais(!side.classList.contains('aberto')) }, icon('mais'), h('span', {}, 'Mais'));
function abreMais(on) {
  side.classList.toggle('aberto', on);
  mais.setAttribute('aria-expanded', String(on));
  moveMark(false);
}
addEventListener('pointerdown', (e) => { if (side.classList.contains('aberto') && !side.contains(e.target)) abreMais(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && side.classList.contains('aberto')) { abreMais(false); mais.focus(); } });
const mark = h('span.side-mark', { 'aria-hidden': 'true' });
const themeBtn = h('button.side-link.theme-btn', { onclick: () => store.update((s) => { s.prefs.theme = isDark() ? 'light' : 'dark'; }) });
fill(side,
  h('a.logo', { href: `#/${HOME}`, 'aria-label': 'ChessIO, início' }, h('span.logo-mark', {}, glyph('n')), h('span.logo-word', {}, 'Chess', h('b', {}, 'IO'))),
  h('div.side-links', {}, mark, [...links.values()], mais),
  themeBtn);

// Anima só com clique. Clicar de novo recomeça.
const timers = new WeakMap();
side.addEventListener('click', (e) => {
  const el = e.target.closest('.side-link, .logo');
  if (!el || calm()) return;
  clearTimeout(timers.get(el));
  el.classList.remove('tocou');
  void el.offsetWidth;
  el.classList.add('tocou');
  timers.set(el, setTimeout(() => el.classList.remove('tocou'), 800));
});

let marked = '';
function moveMark(slide = true) {
  const now = side.querySelector('.side-link[aria-current]');
  const el = now && !now.offsetWidth && mais.offsetWidth ? mais : now; // aba guardada no Mais
  if (!el || !el.offsetWidth) { marked = ''; mark.hidden = true; return; }
  const at = [el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight].join();
  if (at === marked) return;
  mark.classList.toggle('still', !slide || !marked);
  mark.hidden = false;
  marked = at;
  mark.style.width = `${el.offsetWidth}px`;
  mark.style.height = `${el.offsetHeight}px`;
  mark.style.transform = `translate(${el.offsetLeft}px, ${el.offsetTop}px)`;
}
new ResizeObserver(() => moveMark(false)).observe(side);

function drawSide(current) {
  for (const [id, el] of links) {
    if (id === (ROUTES[current]?.menu || current)) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  }
  moveMark();
  const dark = String(isDark());
  if (themeBtn.dataset.dark === dark) return;
  themeBtn.dataset.dark = dark;
  fill(themeBtn, icon(dark === 'true' ? 'sol' : 'lua'), h('span', {}, dark === 'true' ? 'Tema claro' : 'Tema escuro'));
}

const stat = (ico, value, label, cls) => h('div.stat', { class: cls, title: label }, icon(ico), h('b', {}, value), h('span.sr', {}, label));

let seenElo = null;
let railKey = '';
function drawRail() {
  const s = store.get();
  const lv = levelInfo(s.xp);
  const today = goalToday(s.goal);
  const rank = rankFor(s.elo.play);
  const next = RANKS[RANKS.indexOf(rank) + 1];
  // Escondido não desenha: a barra e o Elo contam quando o aluno voltar a ver.
  if (!rail.offsetWidth) { railKey = ''; return; }
  const key = JSON.stringify([liveStreak(s.streak), s.xp, today, s.goal.daily, s.elo.play]);
  if (key === railKey) return;
  railKey = key;
  fill(rail,
    h('div.stats', {},
      stat('fogo', liveStreak(s.streak), 'Dias seguidos', 'c-orange'),
      stat('raio', `Nv ${lv.level}`, 'Nível', 'c-gold'),
      stat('pulso', s.elo.play, 'Elo de treino', 'c-brand')),
    h('section.card', {},
      h('h3', {}, 'Meta de hoje'),
      h('div.goal', {}, icon('raio'), bar(today / s.goal.daily, { color: 'var(--gold)', label: 'Meta de hoje' }), h('b', {}, `${Math.min(today, s.goal.daily)}/${s.goal.daily}`)),
      h('p.muted', {}, today >= s.goal.daily ? 'Meta batida. Volte amanhã para manter os dias.' : `Faltam ${s.goal.daily - today} XP.`)),
    h('section.card', {},
      h('h3', {}, 'Sua escada'),
      h('div.ladder', {}, RANKS.map((r, i) => h('div.step', {
        class: `k-${r.id} ${r === rank ? 'now' : s.elo.play >= r.min ? 'done' : 'far'}`, style: { '--i': String(i % 2) }, title: `${r.name}: Elo ${r.min}+`,
      }, h('span.tile', {}, glyph(r.piece)), h('span.sr', {}, `${r.name}, Elo ${r.min}`)))),
      h('p.muted', {}, next ? `${rank.name}. Faltam ${next.min - s.elo.play} de Elo de treino para ${next.name}.` : 'Rei. Topo da escada.')));
  countTo(rail.querySelector('.c-brand b'), seenElo ?? s.elo.play, s.elo.play);
  seenElo = s.elo.play;
}
new ResizeObserver(() => { if (!railKey) drawRail(); }).observe(rail);

let cleanup = null;
let turn = 0;
let here = ''; // aba atual, já antes de a página carregar
const opened = new Set(); // cascata só na primeira vez
const order = Object.keys(ROUTES);

async function go() {
  let hash = location.hash.replace(/^#\/?/, '');
  try { hash = decodeURIComponent(hash); } catch { /* link torto: usa como veio */ }
  const [id, ...params] = hash.split('/');
  const name = ROUTES[id] ? id : HOME;
  const route = ROUTES[name];
  const mine = (turn += 1);
  here = name;
  abreMais(false);
  cleanup?.();
  cleanup = null;
  app.className = route.focus ? 'focus' : route.wide ? 'wide' : '';
  drawSide(name);
  drawRail();
  const title = route.label || route.title;
  document.title = title ? `${title} · ChessIO` : 'ChessIO';
  try {
    const page = await route.load();
    if (mine !== turn) return;
    const from = order.indexOf(main.dataset.page);
    main.replaceChildren();
    main.dataset.page = name;
    scrollTo(0, 0);
    cleanup = page.default(main, { params, nav }) || null;
    enterPage(main, from < 0 ? 0 : Math.sign(order.indexOf(name) - from), !opened.has(name));
    opened.add(name);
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
  drawSide(here);
  drawRail();
});
reduced?.addEventListener('change', applyTheme);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => drawSide(here));
addEventListener('hashchange', go);
addEventListener('chessio:xp', ({ detail }) => {
  toast(`+${detail.amount} XP`, { kind: 'xp' });
  // XP comum e troca de aba não têm som: cansa.
  if (detail.levelUp) play('level');
  else if (detail.streak > 1) play('streak');
  if (detail.streak > 1) toast(`${detail.streak} dias seguidos!`, { kind: 'level' });
  if (detail.levelUp) toast(`Nível ${detail.levelUp}!`, { kind: 'level', ms: 4000 });
});
if (!(await updateIfOld())) go();
import('./core/badges.js').then((m) => m.watchBadges());
