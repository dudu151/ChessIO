// Treinar: o aluno joga de memória. O site sorteia a linha.
import { Chess } from '../../../vendor/chess.js';
import { h, fill } from '../../core/ui.js';
import { marca } from '../../core/glossario.js';
import { icon } from '../../core/icons.js';
import { play } from '../../core/sound.js';
import { getEngine, scoreValue } from '../../core/engine.js';
import { notaLinha } from '../../data/aberturas/index.js';
import { estado, venceu, treinou, quando, paraHoje } from './revisao.js';
import { mesa, fala, caixaRival, caixaMinha, lances, lanceEl, notaTag, espera } from './comum.js';

// Vencida primeiro, depois a que já viu, depois qualquer uma.
export function sorteia(a, menos, rnd = Math.random) {
  const grupos = [(l) => venceu(estado(l)), (l) => estado(l), () => true].map((f) => a.linhas.filter((l) => f(l)));
  const cheio = grupos.find((g) => g.some((l) => l !== menos)) || a.linhas;
  const livres = cheio.filter((l) => l !== menos);
  return livres[Math.floor(rnd() * livres.length)];
}

// fila: modo revisão. Senão treina a abertura 'a', na linha pedida ou sorteada.
export function treinar(el, { a, l, fila = false }) {
  if (fila) {
    const hoje = paraHoje();
    if (!hoje.length) return vazio(el);
    ({ a, l } = hoje[0]);
  }
  l ||= sorteia(a);
  const { board, painel, barra } = mesa(el, {
    titulo: fila ? `Revisão: ${a.nome}` : `Treino: ${a.nome}`, volta: fila ? '#/aberturas' : `#/aberturas/${a.id}`, lado: a.lado, onMove: meuLance,
  });
  let c; let i; let erros; let mostrou; let ultimo;
  let turno = 0;
  const cor = () => c.turn();

  comeca();

  function comeca() {
    c = new Chess(); i = 0; erros = 0; mostrou = false; ultimo = null;
    board.setFen(c.fen(), { animate: false, lastMove: null });
    board.clear();
    segue();
  }

  async function segue() {
    const meu = (turno += 1);
    barra(i / l.lances.length);
    if (i >= l.lances.length) return fim();
    mostrou = false;
    if (cor() !== a.lado) {
      board.setInteractive(null);
      if (ultimo) fill(painel, caixaMinha('Isso.', ultimo, 'certo'), lances(c.history()));
      await espera(i ? 1000 : 500);
      if (meu !== turno) return undefined;
      const m = c.move(l.lances[i].san);
      board.move(m.lan);
      i += 1;
      barra(i / l.lances.length);
    }
    board.clear();
    board.setInteractive(a.lado);
    desenha();
    return undefined;
  }

  function desenha(extra) {
    fill(painel,
      ultimo && caixaMinha('Isso.', ultimo, 'certo'),
      caixaRival(l.lances[i - 1]),
      extra || h('div.ab-pergunta', {}, h('b', {}, i ? 'O que ele quer? E o que você joga?' : 'Você começa. Qual o primeiro lance?')),
      lances(c.history()),
      !mostrou && h('div.row', {}, h('button.btn.small', { onclick: dica }, icon('alvo'), 'Dica')));
  }

  function dica() {
    erros += 1;
    mostrou = true;
    const m = new Chess(c.fen()).move(l.lances[i].san);
    board.mark([{ sq: m.from, kind: 'hint' }]);
    desenha(h('div.ab-pergunta', {}, h('b', {}, 'Dica: é a peça marcada.'), h('p', {}, 'Para onde ela vai?')));
  }

  function meuLance(m) {
    if (i >= l.lances.length || cor() !== a.lado) return false;
    const certo = l.lances[i];
    if (m.san !== certo.san) { errou(m, certo); return false; }
    c.move(m.san);
    i += 1;
    ultimo = certo;
    queueMicrotask(() => { board.clear(); segue(); });
    return true;
  }

  async function errou(m, certo) {
    const meu = turno;
    const fen = c.fen();
    if (!mostrou) erros += 1;
    mostrou = true;
    play('wrong');
    const bom = new Chess(fen).move(certo.san);
    board.arrows([{ from: bom.from, to: bom.to, kind: 'ok' }]);
    const motivo = h('p.muted', {}, 'Olhando o seu lance…');
    desenha(marca(h('div.ab-pergunta.errado', {}, h('b', {}, 'Aqui é ', lanceEl(certo.san)), h('p', {}, certo.why), motivo)));
    // O motor diz o que o rival faria contra o lance errado.
    try {
      const seu = new Chess(fen);
      const san = seu.move(m.san).san;
      const [x, y] = [await getEngine().analyse(seu.fen(), { depth: 11 }), await getEngine().analyse(bom.after, { depth: 11 })];
      if (meu !== turno || !motivo.isConnected) return;
      if (!x.lines.length || !y.lines.length) { motivo.remove(); return; }
      const perda = scoreValue(x.lines[0]) - scoreValue(y.lines[0]);
      if (perda < 45) fill(motivo, 'Seu lance ', lanceEl(san), ' também serve. Mas nesta linha treine o outro.');
      else {
        const r = seu.move({ from: x.bestmove.slice(0, 2), to: x.bestmove.slice(2, 4), promotion: x.bestmove[4] });
        fill(motivo, 'Depois de ', lanceEl(san), ' o rival joga ', lanceEl(r.san), perda > 150 ? ' e você perde muito.' : ' e fica melhor do que devia.');
      }
    } catch { motivo.remove(); }
  }

  function fim() {
    board.setInteractive(null);
    const xp = treinou(l, erros);
    play(erros ? 'right' : 'solved');
    const faltam = fila ? paraHoje().length : 0;
    fill(painel,
      fala(erros > 2 ? 'pensa' : 'feliz',
        h('b', {}, erros === 0 ? 'De memória, sem erro' : erros <= 2 ? 'Quase tudo certo' : 'Ainda não ficou na mão'),
        h('p', {}, `${l.nome}. ${erros ? `${erros} ${erros === 1 ? 'ajuda' : 'ajudas'}. ` : ''}+${xp} XP.`)),
      h('div.ab-tags', {}, notaTag(notaLinha(l)), h('span.ab-tag', {}, quando(estado(l)))),
      caixaMinha('Último lance:', l.lances.at(-1)),
      fila
        ? h('button.btn.primary.wide', { onclick: () => { turno += 1; board.destroy(); el.replaceChildren(); limpa = treinar(el, { fila: true }); } }, faltam ? `Próxima (${faltam})` : 'Terminar')
        : h('button.btn.primary.wide', { onclick: () => { l = sorteia(a, l); comeca(); } }, 'Outra linha'),
      h('button.btn.wide', { onclick: comeca }, 'Repetir esta'),
      h('a.btn.wide', { href: `#/aberturas/${a.id}/aprender/${l.id}` }, 'Rever com setas'),
      !fila && h('a.btn.wide', { href: `#/aberturas/${a.id}/jogar` }, 'Jogar contra a IA'));
  }

  let limpa = () => { turno += 1; board.destroy(); };
  return () => limpa?.();
}

function vazio(el) {
  el.append(h('div.empty', {}, fala('feliz', h('b', {}, 'Revisão em dia'), h('p', {}, 'Nada mais para hoje.')), h('a.btn.primary', { href: '#/aberturas' }, 'Ver aberturas')));
  return () => {};
}
