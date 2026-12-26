import { abertura } from './formato.js';

export default abertura({
  id: 'englund', nome: 'Gambito Englund', lado: 'b', tipo: 'gambito', primeiro: 'd4', nivel: 1,
  ideia: 'Dê o peão de e e saia com a dama em busca de um truque em b2.',
  da: 'Um peão e uma dama cedo demais.',
  ganha: 'Uma armadilha que dá mate em 8 lances.',
  risco: { tipo: 'armadilha', apos: 'd4 e5', texto: 'É armadilha. Contra quem sabe, você fica pior desde o lance 1. Aprenda para se divertir e para saber se defender.' },
  plano: ['Dama em e7 e depois b4 com xeque.', 'Se o truque falhar, tire as peças rápido.', 'Não fique passeando com a dama.'],
  respostas: [
    { n: '4.', san: 'Bf4', t: 'Defende e5. É o que você quer.', l: 'mate' },
    { n: '4.', san: 'Nc3', t: 'Melhor. Devolve o peão e ataca.', l: 'nc3' },
    { n: '4.', san: 'Qd5', t: 'Defende e5 com a dama. Bata com f6.', l: 'qd5' },
    { n: '2.', san: 'e3', t: 'Não aceita. Fica igual.', l: 'e3' },
  ],
  erro: { linha: 'mate', texto: 'Ele defende a torre com o bispo em c3. O bispo fica cravado e sua dama dá mate em c1.' },
  linhas: [
    { id: 'mate', nome: 'O truque', tag: 'erro', resumo: 'Mate em c1 no lance 8.', lances: `
      d4 | Ele ocupa o centro.
      e5!? | O Englund. O motor não gosta: é um peão dado. | e5d4
      dxe5 | Pega.
      Nc6 | Ataca e5. | c6e5
      Nf3 | Defende e5. | f3e5
      Qe7 | Ataca e5 de novo. Tem outro plano: b4. | e7e5 e7b4
      Bf4 | Defende e5. Mas deixa b2 sem dono. | f4e5
      Qb4+ | Xeque com ataque a b2 e f4. | b4e1 b4b2 b4f4
      Bd2 | Tampa e ataca a dama. | d2b4
      Qxb2 | Pega b2 e olha a torre. | b2a1
      Bc3? | Defende a torre e ataca a dama. Parece perfeito. | c3b2
      Bb4 | Crava o bispo no rei. | b4e1
      Qd2? | Defende c3 e tampa o rei.
      Bxc3 | Troca.
      Qxc3 | A dama larga c1. Olhe a primeira linha.
      Qc1# | Mate. Ninguém defende c1.` },
    { id: 'sabe', nome: 'O rival sabe', resumo: 'Ele joga cavalo em c3. Você sofre.', lances: `
      = mate 10
      Nc3 | A resposta certa. Defende tudo e quer d5. | c3d5
      Bb4 | Crava o cavalo. | b4c3
      Rb1 | Ataca a dama. | b1b2
      Qa3 | A dama foge.
      Nd5 | Ataca o bispo e c7. Você está perdendo. | d5b4 d5c7
      Bxd2+ | Troque o bispo com xeque.
      Qxd2 | Pega.
      Kd8 | Defende c7 com o rei. Feio, mas é o que há.` },
    { id: 'nc3', nome: 'Cavalo em c3', resumo: 'Ele devolve o peão e fica com espaço.', lances: `
      = mate 6
      Nc3 | Tira peça. Não liga para e5. | c3d5
      Nxe5 | Peão de volta.
      Nd5 | Ataca a dama e c7. | d5e7 d5c7
      Nxf3+ | Troca com xeque antes. | f3e1
      gxf3 | Pega.
      Qd8 | A dama volta e defende c7. Você está um pouco pior.` },
    { id: 'qd5', nome: 'Dama em d5', resumo: 'Ele se agarra ao peão. Você tira as peças.', lances: `
      = mate 6
      Qd5 | Defende e5 com a dama. | d5e5
      f6 | Ofereça mais um para abrir linhas. | f6e5
      exf6 | Pega.
      Nxf6 | Pega de volta atacando a dama. | f6d5
      Qb3 | Foge.
      d5 | Centro e bispo livre. Você tem jogo pelo peão.` },
    { id: 'e3', nome: 'Ele não aceita', resumo: 'Sem gambito. Igual.', lances: `
      = mate 2
      e3 | Defende d4. Muito tímido.
      exd4 | Troca.
      exd4 | Pega.
      d5 | Centro igual para os dois.
      Nf3 | Peça para fora.
      Nf6 | Você também.
      Bd3 | Mira h7. | d3h7
      Bd6 | Mira h2. Falta o roque. | d6h2` },
    { id: 'd5', nome: 'Ele avança para d5', resumo: 'Ele passa. Você fica com as casas escuras.', lances: `
      = mate 2
      d5 | Avança e deixa seu peão em paz.
      Bc5 | O bispo ganha uma ótima diagonal. | c5f2
      e4 | Apoia d5.
      d6 | Segura e5 e abre o bispo.
      Nf3 | Peça para fora.
      Nf6 | Ataca e4. | f6e4` },
  ],
});
