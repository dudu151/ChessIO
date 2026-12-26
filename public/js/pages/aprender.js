// Trilha de lições: placas em losango sobre um chão de tabuleiro.
// Tudo cai na malha: --a e --b são meia largura e meia altura da casa. Ver .trilha em css/pages.css.
import { store } from '../core/store.js';
import { h, svg, toast } from '../core/ui.js';
import { calm } from '../core/anim.js';
import { icon, sagaz } from '../core/icons.js';
import { RANKS } from '../core/progress.js';
import { whenNear } from '../core/perto.js';
import { SECTIONS, UNITS, NODES, READY, LATE, started, currentNode, isOpen, canSkip } from '../data/trilha.js';
import { FALAS } from './aprender/falas.js';
import { placa, enfeite, pedestal } from './aprender/desenho.js';

// Casa de cada placa, contando do meio. Vai e volta de um em um.
const ZIG = [0, -1, -2, -1, 0, 1, 2, 1];
// Peças soltas no chão: em que placa da unidade ficam. O resto da malha escolhe o lado.
const SOLTAS = [['r', 'p'], ['n', 'b'], ['q', 'p'], ['b', 'n'], ['k', 'r'], ['p', 'q']];

const estrela = (on) => svg(`<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}"><path d="M12 2.5c.7 0 1.1.5 1.4 1.1l2.1 4.7 5 .6c1.4.2 1.8 1.6.8 2.5l-3.7 3.5 1 5.1c.2 1.3-1 2.1-2.1 1.5L12 19l-4.5 2.5c-1.1.6-2.3-.2-2.1-1.5l1-5.1-3.7-3.5c-1-.9-.6-2.3.8-2.5l5-.6 2.1-4.7c.3-.6.7-1.1 1.4-1.1Z"/></svg>`);

export default function mount(el, { nav }) {
  const s = store.get();
  const { lessons } = s;
  const cur = currentNode(lessons, s);
  const later = LATE.length && started(lessons);
  const trilha = h('div.trilha');
  let z = 0; // placas até aqui: segue o zigue-zague entre unidades

  const no = (node, unit) => {
    const open = isOpen(node.id, lessons, s);
    const stars = lessons[node.id]?.stars || 0;
    const now = cur?.id === node.id;
    const state = stars ? 'done' : open ? 'open' : 'locked';
    const x = ZIG[z % ZIG.length];
    z += 1;
    return h('div.node-wrap', { class: now ? 'now' : '', style: { '--x': String(x) } },
      now && h('span.start', {}, 'Começar'),
      LATE.includes(node.id) && !stars && later && h('span.start.new', {}, 'Nova'),
      h('button.node', {
        class: state,
        'aria-label': `${node.title}${now ? ', lição atual' : stars ? `, feita, ${stars} de 3 estrelas` : open ? '' : ', fechada'}`,
        onclick: () => (open ? nav(`licao/${node.id}`) : toast('Faça as lições de antes para abrir esta.')),
      }, placa(node.id)),
      h('span.node-tag', {}, h('span.node-name', {}, node.title),
        !open && READY.includes(unit) && icon('cadeado'),
        stars > 0 && h('span.stars', { 'aria-hidden': 'true' }, [1, 2, 3].map((k) => estrela(k <= stars)))));
  };

  for (const [i, sec] of SECTIONS.entries()) {
    const rank = RANKS.find((r) => r.id === sec.rank);
    const box = h('section.sec', { class: `k-${sec.rank}`, style: { '--par': String(z % 2) }, 'aria-label': `Seção ${i + 1}, ${sec.title}` });
    if (i === 0) {
      box.append(h('a.basico-porta', { href: '#/basico' }, enfeite('p'),
        h('span', {}, h('b', {}, 'Básico: como as peças andam'), h('small', {}, 'Nunca jogou, ou quer relembrar? Entre por aqui.')), h('i', { 'aria-hidden': 'true' })));
    }
    box.append(h('div.sec-head', {}, pedestal(rank.piece),
      h('div', {}, h('small', {}, i ? 'Próxima seção' : 'Primeira seção'), h('h2', {}, sec.title), h('p', {}, rank.min ? `Elo ${rank.min} em diante` : 'Do zero até 600 de Elo'))));
    for (const [j, u] of sec.units.entries()) {
      const g = UNITS.findIndex((x) => x.id === u.id);
      const [e1, e2] = SOLTAS[g % SOLTAS.length];
      box.append(h('section.unit', { 'aria-label': u.title },
        h('header.unit-head', {}, h('div', {}, h('small', {}, `Seção ${i + 1}, unidade ${j + 1}`), h('h3', {}, u.title), h('p', {}, u.desc)),
          canSkip(u.id, s) && h('button.btn.small.skip', { onclick: () => nav(`licao/pular-${u.id}`) }, 'Pular para cá'),
          !READY.includes(u.id) && h('span.tag', {}, 'Em obra')),
        h('div.path', {}, u.nodes.map((node, k) => {
          const at = ZIG[z % ZIG.length];
          const lugar = at <= 0 ? 1 : -1;
          const solta = k === 1 ? e1 : k === u.nodes.length - 1 ? e2 : null;
          const fala = cur?.id === node.id && h('div.fala', {}, sagaz(Object.keys(lessons).length ? 'normal' : 'feliz'),
            h('div.bubble', {}, h('b', {}, node.title), h('p', {}, FALAS[node.id] || u.desc)));
          const par = [fala, no(node, u.id)];
          const longe = at === 0 ? 3 * lugar : Math.abs(at) === 1 ? 2 * lugar : lugar;
          if (solta) {
            const vaga = h('div.solta', { 'aria-hidden': 'true', style: { '--x': String(longe) } });
            whenNear(vaga, () => vaga.append(enfeite(solta)));
            par[1].append(vaga);
          }
          return par;
        }))));
    }
    trilha.append(box);
  }

  // Seta que flutua: volta para a lição atual, ou desce para a próxima seção.
  const alvo = trilha.querySelector('.node-wrap.now');
  const seta = h('button.seta', { onclick: () => {
    const to = perto() ? proxima() : alvo;
    to?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: to === alvo ? 'center' : 'start' });
  } }, svg('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M5 12.5l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'));
  const perto = () => { if (!alvo) return true; const r = alvo.getBoundingClientRect(); return r.bottom > 60 && r.top < innerHeight - 60; };
  const proxima = () => [...trilha.querySelectorAll('.sec-head')].find((x) => x.getBoundingClientRect().top > innerHeight * 0.5);
  let id = 0;
  const olha = () => {
    id = 0;
    const aqui = perto();
    const cima = !aqui && alvo.getBoundingClientRect().top < 0;
    seta.classList.toggle('cima', cima);
    seta.hidden = aqui && !proxima();
    seta.setAttribute('aria-label', aqui ? 'Descer para a próxima seção' : 'Ir para a lição atual');
  };
  const rola = () => { id ||= requestAnimationFrame(olha); };
  addEventListener('scroll', rola, { passive: true });
  addEventListener('resize', rola);

  el.append(trilha, seta);
  if (cur && cur !== NODES[0]) alvo?.scrollIntoView({ block: 'center' });
  olha();
  return () => { cancelAnimationFrame(id); removeEventListener('scroll', rola); removeEventListener('resize', rola); };
}
