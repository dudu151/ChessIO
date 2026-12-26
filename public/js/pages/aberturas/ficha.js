// Página de uma abertura: ideia, risco, plano, respostas, linhas.
import { h } from '../../core/ui.js';
import { marca } from '../../core/glossario.js';
import { icon } from '../../core/icons.js';
import { notaLinha, notaRisco, faixa } from '../../data/aberturas/index.js';
import { joga } from './linhas.js';
import { estado, quando, venceu } from './revisao.js';
import { mini, riscoTag, notaTag, notaTexto, lanceEl, lista, NIVEL, LADO, TIPO } from './comum.js';

export function ficha(el, a) {
  const base = `#/aberturas/${a.id}`;
  const nova = a.linhas.find((l) => !estado(l)) || a.linhas[0];
  const castigo = a.linhas.find((l) => l.id === a.erro.linha);
  const cp = notaRisco(a);
  // Posição logo depois do erro do rival.
  const iErro = castigo.lances.findIndex((m) => m.erro);
  const posErro = joga(castigo.lances.slice(0, iErro + 1).map((m) => m.san).join(' '));

  el.append(marca(h('div.ab-ficha', {},
    h('a.ab-volta-txt', { href: '#/aberturas' }, 'Todas as aberturas'),
    h('header.ab-cabeca', {}, mini(joga(a.risco.apos), a.lado),
      h('div.ab-card-txt', {}, h('h1', {}, a.nome), h('p.muted', {}, `${LADO[a.lado]} · ${TIPO[a.tipo]} · ${NIVEL[a.nivel]}`), h('p.ab-ideia', {}, a.ideia))),
    h('div.ab-modos', {},
      h('a.btn.primary', { href: `${base}/aprender/${nova.id}` }, icon('livro'), 'Aprender'),
      h('a.btn', { href: `${base}/treinar` }, icon('alvo'), 'Treinar'),
      h('a.btn', { href: `${base}/jogar` }, icon('jogar'), 'Jogar')),
    h('div.ab-dois', {},
      h('section.card', {}, h('h3', {}, 'O que você dá'), h('p', {}, a.da)),
      h('section.card', {}, h('h3', {}, 'O que você ganha'), h('p', {}, a.ganha))),
    h('section.card', {}, h('h3', {}, 'Risco'), riscoTag(a.risco), h('p', {}, a.risco.texto),
      h('p.muted', {}, `Nota do Stockfish: ${notaTexto(cp)}. ${faixa(cp).nome} com os dois jogando certo.`)),
    h('section.card', {}, h('h3', {}, 'Plano depois da abertura'), lista(a.plano)),
    h('section.card', {}, h('h3', {}, 'O que o rival costuma jogar'),
      h('ul.ab-resp', {}, a.respostas.map((r) => h('li', {}, h('a', { href: `${base}/aprender/${r.l}` }, h('b', {}, `${r.n} `, lanceEl(r.san)), h('span', {}, r.t)))))),
    h('section.card.ab-lado', {}, mini(posErro, a.lado),
      h('div.ab-card-txt', {}, h('h3', {}, 'Erro comum do rival: ', lanceEl(castigo.lances[iErro].san)), h('p', {}, a.erro.texto),
        h('a.btn.small', { href: `${base}/aprender/${castigo.id}` }, 'Ver o castigo'))),
    a.cuidado && h('section.card.ab-lado.ab-cuidado', {}, mini(joga(a.cuidado.seq), a.lado),
      h('div.ab-card-txt', {}, h('h3', {}, 'Cuidado: não caia nesta'), h('p', {}, a.cuidado.texto))),
    h('section.card', {}, h('h3', {}, 'Linhas'),
      h('ul.ab-linhas', {}, a.linhas.map((l) => {
        const e = estado(l);
        return h('li', {}, h('div.grow', {}, h('b', {}, l.nome), h('p.muted', {}, l.resumo),
          h('div.ab-tags', {}, notaTag(notaLinha(l)), h('span.ab-tag', { class: venceu(e) ? 'r-ate' : '' }, quando(e)))),
        h('a.btn.small', { href: `${base}/${e ? 'treinar' : 'aprender'}/${l.id}`, 'aria-label': `${e ? 'Treinar' : 'Aprender'} ${l.nome}` }, e ? 'Treinar' : 'Aprender'));
      }))))));
}
