// Peças de tela usadas por todas as partes de Aberturas.
import { h, fill, bar } from '../../core/ui.js';
import { icon, sagaz } from '../../core/icons.js';
import { glyph, pieceSvg } from '../../core/pieces.js';
import { Board } from '../../core/board.js';
import { store } from '../../core/store.js';
import { whenNear } from '../../core/perto.js';
import { marca } from '../../core/glossario.js';
import { faixa } from '../../data/aberturas/index.js';
import { porExtenso } from './linhas.js';

export const NIVEL = ['', 'Fácil', 'Médio', 'Difícil'];
export const LADO = { w: 'Brancas', b: 'Pretas' };
export const TIPO = { gambito: 'Gambito', abertura: 'Abertura', defesa: 'Defesa' };
export const espera = (ms) => new Promise((r) => { setTimeout(r, ms); });

// Lance com desenho no lugar da letra: serve em qualquer língua.
export function lanceEl(san) {
  const peca = /^[NBRQK]/.test(san);
  return h('span.ab-lance', {}, h('span', { 'aria-hidden': 'true' }, peca && glyph(san[0].toLowerCase()), peca ? san.slice(1) : san), h('span.sr', {}, porExtenso(san)));
}

// Tabuleiro parado e leve, só para ver.
export function mini(chess, lado = 'w') {
  const el = h('div.mini-board.ab-mini', { 'data-board': store.get().prefs.board, 'aria-hidden': 'true' });
  desenhaMini(el, chess, lado);
  return el;
}

// Igual, mas só desenha ao chegar perto da tela. posicao: função, para nem fazer a conta antes.
export function miniPerto(posicao, lado) {
  const el = h('div.mini-board.ab-mini', { 'data-board': store.get().prefs.board, 'aria-hidden': 'true' });
  return whenNear(el, () => desenhaMini(el, posicao(), lado));
}

function desenhaMini(el, chess, lado) {
  const { pieces } = store.get().prefs;
  let casas = chess.board().flat();
  if (lado === 'b') casas = casas.reverse();
  fill(el, casas.map((p, i) => h('i', { class: (Math.floor(i / 8) + i) % 2 ? 'dark' : '' }, p && pieceSvg(p.color + p.type, pieces))));
}

export const riscoNome = ({ tipo, ate }) => ({ sempre: 'Bom em qualquer nível', ate: `Bom até uns ${ate} de Elo`, armadilha: 'Armadilha: perde se o rival souber' })[tipo];
export const riscoTag = (r) => h('span.ab-tag', { class: `r-${r.tipo}` }, riscoNome(r));

export function notaTexto(cp) {
  if (Math.abs(cp) > 9000) return cp > 0 ? 'Mate' : 'Mate do rival';
  const n = (Math.round(cp / 10) / 10).toFixed(1).replace('.', ',').replace(/^-0,0$/, '0,0');
  return cp > 0 && n !== '0,0' ? `+${n}` : n.replace('-', '−');
}
export function notaTag(cp) {
  const f = faixa(cp);
  const mate = cp > 9000;
  return h('span.ab-tag', { class: `n-${f.id}`, title: 'Nota do Stockfish, em peões, do seu lado' }, mate ? 'Mate' : `${f.nome} (${notaTexto(cp)})`);
}

export const lista = (itens) => h('ul.ab-lista', {}, itens.map((t) => h('li', {}, t)));

// Fala da Sagaz com título e texto.
export const fala = (humor, ...kids) => h('div.coach-row', {}, sagaz(humor), marca(h('div.bubble', { 'aria-live': 'polite' }, kids)));

// Caixa com o último lance do rival e o motivo dele.
export const caixaRival = (m) => m && marca(h('div.ab-rival', { class: m.erro ? 'erro' : '' },
  h('b', {}, 'O rival jogou ', lanceEl(m.san), m.erro && h('span.ab-tag.n-ganha', {}, 'Erro dele')), h('p', {}, m.why)));

export const caixaMinha = (titulo, m, cls = '') => marca(h('div.ab-meu', { class: cls },
  h('b', {}, `${titulo} `, lanceEl(m.san), m.aposta && h('span.ab-tag.n-pior', {}, 'Aposta')), h('p', {}, m.why)));

// Lances já jogados, em linha.
export function lances(sans) {
  const out = [];
  sans.forEach((s, i) => { if (i % 2 === 0) out.push(h('span.muted', {}, `${i / 2 + 1}.`)); out.push(lanceEl(s)); });
  const el = h('div.ab-lances', { 'aria-label': 'Lances jogados', role: 'group', tabindex: '0' }, out.length ? out : h('span.muted', {}, 'Nenhum lance ainda'));
  requestAnimationFrame(() => { el.scrollTop = el.scrollHeight; });
  return el;
}

// Tabuleiro de um lado, painel do outro, barra em cima.
export function mesa(el, { titulo, volta, lado, onMove }) {
  const topo = h('div.ab-topo');
  const box = h('div.board-box');
  const painel = h('div.panel');
  el.append(h('div.ab-mesa', {}, topo, h('div.play', {}, box, painel)));
  const board = new Board(box, { orientation: lado, onMove });
  const barra = (pct) => fill(topo, h('a.ab-volta', { href: volta, 'aria-label': 'Voltar' }, icon('fechar')), h('h1', {}, titulo), pct != null && bar(pct, { color: 'var(--ok)' }));
  barra(null);
  return { board, painel, barra };
}
