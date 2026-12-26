// Catálogo com filtros e a fila de revisão.
import { h, fill } from '../../core/ui.js';
import { icon, sagaz } from '../../core/icons.js';
import { cena } from '../../core/cenario.js';
import { ABERTURAS } from '../../data/aberturas/index.js';
import { joga } from './linhas.js';
import { paraHoje, sabidas } from './revisao.js';
import { miniPerto, riscoTag, NIVEL, LADO, TIPO } from './comum.js';

// Fica na memória enquanto o site está aberto.
const filtro = { lado: '', tipo: '', primeiro: '' };
const GRUPOS = [
  ['lado', 'Seu lado', [['', 'Todos'], ['w', 'Brancas'], ['b', 'Pretas']]],
  ['tipo', 'Tipo', [['', 'Todos'], ['gambito', 'Gambitos'], ['abertura', 'Aberturas'], ['defesa', 'Contra truques']]],
  ['primeiro', 'Primeiro lance', [['', 'Todos'], ['e4', '1. e4'], ['d4', '1. d4']]],
];

const cartao = (a) => {
  const n = sabidas(a);
  return h('a.ab-card', { href: `#/aberturas/${a.id}` },
    miniPerto(() => joga(a.risco.apos), a.lado),
    h('div.ab-card-txt', {},
      h('h3', {}, a.nome),
      h('p.muted', {}, `${LADO[a.lado]} · ${TIPO[a.tipo]} · ${NIVEL[a.nivel]}`),
      riscoTag(a.risco),
      h('p.muted', {}, n ? `${n} de ${a.linhas.length} linhas aprendidas` : `${a.linhas.length} linhas`)));
};

export function catalogo(el) {
  const hoje = paraHoje().length;
  const grade = h('div.ab-grade');
  const conta = h('p.muted', { 'aria-live': 'polite' });
  const segs = h('div.ab-filtros');
  const feitos = new Map(); // filtrar só troca de lugar, não desenha de novo
  const pega = (a) => { if (!feitos.has(a.id)) feitos.set(a.id, cartao(a)); return feitos.get(a.id); };

  function desenha() {
    fill(segs, GRUPOS.map(([k, nome, ops]) => h('div.ab-filtro', { role: 'group', 'aria-label': nome }, h('span', {}, nome),
      h('div.ab-chips', {}, ops.map(([v, t]) => h('button', {
        'data-filtro': `${k}:${v}`, 'aria-pressed': String(filtro[k] === v),
        onclick: () => { filtro[k] = v; desenha(); segs.querySelector(`[data-filtro="${k}:${v}"]`).focus(); },
      }, t))))));
    const achados = ABERTURAS.filter((a) => Object.entries(filtro).every(([k, v]) => !v || a[k] === v));
    fill(conta, `${achados.length} ${achados.length === 1 ? 'abertura' : 'aberturas'}`);
    fill(grade, achados.length ? achados.map(pega) : h('p', {}, 'Nada com esses filtros. Tire um deles.'));
  }

  el.append(h('div.ab-cat', {},
    h('header.capa', {}, h('div', {}, h('h1', {}, 'Gambitos e aberturas'), h('p.muted', {}, 'Entenda o porquê de cada lance. Depois jogue de memória.')), cena('presente')),
    h('section.card.ab-hoje', {}, sagaz(hoje ? 'normal' : 'feliz'),
      h('div.grow', {}, h('h3', {}, 'Para revisar hoje'),
        h('p.muted', {}, hoje ? `${hoje} ${hoje === 1 ? 'linha espera' : 'linhas esperam'} você. Até 15 XP cada.` : 'Nada por agora. Aprenda uma linha e ela volta amanhã.')),
      hoje > 0 && h('a.btn.primary', { href: '#/aberturas/revisar' }, icon('raio'), 'Revisar')),
    segs, conta, grade));
  desenha();
}
