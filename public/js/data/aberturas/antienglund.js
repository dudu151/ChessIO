import { abertura } from './formato.js';

export default abertura({
  id: 'antienglund', nome: 'Contra o Englund', lado: 'w', tipo: 'defesa', primeiro: 'd4', nivel: 1,
  ideia: 'Pegue o peão e lembre de um lance só: cavalo em c3, nunca bispo em c3.',
  da: 'Nada.',
  ganha: 'Um peão ou muito tempo contra a dama dele.',
  risco: { tipo: 'sempre', apos: 'd4 e5 dxe5', texto: 'Você já sai melhor. Só não pode cair no truque de b2.' },
  plano: ['Defenda e5 enquanto for fácil.', 'Quando a dama dele sair, ataque com cavalos.', 'A casa c7 é o alvo: cavalo em d5 ou b5.'],
  respostas: [
    { n: '2…', san: 'Nc6', t: 'O Englund normal. Depois vem dama em e7.', l: 'principal' },
    { n: '3…', san: 'Nge7', t: 'Quer g6 para pegar e5.', l: 'nge7' },
    { n: '2…', san: 'd6', t: 'Dá o peão por desenvolvimento.', l: 'd6' },
  ],
  erro: { linha: 'castigo', texto: 'Ele pega b2 e recua a dama para a3. O cavalo entra em b5 e c7.' },
  cuidado: { seq: 'd4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Bc3 Bb4', texto: 'Bispo em c3 parece ganhar a dama. Mas ele fica cravado e você leva mate em c1.' },
  linhas: [
    { id: 'principal', nome: 'Dama em b2', resumo: 'Ele faz tudo certo e ainda fica mal.', lances: `
      d4 | Ocupa o centro.
      e5 | O Englund. Dá um peão por truques. | e5d4
      dxe5 | Pegue. É bom.
      Nc6 | Ataca e5. | c6e5
      Nf3 | Defende e5.
      Qe7 | Ataca e5. E quer b4 com xeque. | e7e5 e7b4
      Bf4 | Defende e5. Você já sabe o truque dele.
      Qb4+ | Xeque, com b2 e f4 atacados. | b4b2 b4f4
      Bd2 | Tampa e ataca a dama. | d2b4
      Qxb2 | Pega b2 e quer a torre. | b2a1
      Nc3 | O lance que importa. Defende a torre e quer d5. | c3d5 a1b1
      Bb4 | Crava o cavalo. | b4c3
      Rb1 | Ataca a dama e o bispo atrás dela. | b1b2
      Qa3 | Foge e defende o bispo.
      Rb3 | Ataca a dama de novo. | b3a3
      Qa5 | Foge.
      e4 | Centro e bispo de f1 livre. | f1c4
      Nge7 | Tenta o roque.
      a3 | Pergunta ao bispo. Ele tem que trocar. | a3b4` },
    { id: 'castigo', nome: 'Dama recua cedo', tag: 'erro', resumo: 'O cavalo entra em c7.', lances: `
      = principal 11
      Qa3? | Foge antes de ser atacada. Deixa b5.
      Nb5 | Ataca a dama e c7. | b5a3 b5c7
      Qc5 | Foge. Mas o próprio cavalo de c6 tampa a defesa de c7.
      Nxc7+ | Garfo: rei e torre. | c7e8 c7a8
      Kd8 | O rei foge. A torre fica.
      Nxa8 | Torre inteira.` },
    { id: 'nb4', nome: 'Cavalo em b4', tag: 'erro', resumo: 'Ele ataca c2. Você defende atacando.', lances: `
      = principal 11
      Nb4? | Dama e cavalo miram c2. | b4c2 b2c2
      Nd4 | Defende c2 e quer b5. | d4b5
      c6 | Tira b5 dos seus cavalos.
      e4 | Abre o bispo. A dama dele está quase presa. | f1c4` },
    { id: 'g5', nome: 'Peão em g5', tag: 'erro', resumo: 'Ele ataca o bispo com peão solto.', lances: `
      = principal 7
      g5? | Ataca o bispo. Quer g7 depois. | g5f4
      Bxg5 | O peão não tem defesa. E a dama está atacada. | g5e7` },
    { id: 'd6', nome: 'Peão em d6', resumo: 'Ele dá um peão para tirar peças.', lances: `
      = principal 3
      d6 | Oferece o peão para abrir linhas. | d6e5
      exd6 | Pegue.
      Bxd6 | Bispo ativo. | d6h2
      Nf3 | Tira peça e protege h2.
      Nf6 | Ele também.
      Bg5 | Crava o cavalo. | g5d8
      h6 | Pergunta ao bispo. | h6g5
      Bh4 | Mantém a cravada. Você tem um peão a mais. | h4d8` },
    { id: 'nge7', nome: 'Cavalo em e7', resumo: 'Ele quer g6. Você entra em d5.', lances: `
      = principal 5
      Nge7 | Vai a g6 atacar e5. | e7g6
      Nc3 | Tira peça e olha d5. | c3d5
      Ng6 | Ataca e5 com dois. | g6e5 c6e5
      Bg5 | Ataca a dama. | g5d8
      Be7 | Tampa.
      Bxe7 | Troque.
      Qxe7 | Pega.
      Nd5 | Ataca a dama e c7. | d5e7 d5c7` },
  ],
});
