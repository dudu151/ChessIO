// O básico: cartões por assunto e lições curtas em que o aluno mexe a peça.
import { store } from '../core/store.js';
import { addXp } from '../core/progress.js';
import { h, svg, fill, bar } from '../core/ui.js';
import { icon, sagaz } from '../core/icons.js';
import { cena } from '../core/cenario.js';
import { glyph } from '../core/pieces.js';
import { Board } from '../core/board.js';
import { play } from '../core/sound.js';
import { marca } from '../core/glossario.js';
import { SECOES, LICOES, XP, denovo, estado, estrelas, faltam, licaoDe, media, motivo, podeMover, proibido, proxima, toma } from '../data/basico.js';

const salvos = () => store.get().basico || {};
const NOME = { p: 'O peão', n: 'O cavalo', b: 'O bispo', r: 'A torre', q: 'A dama', k: 'O rei' };
const PECA = { torre: 'r', bispo: 'b', dama: 'q', rei: 'k', cavalo: 'n', peao: 'p' };

// Desenhos desta página. Traço na cor do texto.
const RISCO = {
  captura: '<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
  protecao: '<path d="M12 3 20 6v5.5c0 4.7-3.2 7.8-8 9.5-4.8-1.7-8-4.8-8-9.5V6Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  combate: '<path d="M4 4 16 16M20 4 8 16M13.5 18.5l5-5M10.5 18.5l-5-5M17 17l3 3M7 17l-3 3"/>',
  xeque: '<path d="M4 8 8 12 12 5l4 7 4-4-1.5 9h-13Z"/><path d="M5.5 20.5h13"/>',
  sair: '<path d="M13 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7M10 12h11M17 7.5l4.5 4.5-4.5 4.5"/>',
  mate: '<path d="M6 21V4M6 4.5h12l-3 4 3 4H6"/>',
  arrumar: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M12 3.5v17M3.5 12h17"/>',
  roque: '<path d="M4 8.5h14M14 4.5l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>',
  'en-passant': '<circle cx="7" cy="16.5" r="3.5"/><path d="M10 13 19 4M12.5 4H19v6.5M16 20h5"/>',
  promocao: '<path d="M12 21V11M8 15l4-4 4 4M5 3.5l2.5 3L12 3l4.5 3.5 2.5-3V9H5Z"/>',
  afogado: '<path d="M12 3v7M9 6h6M3 14c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 19c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
  valor: '<path d="M12 4v16M7 20h10M4 7h16M4 7l-2.5 6h5ZM20 7l-2.5 6h5Z"/>',
  ganhar: '<path d="M12 21v-7M12 14 5 6M12 14l7-8M5 11V5.5h5.5M19 11V5.5h-5.5"/>',
  rival: '<path d="M2 12c3-5 6.5-7 10-7s7 2 10 7c-3 5-6.5 7-10 7s-7-2-10-7Z"/><circle cx="12" cy="12" r="3"/>',
};
const desenho = (id) => (PECA[id] ? glyph(PECA[id]) : svg(`<svg class="bs-risco" viewBox="0 0 24 24" aria-hidden="true">${RISCO[id]}</svg>`));
const tres = (n) => h('span.bs-stars', { role: 'img', 'aria-label': `${n} de 3 estrelas` }, [1, 2, 3].map((i) => { const x = icon('estrela'); if (i <= n) x.classList.add('on'); return x; }));

export default function mount(el, { params, nav }) {
  const licao = licaoDe(params[0]);
  return licao ? aula(el, licao, nav) : lista(el);
}

// ---- cartões ----

function lista(el) {
  const s = salvos();
  const prox = proxima(s);
  const feitas = LICOES.filter((l) => s[l.id]?.doneAt).length;
  const cartao = (l) => {
    const e = estado(l, s[l.id]);
    const agora = l === prox;
    return h('a.bs-card', { href: `#/basico/${l.id}`, class: `${e.nome}${agora ? ' prox' : ''}`, 'data-id': l.id },
      h('span.bs-ico.tile.k-peao', {}, desenho(l.id)),
      h('span.bs-txt', {}, h('b', {}, l.nome), h('span', {}, l.linha)),
      h('span.bs-est', {}, e.nome === 'feita' ? tres(e.stars)
        : e.nome === 'andamento' ? h('span.bs-tag', {}, `${e.feitos} de ${l.niveis.length}`)
          : agora ? h('span.bs-tag', {}, feitas ? 'Próxima' : 'Comece aqui') : h('span.bs-nova', {}, 'Nova')));
  };
  el.append(h('div.bs-lista', {},
    h('header.bs-topo.capa', {}, h('div', {}, h('h1', {}, 'O básico'),
      h('p.muted', {}, 'Lições curtas. Em todas, quem mexe a peça é você.'),
      h('div.bs-total', {}, bar(feitas / LICOES.length, { label: 'Lições do básico' }), h('b', {}, `${feitas}/${LICOES.length}`))), cena('escola')),
    SECOES.map((x) => h('section', {}, h('div.bs-sec', {}, h('h2', {}, x.nome), h('p.muted', {}, x.texto)), h('div.bs-grid', {}, x.licoes.map(cartao))))));
}

// ---- lição ----

function aula(el, licao, nav) {
  const total = licao.niveis.length;
  const comeco = salvos()[licao.id];
  let i = comeco?.doneAt ? 0 : licao.niveis.findIndex((_, k) => !comeco?.niveis?.[k]);
  if (i < 0) i = 0;
  let nivel;
  let usados = 0;
  let erros = 0;
  let falta = []; // alvos que ainda faltam
  let passo = 0; // índice em nivel.lances
  let vez = 0; // muda a cada nível ou recomeço: resposta velha não mexe no tabuleiro novo
  let relogio = 0;

  const caixa = h('div.board-box');
  const pontos = h('div.bs-pontos');
  const painel = h('div.panel');
  const conta = h('span');
  const quadro = h('div.bs-aula', {},
    h('header.bs-cab', {}, h('a.bs-volta', { href: '#/basico', 'aria-label': 'Voltar para o básico' }, icon('fechar')), h('h1', {}, licao.nome), pontos),
    h('div.play', {}, caixa, painel));
  el.append(quadro);

  const board = new Board(caixa, { fen: licao.niveis[i].fen, onMove: jogou, onIllegal: naoPode });
  const camada = h('div.bs-alvos', { 'aria-hidden': 'true' });
  board.el.insertBefore(camada, board.pcLayer); // debaixo das peças
  abre(i);
  return () => { vez += 1; clearTimeout(relogio); board.destroy(); };

  function depois(ms, fn) {
    const minha = vez;
    clearTimeout(relogio);
    relogio = setTimeout(() => { if (minha === vez) fn(); }, ms);
  }

  function abre(n) {
    i = n;
    nivel = licao.niveis[i];
    erros = 0;
    recomeca();
  }

  function recomeca() {
    vez += 1;
    clearTimeout(relogio);
    usados = erros;
    passo = 0;
    falta = nivel.modo === 'alvos' ? [...nivel.alvos] : [];
    board.clear();
    board.setInteractive(null);
    board.setFen(nivel.fen, { animate: false, lastMove: null });
    desenhaAlvos();
    desenhaPontos();
    fala('normal', nivel.fala);
    if (nivel.antes) depois(550, () => { board.move(nivel.antes); depois(350, () => board.setInteractive('w')); });
    else board.setInteractive('w');
  }

  function desenhaPontos() {
    const niveis = salvos()[licao.id]?.niveis || [];
    fill(pontos, licao.niveis.map((_, k) => h('button', {
      class: niveis[k] ? 'ok' : '', 'aria-current': k === i ? 'step' : null, 'aria-label': `Nível ${k + 1}${niveis[k] ? ', feito' : ''}`,
      disabled: k !== i && !niveis[k] && k > 0 && !niveis[k - 1], onclick: () => abre(k),
    }, String(k + 1))));
  }

  // Estrela onde falta chegar. Peça preta já é o próprio alvo. Nas casas, a sombra da peça.
  function desenhaAlvos() {
    const naCasa = (sq, kid, cls) => h('i', { class: cls, 'data-alvo': sq, style: { left: `${'abcdefgh'.indexOf(sq[0]) * 12.5}%`, top: `${(8 - sq[1]) * 12.5}%` } }, kid);
    if (nivel.modo === 'casas') {
      const fora = faltam(nivel, board.chess.fen());
      fill(camada, fora.map((x) => naCasa(x.slice(1), glyph(x[0].toLowerCase()), 'sombra')));
      board.mark(nivel.casas.filter((x) => !fora.includes(x)).map((x) => ({ sq: x.slice(1), kind: 'ok' })));
    } else fill(camada, falta.filter((sq) => !board.chess.get(sq)).map((sq) => naCasa(sq, icon('estrela'), 'estrela')));
  }

  function placar() {
    const acabou = usados > nivel.meta;
    fill(conta, h('span', { class: acabou ? 'passou' : '' }, 'Lances ', h('b', {}, String(usados))), h('span', {}, 'Meta ', h('b', {}, String(nivel.meta))), tres(estrelas(usados, nivel.meta)));
  }

  function fala(humor, texto, { titulo, cls = '', botoes } = {}) {
    placar();
    conta.className = 'bs-conta';
    fill(painel,
      h('div.coach-row', { class: cls }, sagaz(humor), marca(h('div.bubble', { 'aria-live': 'polite' }, titulo && h('b', {}, titulo), h('p', {}, texto)))),
      conta,
      h('div.row.bs-acoes', {}, botoes || h('button.btn', { onclick: recomeca }, icon('girar'), 'Recomeçar')));
  }

  function naoPode(from, to) {
    // Alvo do dedo errado em casa vazia também conta como dúvida: explica, sem gastar lance.
    const texto = proibido(nivel, board.chess.fen(), from, to);
    if (texto) fala('pensa', texto, { titulo: 'Esse não pode', cls: 'aviso' });
  }

  function errou(texto) {
    erros += 1;
    usados = Math.max(usados, erros);
    placar();
    board.setInteractive(null);
    play('wrong');
    const b = h('button.btn.primary.wide', { onclick: recomeca }, icon('girar'), 'Tentar de novo');
    fala('triste', texto, { titulo: 'Ainda não', cls: 'ruim', botoes: b });
    b.focus({ preventScroll: true });
  }

  function jogou(info) {
    const p = board.chess.get(info.from);
    if (nivel.modo !== 'lance' && !podeMover(licao, p.type)) {
      fala('pensa', 'Este peão fica parado. Mova a outra peça.', { titulo: 'Esse não', cls: 'aviso' });
      return false;
    }
    usados += 1;
    placar();
    board.setInteractive(null);
    // O tabuleiro joga logo depois desta função.
    const minha = vez;
    queueMicrotask(() => { if (minha === vez) (nivel.modo === 'lance' ? confere : anda)(info); });
    return true;
  }

  // Alvos e casas: brancas jogam sempre.
  function anda({ to }) {
    const fen = board.chess.fen();
    if (nivel.modo === 'alvos') {
      const come = toma(fen, to);
      if (come) {
        const minha = board.chess.get(to).type;
        depois(480, () => {
          board.move(come.lan);
          depois(420, () => errou(`${NOME[come.piece]} tomou ${NOME[minha].toLowerCase()}. A casa ${to} estava atacada.`));
        });
        return;
      }
      if (falta.includes(to)) {
        falta = falta.filter((x) => x !== to);
        const sinal = camada.querySelector(`[data-alvo="${to}"]`);
        sinal?.classList.add('pego');
      }
    }
    board.setFen(denovo(fen));
    if (nivel.modo === 'casas') desenhaAlvos();
    const fim = nivel.modo === 'casas' ? !faltam(nivel, fen).length : !falta.length;
    if (fim) depois(380, venceu);
    else board.setInteractive('w');
  }

  // Posição de partida: lance certo segue, lance errado mostra o castigo.
  function confere({ from, to, uci }) {
    if (nivel.lances[passo].includes(uci)) {
      board.mark([{ sq: to, kind: 'ok' }]);
      const resposta = nivel.lances[passo + 1];
      if (!resposta) { depois(420, venceu); return; }
      depois(650, () => {
        board.clear();
        board.move(resposta);
        passo += 2;
        fala('feliz', 'Boa! Agora termine.');
        depois(320, () => board.setInteractive('w'));
      });
      return;
    }
    const m = board.chess.history({ verbose: true }).at(-1);
    const x = motivo(licao, nivel, m, passo / 2);
    depois(480, () => {
      if (x.lance) board.move(x.lance);
      else board.mark([{ sq: from, kind: 'bad' }, { sq: to, kind: 'bad' }]);
      depois(x.lance ? 380 : 0, () => errou(x.texto));
    });
  }

  function venceu() {
    const ganhou = estrelas(usados, nivel.meta);
    const antes = salvos()[licao.id];
    store.update((s) => {
      s.basico ??= {};
      const d = (s.basico[licao.id] ??= { niveis: [] });
      for (let k = d.niveis.length; k < i; k += 1) d.niveis[k] = 0; // sem buraco no salvo
      d.niveis[i] = Math.max(ganhou, d.niveis[i] || 0);
      if (licao.niveis.every((_, k) => d.niveis[k])) {
        d.stars = Math.max(media(d.niveis), d.stars || 0);
        d.doneAt ??= new Date().toISOString();
      }
    });
    const d = salvos()[licao.id];
    const agora = !!d.doneAt && !antes?.doneAt;
    board.setInteractive(null);
    desenhaPontos();
    const ultimo = i === total - 1;
    // Lição nova: vai para o primeiro nível que falta. Repetida: segue a fila.
    const falta1 = licao.niveis.findIndex((_, k) => !d.niveis[k]);
    const segue = falta1 >= 0 ? falta1 : i + 1;
    const acaba = agora || (ultimo && falta1 < 0);
    if (!acaba) play('right');
    const b = h('button.btn.primary', { onclick: () => (acaba ? fim(d) : abre(segue)) }, acaba ? 'Terminar' : 'Continuar');
    const refaz = ganhou < 3 && h('button.btn', { onclick: () => abre(i) }, icon('girar'), 'Fazer melhor');
    fala('feliz', nivel.bom || (ganhou === 3 ? 'Na meta. Nenhum lance a mais.' : usados - erros > nivel.meta ? `Você chegou. Dá para fazer em ${nivel.meta}.` : 'Agora sim.'),
      { titulo: ganhou === 3 ? 'Muito bem!' : 'Conseguiu!', cls: 'bom', botoes: [b, refaz] });
    b.focus({ preventScroll: true });
    if (agora) addXp(XP, 'Básico'); // só na primeira vez
  }

  function fim(d) {
    vez += 1;
    play('lesson');
    const prox = LICOES[LICOES.indexOf(licao) + 1];
    const b = h('button.btn.primary.wide', { onclick: () => nav(prox ? `basico/${prox.id}` : 'basico') }, prox ? `Próxima lição: ${prox.nome}` : 'Ver todas as lições');
    quadro.classList.add('acabou');
    fill(quadro, h('div.bs-fim', {}, sagaz('feliz'), h('h1', {}, `${licao.nome}: feita!`), tres(d.stars),
      h('p.muted', {}, d.stars === 3 ? 'Três estrelas. Perfeito.' : 'Refaça quando quiser para ganhar mais estrelas.'),
      h('div.bs-fim-bot', {}, b, h('div.row', {}, h('a.btn', { href: '#/basico' }, 'Todas as lições'),
        h('button.btn', { onclick: () => { el.replaceChildren(); troca(); } }, icon('girar'), 'Refazer')))));
    b.focus({ preventScroll: true });
  }

  // Refazer: monta de novo no mesmo lugar.
  function troca() {
    fill(quadro, h('header.bs-cab', {}, h('a.bs-volta', { href: '#/basico', 'aria-label': 'Voltar para o básico' }, icon('fechar')), h('h1', {}, licao.nome), pontos),
      h('div.play', {}, caixa, painel));
    quadro.classList.remove('acabou');
    el.append(quadro);
    abre(0);
  }
}
