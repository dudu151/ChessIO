import { abertura } from './formato.js';

export default abertura({
  id: 'stafford', nome: 'Gambito Stafford', lado: 'b', tipo: 'gambito', primeiro: 'e4', nivel: 2,
  ideia: 'Dê um peão e encha o tabuleiro de armadilhas contra f2.',
  da: 'Um peão do centro, sem volta.',
  ganha: 'Linhas abertas para os bispos e muitos truques.',
  risco: { tipo: 'armadilha', apos: 'e4 e5 Nf3 Nf6 Nxe5 Nc6', texto: 'É armadilha. Se o rival souber, você fica perdendo. Use em partida rápida, não para subir de verdade.' },
  plano: ['Bispo em c5 e cavalo em g4 miram f2.', 'Peão em h5 apoia o cavalo e abre a torre.', 'Se ele não cair, complique. Trocar peças ajuda ele.'],
  respostas: [
    { n: '5.', san: 'd3', t: 'A melhor. Depois bispo em e2.', l: 'sabe' },
    { n: '5.', san: 'Nc3', t: 'Natural. Cuidado com h3 depois.', l: 'nc3' },
    { n: '5.', san: 'e5', t: 'Ataca seu cavalo. Costuma dar errado para ele.', l: 'e5' },
  ],
  erro: { linha: 'mate', texto: 'Ele crava seu cavalo com o bispo em g5. Você deixa a dama e dá mate com três peças pequenas.' },
  linhas: [
    { id: 'mate', nome: 'Dama por mate', tag: 'erro', resumo: 'O truque mais famoso do Stafford.', lances: `
      e4 | Ele ocupa o centro.
      e5 | Você também.
      Nf3 | Ataca e5. | f3e5
      Nf6 | Não defende. Ataca e4. | f6e4
      Nxe5 | Pega o peão.
      Nc6!? | O Stafford. O motor não gosta: o peão não volta. | c6e5
      Nxc6 | Troca.
      dxc6 | Abre a dama e o bispo de c8 de uma vez.
      d3 | Defende e4.
      Bc5 | Mira f2. | c5f2
      Bg5? | Crava o cavalo na dama. Parece forte. | g5d8
      Nxe4 | O cavalo sai mesmo assim! | e4f2 c5f2
      Bxd8? | Pega a dama sem perguntar o porquê.
      Bxf2+ | Xeque. Só uma casa. | f2e1
      Ke2 | Único lance.
      Bg4# | Mate. Dois bispos e um cavalo.` },
    { id: 'mate2', nome: 'Ele não pega a dama', tag: 'erro', resumo: 'Pega o cavalo. A dama dele cai.', lances: `
      = mate 12
      dxe4 | Pega o cavalo em vez da dama.
      Bxf2+ | Puxa o rei para longe da dama dele. | d8d1
      Kxf2 | Pega.
      Qxd1 | A dama dele ficou sem defesa.` },
    { id: 'sabe', nome: 'O rival sabe', resumo: 'A verdade: ele se defende e fica melhor.', lances: `
      = mate 10
      Be2 | Certo. Tira g4 do seu cavalo. | e2g4
      h5!? | Prepara cavalo em g4 com apoio. Aposta alta. | f6g4
      c3 | Prepara d4 para fechar seu bispo. | d3d4
      Ng4 | Olha f2. | g4f2
      d4 | Ataca o bispo e fecha a diagonal. | d4c5
      Bd6 | Muda de mira: h2.  | d6h2
      h3 | Pergunta ao cavalo. | h3g4
      Qh4 | Segura o ataque em f2. Você está perdendo, mas ele ainda precisa achar lances. | h4f2` },
    { id: 'roque', nome: 'Ele faz o roque cedo', tag: 'erro', resumo: 'A coluna h abre em cima do rei.', lances: `
      = sabe 12
      O-O? | Rei entra na mira.
      Ng4 | Olha h2 e f2. | g4h2 g4f2
      h3 | Ataca o cavalo. | h3g4
      Qd6 | Ignora. Mira h2. | d6h2
      hxg4? | Pega o cavalo e abre a coluna h.
      hxg4 | Agora torre e dama miram h2. O mate vem. | h8h1 d6h2` },
    { id: 'nc3', nome: 'Bispo em c4', tag: 'erro', resumo: 'Ele joga lances normais e cai.', lances: `
      = mate 8
      Nc3 | Defende e4.
      Bc5 | Mira f2. | c5f2
      Bc4? | Normal, mas solta g4. | c4f7
      Ng4 | Dois em f2. | g4f2 c5f2
      O-O? | Parece defender f2.
      Qh4 | Três peças: h2 e f2 caem. | h4h2 h4f2
      h3 | Tampa h2.
      Bxf2+ | Entra com xeque. | f2g1
      Rxf2 | Pega.
      Qxf2+ | Torre na mão e rei exposto.` },
    { id: 'e5', nome: 'Peão em e5', tag: 'erro', resumo: 'Ele chuta o cavalo e a dama dele cai.', lances: `
      = mate 8
      e5 | Ataca o cavalo. | e5f6
      Ne4!? | Vai para o centro. Aposta: o motor prefere d5. | e4f2
      d3? | Ataca o cavalo. É a isca. | d3e4
      Bc5 | Deixa o cavalo! Mira f2. | c5f2
      dxe4? | Pega.
      Bxf2+ | Puxa o rei. | d8d1
      Kxf2 | Se for a e2, bispo em g4 dá xeque e ganha a dama também.
      Qxd1 | Dama ganha.` },
  ],
});
