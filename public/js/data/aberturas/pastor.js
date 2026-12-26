import { abertura } from './formato.js';

export default abertura({
  id: 'pastor', nome: 'Contra o Mate Pastor', lado: 'b', tipo: 'defesa', primeiro: 'e4', nivel: 1,
  ideia: 'A dama dele sai cedo. Defenda f7 e ganhe tempo atacando a dama.',
  da: 'Nada.',
  ganha: 'Peças fora enquanto ele só mexe a dama.',
  risco: { tipo: 'sempre', apos: 'e4 e5 Qh5 Nc6', texto: 'Se você perguntar "o que ele quer?", o mate pastor não funciona nunca.' },
  plano: ['Veja sempre quem ataca f7.', 'Expulse a dama com peças e peões úteis.', 'Olhe a casa d4: o cavalo lá ataca dama e c2.'],
  respostas: [
    { n: '2.', san: 'Qh5', t: 'Ataca e5 e f7. Defenda e5 primeiro.', l: 'principal' },
    { n: '2.', san: 'Bc4', t: 'Mesmo plano em outra ordem.', l: 'bc4' },
  ],
  erro: { linha: 'castigo', texto: 'Ele insiste em f7 com a dama em b3. Seu cavalo pula em d4 e ataca a dama.' },
  cuidado: { seq: 'e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#', texto: 'O cavalo em f6 ataca a dama, mas não defende f7. É mate. Primeiro g6, depois o cavalo.' },
  linhas: [
    { id: 'principal', nome: 'Dama em h5', resumo: 'Defenda, expulse, desenvolva.', lances: `
      e4 | Ele abre o caminho da dama e do bispo.
      e5 | Você ocupa o centro.
      Qh5 | Ataca e5 e olha f7. | h5e5 h5f7
      Nc6 | Primeiro defende e5. | c6e5
      Bc4 | Agora são dois em f7. Ameaça mate! | h5f7 c4f7
      g6 | Tampa e expulsa a dama. | g6h5
      Qf3 | Mira f7 de novo. Outra ameaça de mate. | f3f7
      Nf6 | Tampa a coluna f e tira uma peça.
      Ne2 | Desiste do mate e tira peça.
      Bg7 | Bispo fora. O roque está pronto.
      Nbc3 | Quer d5, atacando f6. | c3d5
      d6 | Firma e5 e abre o bispo. | c8g4
      d3 | Abre o bispo dele.
      Bg4 | Ataca a dama. Mais um tempo. | g4f3
      Qg3 | A dama foge outra vez.
      Qd7 | Defende o bispo. Você tem mais peças fora.` },
    { id: 'castigo', nome: 'Ele insiste em b3', tag: 'erro', resumo: 'O cavalo em d4 ganha tudo.', lances: `
      = principal 8
      Qb3? | Dois em f7 por outro caminho. | b3f7 c4f7
      Nd4 | Não defende: ataca a dama. | d4b3
      Bxf7+ | Pega f7 com xeque para ganhar tempo.
      Ke7 | O rei sai. Bispo e dama dele estão atacados.
      Qc4 | A dama foge e defende o bispo. | c4f7
      b5 | Expulsa a defensora. O bispo de f7 cai. | b5c4 e7f7` },
    { id: 'g4', nome: 'Peão em g4', tag: 'erro', resumo: 'Ele quer chutar o cavalo de f6.', lances: `
      = principal 8
      g4? | Quer g5 para tirar o defensor e dar mate. | g4g5
      Nd4 | Ataca a dama e c2 antes. | d4f3 d4c2
      Qd1 | Volta para casa e defende c2.
      d5 | Bate no centro e no bispo. Só um bispo dele saiu. | d5c4 d5e4` },
    { id: 'd3', nome: 'Peão em d3', resumo: 'Ele se desenvolve devagar. Ataque a dama.', lances: `
      = principal 8
      d3 | Defende e4 e abre o bispo.
      Nd4 | Ataca a dama e c2. | d4f3 d4c2
      Qd1 | A dama volta. Três lances de dama para nada.
      d5 | O centro é seu. | d5c4 d5e4` },
    { id: 'bc4', nome: 'Bispo primeiro', resumo: 'Mesma ideia. Cavalo em f6 na hora certa.', lances: `
      = principal 2
      Bc4 | Mira f7. A dama vem depois. | c4f7
      Nc6 | Defende e5.
      Qf3 | Ameaça mate em f7. | f3f7
      Nf6 | Tampa a coluna f.
      Ne2 | Tira peça.
      Bc5 | Mira f2. | c5f2
      d3 | Abre o bispo dele.
      d6 | Abre o seu também.
      h3 | Tira g4 do seu bispo.
      O-O | Rei seguro. O perigo passou.` },
    { id: 'bc4h5', nome: 'Bispo e dama em h5', resumo: 'Outra ordem, mesma defesa.', lances: `
      = bc4 4
      Qh5 | Ameaça mate em f7. | h5f7
      g6 | Tampa e ataca a dama. | g6h5
      Qf3 | Mira f7 outra vez. | f3f7
      Nf6 | Tampa. Você já tirou dois cavalos.` },
  ],
});
