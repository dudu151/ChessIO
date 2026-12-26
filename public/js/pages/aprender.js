// Trilha de lições.
import { store } from '../core/store.js';
import { h, svg, toast } from '../core/ui.js';
import { icon, sagaz } from '../core/icons.js';
import { glyph } from '../core/pieces.js';
import { RANKS } from '../core/progress.js';
import { SECTIONS, NODES, READY, LATE, started, currentNode, isOpen, canSkip } from '../data/trilha.js';

const SWING = [0, -52, -78, -40, 28];
const MOODS = ['normal', 'pensa', 'feliz'];
const face = { licao: () => icon('estrela'), treino: () => icon('halter'), puzzle: () => glyph('n'), partida: () => glyph('r'), bau: () => icon('bau') };

export default function mount(el, { nav }) {
  const s = store.get();
  const { lessons } = s;
  const cur = currentNode(lessons, s);
  let n = 0;
  for (const [i, sec] of SECTIONS.entries()) {
    const rank = RANKS.find((r) => r.id === sec.rank);
    el.append(h('div.sec-head', {}, h('span.tile.small', {}, glyph(rank.piece)), h('h2', {}, `Seção ${i + 1}: ${sec.title}`), h('span.muted', {}, rank.min ? `Elo ${rank.min}+` : 'Começo')));
    for (const [j, u] of sec.units.entries()) {
      const flip = n % 2 ? -1 : 1;
      el.append(h('section.unit', { 'aria-label': u.title },
        h('header.unit-head', {}, h('div', {}, h('small', {}, `Seção ${i + 1}, unidade ${j + 1}`), h('h3', {}, u.title), h('p', {}, u.desc)),
          canSkip(u.id, s) && h('button.btn.small.skip', { onclick: () => nav(`licao/pular-${u.id}`) }, 'Pular para cá'),
          !READY.includes(u.id) && h('span.tag', {}, 'Em obra')),
        h('div.path', {},
          u.nodes.map((node, k) => {
            const open = isOpen(node.id, lessons, s);
            const stars = lessons[node.id]?.stars || 0;
            const now = cur?.id === node.id;
            return h('div.node-wrap', { class: now ? 'now' : '', style: { '--x': `${SWING[k % SWING.length] * flip}px` } },
              now && h('span.start', {}, 'Começar'),
              LATE.includes(node.id) && !stars && started(lessons) && h('span.start.new', {}, 'Nova'),
              h('button.node', {
                class: stars ? 'done' : open ? 'open' : 'locked',
                'aria-label': `${node.title}${open ? '' : ', fechada'}`,
                onclick: () => (open ? nav(`licao/${node.id}`) : toast('Faça as lições de antes para abrir esta.')),
              }, open ? face[node.type]() : icon('cadeado')),
              h('span.node-name', {}, node.title),
              stars > 0 && h('span.stars', { 'aria-label': `${stars} de 3 estrelas` }, [1, 2, 3].map((n3) => svg(`<svg viewBox="0 0 24 24" class="${n3 <= stars ? 'on' : ''}"><path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9Z"/></svg>`))));
          }),
          h('div.path-art', { class: flip > 0 ? 'right' : 'left' }, sagaz(MOODS[n % 3])))));
      n += 1;
    }
  }
  if (cur && cur !== NODES[0]) el.querySelector('.node-wrap.now')?.scrollIntoView({ block: 'center' });
}
