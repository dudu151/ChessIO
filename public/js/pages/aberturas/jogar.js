// Jogar: o site segue as linhas enquanto dá. Depois é o bot.
import { Chess } from '../../../vendor/chess.js';
import { h, fill } from '../../core/ui.js';
import { marca } from '../../core/glossario.js';
import { icon } from '../../core/icons.js';
import { play } from '../../core/sound.js';
import { store } from '../../core/store.js';
import { addXp } from '../../core/progress.js';
import { getEngine, passTurnFen } from '../../core/engine.js';
import { chave, livro } from './linhas.js';
import { mesa, fala, lances, lista, espera } from './comum.js';

const limite = (n) => Math.min(3000, Math.max(200, Math.round(n / 50) * 50));

export function jogar(el, a) {
  const { board, painel } = mesa(el, { titulo: `Jogar: ${a.nome}`, volta: `#/aberturas/${a.id}`, lado: a.lado, onMove: meuLance });
  const mapa = livro(a);
  let elo = limite(store.get().elo.play);
  let jogo = null; // { c, livro, fim, frase }
  inicio();

  function inicio() {
    jogo = null;
    board.setInteractive(null);
    board.clear();
    board.setFen(new Chess().fen(), { animate: false, lastMove: null });
    const num = h('b.big', {}, elo);
    const faixa = h('input', { type: 'range', min: '200', max: '3000', step: '50', 'aria-label': 'Elo da IA' });
    faixa.value = String(elo);
    faixa.oninput = () => { elo = Number(faixa.value); num.textContent = elo; };
    fill(painel,
      fala('normal', h('b', {}, 'Teste na prática'), h('p', {}, 'Eu sigo a abertura enquanto você seguir. Depois jogo por conta própria.')),
      h('div.field', {}, h('span', {}, 'Força da IA'), num, faixa),
      h('button.btn.primary.wide', { onclick: comeca }, 'Começar'),
      h('p.muted', {}, 'Treino. Não mexe no seu Elo.'),
      marca(h('section.card', {}, h('h3', {}, 'Lembre do plano'), lista(a.plano))));
  }

  function comeca() {
    jogo = { c: new Chess(), livro: true, fim: false, frase: 'Comece como você treinou.' };
    board.setInteractive(a.lado);
    board.setFen(jogo.c.fen(), { animate: false, lastMove: null });
    desenha();
    if (a.lado === 'b') botJoga(jogo);
  }

  function desenha() {
    const minha = jogo.c.turn() === a.lado;
    fill(painel,
      fala(minha ? 'normal' : 'pensa', h('b', {}, minha ? 'Sua vez. O que o rival quer?' : 'Pensando…'), h('p', {}, jogo.frase)),
      h('div.ab-tags', {}, h('span.ab-tag', { class: jogo.livro ? 'n-melhor' : '' }, jogo.livro ? 'Dentro da linha' : 'Fora da linha'), h('span.ab-tag', {}, `IA ${elo}`)),
      lances(jogo.c.history()),
      h('div.row', {},
        h('button.btn.small', { disabled: !minha, onclick: ameaca }, icon('alvo'), 'O que ele quer?'),
        h('button.btn.small', { onclick: () => fim(0, 'Você parou a partida.') }, icon('bandeira'), 'Desistir')));
  }

  // Mostra o melhor lance do rival se fosse a vez dele.
  async function ameaca() {
    const g = jogo;
    const antes = g.c.fen();
    if (g.c.inCheck()) { g.frase = 'Seu rei está em xeque. Resolva isso primeiro.'; desenha(); return; }
    try {
      const r = await getEngine().analyse(passTurnFen(g.c), { depth: 10 });
      if (g !== jogo || g.fim || g.c.fen() !== antes || !r.bestmove) return;
      board.arrows([{ from: r.bestmove.slice(0, 2), to: r.bestmove.slice(2, 4), kind: 'threat' }]);
      g.frase = 'Se fosse a vez dele, ele jogaria a seta laranja.';
    } catch { if (g !== jogo || g.fim) return; g.frase = 'O motor não respondeu.'; }
    desenha();
  }

  function meuLance(m) {
    const g = jogo;
    if (!g || g.fim || g.c.turn() !== a.lado) return false;
    if (g.livro) {
      const sabe = mapa.get(chave(g.c.fen()));
      const na = sabe?.find((x) => x.san === m.san);
      if (na) g.frase = na.why;
      else sai(g, sabe ? 'Você saiu da linha. Tudo bem: centro, peças e rei seguro.' : null);
    } else g.frase = 'Antes de cada lance: xeque, captura, ameaça.';
    g.c.move(m.san);
    queueMicrotask(() => { board.clear(); if (g !== jogo) return; desenha(); if (!acabou()) botJoga(g); });
    return true;
  }

  function sai(g, frase) {
    g.livro = false;
    g.frase = frase || 'A linha acabou aqui. Agora siga o plano.';
  }

  async function botJoga(g) {
    try {
      const sabe = g.livro && mapa.get(chave(g.c.fen()));
      if (g.livro && !sabe) sai(g);
      const lance = sabe ? sabe[Math.floor(Math.random() * sabe.length)] : null;
      const [uci] = await Promise.all([lance ? new Chess(g.c.fen()).move(lance.san).lan : getEngine().botMove(g.c.fen(), elo), espera(500)]);
      if (g !== jogo || g.fim) return;
      const m = board.move(uci);
      g.c.move(m.san);
      if (lance) g.frase = lance.why;
      // O aluno está sozinho a partir daqui?
      if (g.livro && !mapa.has(chave(g.c.fen()))) sai(g);
      desenha();
      acabou();
    } catch (err) {
      if (g !== jogo) return;
      console.error(err);
      fim(null, 'O motor de xadrez não respondeu.');
    }
  }

  function acabou() {
    const { c } = jogo;
    if (!c.isGameOver()) return false;
    if (c.isCheckmate()) fim(c.turn() === a.lado ? 0 : 1, 'Xeque-mate.');
    else fim(0.5, c.isStalemate() ? 'Rei afogado.' : 'Empate.');
    return true;
  }

  function fim(pontos, frase) {
    const g = jogo;
    if (!g || g.fim) return;
    g.fim = true;
    board.setInteractive(null);
    const longa = g.c.history().length >= 20 || (pontos === 1 && !g.livro);
    const xp = pontos === null || !longa ? 0 : pontos === 1 ? 20 : 10;
    if (xp) addXp(xp, 'Partida de abertura');
    if (pontos !== null) play(pontos === 1 ? 'win' : 'end');
    fill(painel,
      fala(pontos === 1 ? 'feliz' : pontos ? 'normal' : 'triste', h('b', {}, pontos === 1 ? 'Você ganhou' : pontos === 0.5 ? 'Empate' : pontos === 0 ? 'Não foi desta vez' : 'Partida parada'), h('p', {}, `${frase}${xp ? ` +${xp} XP.` : ''}`)),
      lances(g.c.history()),
      h('button.btn.primary.wide', { onclick: inicio }, 'Jogar de novo'),
      h('a.btn.wide', { href: `#/aberturas/${a.id}/treinar` }, 'Treinar as linhas'));
  }

  return () => { jogo = null; board.destroy(); };
}
