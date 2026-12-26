import { abertura } from './formato.js';

export default abertura({
  id: 'fegatello', nome: 'Contra o Fegatello', lado: 'b', tipo: 'defesa', primeiro: 'e4', nivel: 2,
  ideia: 'Ele põe cavalo em g5 e quer sacrificar em f7. Você fecha com d5 e ataca o bispo.',
  da: 'Um peão.',
  ganha: 'Tempos de sobra: ele mexe as mesmas peças várias vezes.',
  risco: { tipo: 'sempre', apos: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5', texto: 'Sabendo o cavalo em a5, você não tem medo. O motor diz: igual.' },
  plano: ['Cavalo em a5 tira o bispo de c4.', 'h6 e e4 expulsam o cavalo dele.', 'Tire bispos para c5 ou d6 e faça o roque.'],
  respostas: [
    { n: '6.', san: 'Bb5+', t: 'A melhor. Tampe com c6.', l: 'principal' },
    { n: '6.', san: 'd3', t: 'Guarda o bispo. Expulse o cavalo.', l: 'd3' },
    { n: '6.', san: 'Nxf7', t: 'Ele sacrifica do mesmo jeito. Agora não dá certo.', l: 'castigo' },
  ],
  erro: { linha: 'castigo', texto: 'Ele decorou o sacrifício em f7 e faz igual. Sem o bispo em c4, é só um cavalo a menos.' },
  cuidado: { seq: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+', texto: 'Este é o Fegatello. Pegar d5 com o cavalo chama o rei para o meio do tabuleiro. Não é o fim, mas é muito difícil.' },
  linhas: [
    { id: 'principal', nome: 'Xeque em b5', resumo: 'A linha certa dos dois lados.', lances: `
      e4 | Ele ocupa o centro.
      e5 | Você também.
      Nf3 | Ataca e5. | f3e5
      Nc6 | Defende e5.
      Bc4 | Mira f7. | c4f7
      Nf6 | Ataca e4. | f6e4
      Ng5 | Cavalo e bispo em f7. Ameaça garfo de dama e torre. | g5f7 c4f7
      d5 | Tampa a diagonal do bispo. | d5c4
      exd5 | Pega e ataca seu cavalo. | d5c6
      Na5 | Este é o lance. Tira o bispo da mira. | a5c4
      Bb5+ | Salva o bispo com xeque. | b5e8
      c6 | Tampa e ataca o bispo. | c6b5
      dxc6 | Pega.
      bxc6 | Pega e ataca o bispo outra vez. | c6b5
      Be2 | Recua.
      h6 | Expulsa o cavalo. | h6g5
      Nf3 | Recua.
      e4 | Expulsa de novo. | e4f3
      Ne5 | Tenta ficar no centro.
      Bd6 | Ataca o cavalo e prepara o roque. | d6e5` },
    { id: 'qf3', nome: 'Dama em f3', resumo: 'Ele ataca c6. Você desenvolve e deixa.', lances: `
      = principal 14
      Qf3 | Crava c6 na torre e ataca. | f3c6 f3a8
      Be7 | Não segure c6. Tire peças.
      Bxc6+ | Pega com xeque.
      Nxc6 | Pega.
      Qxc6+ | Pega. Dama longe de casa.
      Bd7 | Tampa atacando a dama. Você tem peças prontas para o ataque. | d7c6` },
    { id: 'bd3', nome: 'Bispo em d3', resumo: 'Ele guarda o cavalo. Você centraliza.', lances: `
      = principal 14
      Bd3 | Defende e4 e dá casas ao cavalo.
      Nd5 | Abre a dama no cavalo de g5. | d8g5 d5f4
      Nf3 | Recua atacando e5. | f3e5
      Bd6 | Defende e5.
      O-O | Guarda o rei.
      Nf4 | Cavalo forte. Ataca o bispo. | f4d3` },
    { id: 'd3', nome: 'Ele guarda com d3', resumo: 'Expulse e ganhe o par de bispos.', lances: `
      = principal 10
      d3 | Defende o bispo.
      h6 | Expulsa o cavalo. | h6g5
      Nf3 | Recua.
      e4 | Ataca o cavalo. | e4f3
      Qe2 | Crava o peão de e4. | e2e8
      Nxc4 | Troque o cavalo pelo bispo.
      dxc4 | Pega.
      Bc5 | Bispo ativo. Agora roque. | c5f2` },
    { id: 'castigo', nome: 'Sacrifício errado', tag: 'erro', resumo: 'Ele sacrifica por hábito. Pegue e agradeça.', lances: `
      = principal 10
      Nxf7? | Quer puxar o rei. Mas o bispo está atacado.
      Kxf7 | Pegue. Não há dama em f3 com xeque de verdade: seu cavalo de f6 tampa.
      d6+? | Xeque do bispo pela diagonal. | c4f7
      Nxc4 | Pegue o bispo também. Duas peças a mais.` },
    { id: 'bxd5', nome: 'Bispo pega d5', tag: 'erro', resumo: 'O cavalo de g5 fica solto.', lances: `
      = principal 8
      Bxd5? | Pega com o bispo.
      Nxd5 | Troque. Abre sua dama até g5. | d8g5
      exd5 | Pega.
      Qxg5 | Cavalo de graça. | g5g2` },
  ],
});
