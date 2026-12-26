// Trilha de lições: placas em losango sobre um chão de tabuleiro.
// Tudo cai na malha: --a e --b são meia largura e meia altura da casa. Ver .trilha em css/pages.css.
import { store } from '../core/store.js';
import { dialog, h, svg, toast } from '../core/ui.js';
import { anim, calm } from '../core/anim.js';
import { icon, sagaz } from '../core/icons.js';
import { RANKS } from '../core/progress.js';
import { whenNear } from '../core/perto.js';
import { SECTIONS, UNITS, NODES, READY, LATE, started, currentNode, isOpen, canSkip } from '../data/trilha.js';
import { FALAS } from './aprender/falas.js';
import { cena, enfeite, pedestal } from '../core/cenario.js';
import { placa } from './aprender/desenho.js';

// Casa de cada placa, contando do meio. Vai e volta de um em um.
const ZIG = [0, -1, 0, 1];
// O lugar de cada seção: uma cena por vez, presa debaixo do painel da direita. Desenho em core/cenario.js.
const LUGAR = {
  peao: ['barraca', 'caramelo', 'caixote'], cavalo: ['praia', 'siri', 'castelo'],
  bispo: ['junina'], torre: ['obra'], dama: ['espelho'], rei: ['poltrona'],
};
// Peças soltas no chão, uma por unidade.
const SOLTAS = ['r', 'n', 'q', 'b', 'k', 'p'];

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
    // Nome no lado livre: a próxima placa vai para o outro.
    const lado = ZIG[z % ZIG.length] > x ? 'esq' : 'dir';
    return h('div.node-wrap', { class: `${lado} ${now ? 'now' : ''}`, style: { '--x': String(x) } },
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
      const conta = h('b.porta-conta');
      // Módulo à parte: a trilha não espera por ele.
      import('../data/basico.js').then(({ LICOES }) => { conta.textContent = `${LICOES.filter((l) => s.basico?.[l.id]?.doneAt).length} de ${LICOES.length}`; });
      box.append(h('a.basico-porta', { href: '#/basico' }, enfeite('p'),
        h('span', {}, h('b', {}, 'Básico: como as peças andam'), h('small', {}, 'Nunca jogou, ou quer relembrar? Entre por aqui.')), conta, h('i', { 'aria-hidden': 'true' })));
    }
    box.append(h('div.sec-head', {}, pedestal(rank.piece),
      h('div', {}, h('small', {}, i ? 'Próxima seção' : 'Primeira seção'), h('h2', {}, sec.title), h('p', {}, rank.min ? `Elo ${rank.min} em diante` : 'Do zero até 600 de Elo'))));
    for (const [j, u] of sec.units.entries()) {
      const g = UNITS.findIndex((x) => x.id === u.id);
      const path = h('div.path', {}, u.nodes.map((node) => [
        cur?.id === node.id && h('div.fala', {}, sagaz(Object.keys(lessons).length ? 'normal' : 'feliz'),
          h('div.bubble', {}, h('b', {}, node.title), h('p', {}, FALAS[node.id] || u.desc))),
        no(node, u.id)]));
      // No fim da unidade sobra chão: a peça fica do lado contrário do nome.
      const solta = h('div.solta', { 'aria-hidden': 'true', style: { '--x': ZIG[z % ZIG.length] > ZIG[(z - 1) % ZIG.length] ? '2' : '-2' } });
      whenNear(solta, () => solta.append(enfeite(SOLTAS[g % SOLTAS.length])));
      path.append(solta);
      box.append(h('section.unit', { 'aria-label': u.title, 'data-cena': LUGAR[sec.rank][j % LUGAR[sec.rank].length] },
        h('header.unit-head', {}, h('div', {}, h('small', {}, `Seção ${i + 1}, unidade ${j + 1}`), h('h3', {}, u.title), h('p', {}, u.desc)),
          canSkip(u.id, s) && h('button.btn.small.skip', { onclick: () => nav(`licao/pular-${u.id}`) }, 'Pular para cá'),
          !READY.includes(u.id) && h('span.tag', {}, 'Em obra')), path));
    }
    trilha.append(box);
  }

  // Barra fixa: onde você está, lista de lições, seta para voltar e a próxima lição.
  const alvo = trilha.querySelector('.node-wrap.now');
  const lugar = h('b');
  const seta = h('button.barra-b.seta', { hidden: true, 'aria-label': 'Ir para a lição atual', title: 'Ir para a lição atual', onclick: () => alvo.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'center' }) },
    svg('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M5 12.5l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'));
  const barra = h('div.barra', { role: 'group', 'aria-label': 'Atalhos da trilha' },
    h('button.barra-b', { 'aria-label': 'Lista de lições', title: 'Lista de lições', onclick: lista },
      svg('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M4 3.2 6.8 6 4 8.8 1.2 6ZM4 9.2 6.8 12 4 14.8 1.2 12ZM4 15.2 6.8 18 4 20.8 1.2 18Z" fill="currentColor"/></svg>')),
    h('div.barra-onde', {}, h('small', {}, 'Seção'), lugar),
    seta,
    cur && h('button.btn.primary.barra-ir', { onclick: () => nav(`licao/${cur.id}`) }, 'Próxima lição'));
  const canto = h('div.canto', { 'aria-hidden': 'true' });
  const coluna = h('div.canto-coluna', { 'aria-hidden': 'true' }, canto);
  const trilho = document.querySelector('.rail');
  const units = [...trilha.querySelectorAll('.unit')];
  let naTela = '';
  // Cabe inteira no vão livre, ou não aparece. Nunca atrás do painel.
  const mede = () => {
    const vao = trilho?.offsetWidth ? innerHeight - parseFloat(getComputedStyle(trilho).top) - trilho.offsetHeight : 0;
    canto.hidden = vao < 230;
    canto.style.setProperty('--vao', `${vao - 52}px`);
  };
  const troca = (nome) => {
    if (nome === naTela) return;
    naTela = nome;
    const nova = cena(nome);
    const velha = canto.lastElementChild;
    canto.append(nova);
    if (!velha) return;
    if (calm()) { canto.replaceChildren(nova); return; }
    for (const x of canto.children) if (x !== nova) anim(x, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(10px) scale(.96)' }], { duration: 180, easing: 'ease-in', fill: 'forwards' }).onfinish = () => x.remove();
    anim(nova, [{ opacity: 0, transform: 'translateY(14px) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 140, easing: 'cubic-bezier(.2, 1.4, .4, 1)', fill: 'backwards' });
  };
  const vigia = new ResizeObserver(() => muda());
  if (trilho) vigia.observe(trilho);
  const secs = [...trilha.querySelectorAll('.sec')];
  let id = 0;
  const olha = () => {
    id = 0;
    const meio = innerHeight * 0.45;
    const i = Math.max(0, secs.findLastIndex((x) => x.getBoundingClientRect().top < meio));
    lugar.textContent = SECTIONS[i].title;
    barra.className = `barra k-${SECTIONS[i].rank}`;
    if (!canto.hidden) troca((units.findLast((x) => x.getBoundingClientRect().top < meio) || units[0]).dataset.cena);
    if (!alvo) return;
    const r = alvo.getBoundingClientRect();
    seta.hidden = r.bottom > 90 && r.top < innerHeight - 150;
    seta.classList.toggle('cima', r.top < 0);
  };
  const rola = () => { id ||= requestAnimationFrame(olha); };
  addEventListener('scroll', rola, { passive: true });
  const muda = () => { mede(); rola(); };
  addEventListener('resize', muda);

  function lista() {
    const fecha = (e) => e.currentTarget.closest('dialog').dispatchEvent(new Event('cancel'));
    dialog({ title: 'Lições', actions: [{ label: 'Fechar', value: null }], body: h('div.lista', {}, SECTIONS.map((sec) => h('section', { class: `k-${sec.rank}` }, h('h3', {}, sec.title),
      sec.units.map((u) => h('details', { open: u.id === cur?.unit }, h('summary', {}, u.title, h('span', {}, READY.includes(u.id) ? `${u.nodes.filter((x) => lessons[x.id]).length}/${u.nodes.length}` : 'Em obra')),
        h('ul', {}, u.nodes.map((x) => {
          const open = isOpen(x.id, lessons, s);
          return h('li', {}, h('button', { disabled: !open, class: x.id === cur?.id ? 'now' : '', onclick: (e) => { fecha(e); nav(`licao/${x.id}`); } }, x.title,
            lessons[x.id] ? h('span.stars', { 'aria-label': `${lessons[x.id].stars} de 3 estrelas` }, [1, 2, 3].map((k) => estrela(k <= lessons[x.id].stars))) : !open && icon('cadeado')));
        }))))))) });
  }

  el.append(trilha, barra, coluna);
  mede();
  if (cur && cur !== NODES[0]) alvo?.scrollIntoView({ block: 'center' });
  olha();
  return () => { cancelAnimationFrame(id); removeEventListener('scroll', rola); removeEventListener('resize', muda); vigia.disconnect(); };
}
