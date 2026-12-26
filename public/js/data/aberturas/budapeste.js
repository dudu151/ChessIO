import { abertura } from './formato.js';

export default abertura({
  id: 'budapeste', nome: 'Gambito Budapeste', lado: 'b', tipo: 'gambito', primeiro: 'd4', nivel: 2,
  ideia: 'Dê o peão de e e corra atrás dele com o cavalo em g4.',
  da: 'Um peão, que quase sempre volta.',
  ganha: 'Peças ativas e um mate escondido em d3.',
  risco: { tipo: 'ate', ate: 1800, apos: 'd4 Nf6 c4 e5', texto: 'Bom na prática. Você recupera o peão, mas ele fica com mais espaço. O motor prefere as brancas por pouco.' },
  plano: ['Recupere e5 com cavalos e dama em e7.', 'Bispo em b4 com xeque ou em c5 mirando f2.', 'Roque e depois d6.'],
  respostas: [
    { n: '4.', san: 'Bf4', t: 'Segura e5. Cuidado dele com d3.', l: 'bf4' },
    { n: '4.', san: 'Nf3', t: 'Tira peça e devolve o peão.', l: 'nf3' },
    { n: '4.', san: 'e4', t: 'Devolve e ganha espaço.', l: 'e4' },
    { n: '3.', san: 'd5', t: 'Não aceita. Bispo em c5.', l: 'd5' },
  ],
  erro: { linha: 'mate', texto: 'Ele ataca seu bispo com a3 e pega. O cavalo dá mate em d3, porque o peão de e2 está cravado.' },
  linhas: [
    { id: 'bf4', nome: 'Bispo em f4', resumo: 'A mais comum. Você cerca e5.', lances: `
      d4 | Ele ocupa o centro.
      Nf6 | Controla e4.
      c4 | Mais espaço.
      e5 | O gambito. Bate em d4. | e5d4
      dxe5 | Pega e ataca o cavalo. | e5f6
      Ng4 | Vai atrás do peão de e5. | g4e5
      Bf4 | Defende e5. | f4e5
      Nc6 | Mais um em e5. | c6e5
      Nf3 | Mais uma defesa.
      Bb4+ | Xeque para tirar as peças dele do lugar. | b4e1
      Nbd2 | Tampa.
      Qe7 | Terceiro ataque em e5. E mira o rei. | e7e5
      e3 | Abre o bispo e uma fuga para o rei.
      Ngxe5 | Peão de volta.
      Nxe5 | Troca.
      Nxe5 | Pega.
      Be2 | Prepara o roque.
      O-O | Guarda o rei.
      O-O | Ele também.
      d6 | Firma o cavalo e abre o bispo.` },
    { id: 'mate', nome: 'Mate em d3', tag: 'erro', resumo: 'Ele come o bispo e leva mate.', lances: `
      = bf4 12
      a3 | Ataca o bispo. | a3b4
      Ngxe5 | Deixe o bispo! Olhe d3. | e5d3
      axb4? | Pega sem perguntar o que você quer.
      Nd3# | Mate. O peão de e2 está cravado pela dama.` },
    { id: 'nf3', nome: 'Cavalo em f3', resumo: 'Ele devolve. Você mira f2.', lances: `
      = bf4 6
      Nf3 | Defende e5 e tira peça.
      Bc5 | Mira f2 junto com o cavalo. | c5f2 g4f2
      e3 | Fecha a diagonal.
      Nc6 | Ataca e5. | c6e5
      Be2 | Prepara o roque.
      O-O | Guarda o rei.
      O-O | Ele também.
      Ngxe5 | Peão de volta.
      Nxe5 | Troca.
      Nxe5 | Pega. Posição ativa.` },
    { id: 'e4', nome: 'Peão em e4', resumo: 'Ele devolve e avança. Você dobra os peões.', lances: `
      = bf4 6
      e4 | Larga e5 e ataca o centro. | d1g4
      Nxe5 | Peão de volta.
      f4 | Ataca o cavalo. | f4e5
      Nec6 | Recua para uma casa firme.
      Be3 | Peça para fora. Controla c5.
      Bb4+ | Xeque. | b4e1
      Nc3 | Tampa.
      Bxc3+ | Dobre os peões dele.
      bxc3 | Pega.
      Qe7 | Ataca e4. | e7e4
      Bd3 | Defende e4.
      Na6 | Vai a c5 atacar bispo e peão. | a6c5` },
    { id: 'd5', nome: 'Ele avança', resumo: 'Sem gambito. Seu bispo fica ótimo.', lances: `
      = bf4 4
      d5 | Não aceita.
      Bc5 | Bispo na melhor diagonal. | c5f2
      Nc3 | Peça para fora.
      d6 | Segura e5.
      e4 | Mais espaço.
      O-O | Rei seguro. Jogo bom.` },
    { id: 'castigo', nome: 'Dama gulosa em g7', tag: 'erro', resumo: 'A dama dele cai na armadilha.', lances: `
      = bf4 6
      Qd4 | Dama cedo para segurar e5. | d4e5
      d6 | Abra linhas. | d6e5
      exd6 | Pega.
      Bxd6 | Tira peça. g7 é isca. | d6h2
      Qxg7? | Pega e ataca a torre. | g7h8
      Be5 | Ataca a dama, salva a torre e mira b2. | e5g7 e5b2` },
  ],
});
