import { abertura } from './formato.js';

export default abertura({
  id: 'italiana', nome: 'Italiana', lado: 'w', tipo: 'abertura', primeiro: 'e4', nivel: 1,
  ideia: 'Bispo mira f7, a casa mais fraca do rival. Depois rei seguro e centro.',
  da: 'Nada. Você não entrega peão.',
  ganha: 'Peças ativas e rei seguro em poucos lances.',
  risco: { tipo: 'sempre', apos: 'e4 e5 Nf3 Nc6 Bc4', texto: 'Joga-se do iniciante ao mestre. A posição fica igual e sem susto.' },
  plano: ['Prepare d4 com o peão em c3.', 'Leve o cavalo de b1 para f1 e g3, perto do rei rival.', 'Guarde o bispo em b3. Ele é sua melhor peça.'],
  respostas: [
    { n: '3…', san: 'Bc5', t: 'A mais natural. Ele copia você.', l: 'principal' },
    { n: '3…', san: 'Nf6', t: 'Ataca seu peão de e4.', l: 'cavalos' },
    { n: '3…', san: 'h6', t: 'Medo do cavalo em g5. Perde tempo.', l: 'h6' },
    { n: '3…', san: 'Nd4', t: 'Armadilha. Não pegue o peão de e5.', l: 'truque' },
  ],
  erro: { linha: 'legal', texto: 'Ele crava seu cavalo com o bispo em g4 e acha que ele não pode sair. Pode: se ele pegar a dama, leva mate.' },
  cuidado: { seq: 'e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2', texto: 'O peão de e5 parece de graça, e f7 também. Pegou os dois? A dama entra em g2 e o mate vem logo.' },
  linhas: [
    { id: 'principal', nome: 'Jogo calmo', resumo: 'Ele copia. Você prepara d4 com calma.', lances: `
      e4 | Ocupa o centro. Abre caminho para bispo e dama.
      e5 | Ele quer o centro também.
      Nf3 | Cavalo sai e já ataca o peão de e5. | f3e5
      Nc6 | Defende o peão de e5. | c6e5
      Bc4 | O bispo mira f7. Só o rei defende essa casa. | c4f7
      Bc5 | Ele faz igual: mira f2. | c5f2
      c3 | Prepara d4. O cavalo dele perde a casa d4. | d2d4
      Nf6 | Ataca seu peão de e4. | f6e4
      d3 | Defende e4 e abre o bispo de c1.
      d6 | Segura e5 e abre o bispo dele.
      O-O | Rei seguro. A torre entra no jogo.
      O-O | Ele também guarda o rei.
      Re1 | A torre apoia e4. O cavalo de b1 vai poder passar por f1. | e1e4
      a6 | Dá uma casa de fuga para o bispo dele em a7.
      Bb3 | Guarda o bispo antes que o cavalo o ataque em a5. | b3f7
      Ba7 | O bispo dele também se guarda. Segue mirando f2. | a7f2
      h3 | Tira a casa g4 das peças dele.
      h6 | Ele faz o mesmo com g5.
      Nbd2 | Última peça parada sai. Próximo passo: f1 e g3. | d2f1 f1g3` },
    { id: 'cavalos', nome: 'Dois Cavalos', resumo: 'Ele ataca e4. Você defende e guarda o rei.', lances: `
      = principal 5
      Nf6 | Ataca seu peão de e4. | f6e4
      d3 | Defende e4. Simples e firme.
      Be7 | Prepara o roque. Não quer briga.
      O-O | Rei seguro primeiro.
      O-O | Ele também.
      Re1 | Mais defesa em e4. Agora d4 vem um dia.
      d6 | Firma o peão de e5.
      c3 | Prepara d4. Abre a casa c2 para o bispo. | d2d4
      h6 | Tira a casa g5 do seu cavalo.
      Nbd2 | Cavalo a caminho de f1 e g3. | d2f1 f1g3` },
    { id: 'h6', nome: 'Peão medroso em h6', resumo: 'Ele gasta um tempo. Você abre o centro.', lances: `
      = principal 5
      h6 | Ele teme o cavalo em g5. Mas não tirou peça nenhuma.
      d4 | Ele perdeu um tempo. Hora de abrir o centro.
      exd4 | Pega o peão.
      Nxd4 | Você pega de volta. O cavalo manda no centro.
      Nf6 | Ataca seu peão de e4. | f6e4
      Nc3 | Defende e4 e tira mais uma peça.
      Bb4 | Crava o cavalo. Quer pegar e4 depois. | b4c3 f6e4
      Nxc6 | Troca antes. Os peões dele ficam feios.
      bxc6 | Pega de volta e mira d5.
      e5 | Expulsa o cavalo que atacava você. | e5f6
      Qe7 | Crava seu peão de e5 contra o rei. | e7e5
      O-O | O rei sai da linha da dama. A cravada acabou.` },
    { id: 'truque', nome: 'Truque do cavalo em d4', tag: 'erro', resumo: 'Ele deixa e5 solto como isca. Você não morde.', lances: `
      = principal 5
      Nd4? | Isca. Se pegar e5, a dama vem para g5 e ataca cavalo e g2. | d8g5 g5g2
      Nxd4 | Troque o cavalo. A isca some.
      exd4 | O peão dele fica torto em d4.
      O-O | Rei seguro. Você já tem mais peças fora.
      Bc5? | Defende d4, mas esquece o bispo solto e f7. | c5d4
      Bxf7+ | Dá o bispo para puxar o rei. | d1h5
      Kxf7? | Pega. Agora a dama entra com xeque.
      Qh5+ | Xeque e ataque ao bispo de c5 ao mesmo tempo. | h5e8 h5c5
      g6 | Tampa o xeque e ataca sua dama. | g6h5
      Qxc5 | Pega o bispo de volta. Você tem um peão a mais e o rei dele está aberto.` },
    { id: 'legal', nome: 'Mate de Légal', tag: 'erro', resumo: 'Ele pega sua dama e leva mate.', lances: `
      = principal 5
      d6 | Segura e5. Abre o bispo de c8.
      Nc3 | Cavalo sai e mira d5. | c3d5
      Bg4 | Crava seu cavalo na dama. | g4d1
      h3 | Pergunta ao bispo: troca ou sai? | h3g4
      Bh5? | Ele mantém a cravada. Mas ninguém defende esse bispo.
      Nxe5 | O cavalo sai mesmo cravado! Abre a dama no bispo de h5. | d1h5 e5f7
      Bxd1? | Ele pega a dama. Não perguntou o que você queria.
      Bxf7+ | Xeque. O rei só tem uma casa.
      Ke7 | Único lance.
      Nd5# | Mate. Três peças pequenas ganham da dama.` },
    { id: 'legal2', nome: 'Légal: ele não morde', tag: 'erro', resumo: 'Ele pega o cavalo. Você ganha assim mesmo.', lances: `
      = legal 11
      Nxe5 | Ele não caiu. Pega o cavalo e olha seu bispo. Mas larga o bispo de h5. | e5c4
      Qxh5 | A dama pega o bispo que ficou solto.
      Nxc4 | Ele pega o seu bispo. Parece igual.
      Qb5+ | Xeque e ataque ao cavalo de c4 no mesmo lance. | b5e8 b5c4
      c6 | Tampa o xeque.
      Qxc4 | Você recupera a peça e fica com um peão a mais.` },
  ],
});
