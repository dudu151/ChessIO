// Aprender: passo a passo, com seta e porquê.
import { Chess } from '../../../vendor/chess.js';
import { h, fill } from '../../core/ui.js';
import { marca } from '../../core/glossario.js';
import { icon } from '../../core/icons.js';
import { play } from '../../core/sound.js';
import { notaLinha } from '../../data/aberturas/index.js';
import { aprendeu, quando, estado } from './revisao.js';
import { mesa, fala, caixaRival, caixaMinha, lances, lista, notaTag, espera } from './comum.js';

export function aprender(el, a, l) {
  const base = `#/aberturas/${a.id}`;
  const { board, painel, barra } = mesa(el, { titulo: `${a.nome}: ${l.nome}`, volta: base, lado: a.lado, onMove: meuLance });
  const passos = l.lances;
  const cor = (i) => (i % 2 ? 'b' : 'w');
  let i = 0;
  let turno = 0; // muda quando o aluno volta ou sai: cancela o que estava em espera
  let aviso = '';

  const chess = () => { const c = new Chess(); passos.slice(0, i).forEach((m) => c.move(m.san)); return c; };
  const setas = (m, kind) => (m?.setas || []).map((s) => ({ ...s, kind }));

  function vaiPara(n) {
    i = n;
    const c = chess();
    const ult = c.history({ verbose: true }).at(-1);
    board.setFen(c.fen(), { lastMove: ult ? [ult.from, ult.to] : null });
    segue();
  }

  async function segue() {
    const meu = (turno += 1);
    aviso = '';
    barra(i / passos.length);
    if (i >= passos.length) return fim();
    if (cor(i) !== a.lado) {
      board.setInteractive(null);
      await espera(i ? 900 : 500);
      if (meu !== turno) return undefined;
      board.move(new Chess(chess().fen()).move(passos[i].san).lan);
      i += 1;
      barra(i / passos.length);
    }
    board.setInteractive(a.lado);
    const m = passos[i];
    const alvo = chess().move(m.san);
    board.arrows([...setas(passos[i - 1], 'threat'), { from: alvo.from, to: alvo.to, kind: 'hint' }]);
    desenha();
    return undefined;
  }

  function desenha() {
    fill(painel,
      caixaRival(passos[i - 1]),
      caixaMinha('Sua vez:', passos[i]),
      h('p.muted', { 'aria-live': 'polite' }, aviso || (passos[i - 1]?.setas.length ? 'Seta azul: seu lance. Seta laranja: o que o rival quer.' : 'Faça o lance da seta azul.')),
      lances(passos.slice(0, i).map((m) => m.san)),
      h('div.row', {},
        h('button.btn.small', { disabled: i < 2, onclick: () => vaiPara(i - 2) }, 'Voltar um lance'),
        h('button.btn.small', { disabled: i < 2, onclick: () => vaiPara(0) }, icon('girar'), 'Do começo')));
  }

  function meuLance(m) {
    if (i >= passos.length || cor(i) !== a.lado) return false;
    if (m.san !== passos[i].san) {
      aviso = passos[i].san.includes('=N') && m.promotion ? 'Aqui escolha o cavalo.' : 'Quase. Siga a seta azul.';
      desenha();
      return false;
    }
    const feito = passos[i];
    i += 1;
    queueMicrotask(() => { board.arrows(setas(feito, 'ok')); segue(); });
    return true;
  }

  function fim() {
    board.setInteractive(null);
    const xp = aprendeu(l);
    play('right');
    const prox = a.linhas.find((x) => x !== l && !estado(x));
    fill(painel,
      fala('feliz', h('b', {}, xp ? 'Linha aprendida' : 'Linha vista de novo'), h('p', {}, l.resumo)),
      h('div.ab-tags', {}, notaTag(notaLinha(l)), h('span.ab-tag', {}, quando(estado(l)))),
      caixaMinha('Último lance:', passos.at(-1)),
      marca(h('section.card', {}, h('h3', {}, 'E agora?'), lista(a.plano))),
      h('a.btn.primary.wide', { href: `${base}/treinar/${l.id}` }, 'Treinar de memória'),
      prox && h('a.btn.wide', { href: `${base}/aprender/${prox.id}` }, `Próxima: ${prox.nome}`),
      h('button.btn.wide', { onclick: () => vaiPara(0) }, 'Ver de novo'));
  }

  segue();
  return () => { turno += 1; board.destroy(); };
}
