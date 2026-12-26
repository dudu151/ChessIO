import { abertura } from './formato.js';

export default abertura({
  id: 'rei', nome: 'Gambito do Rei', lado: 'w', tipo: 'gambito', primeiro: 'e4', nivel: 3,
  ideia: 'Dê o peão de f para tirar o peão dele do centro e abrir a coluna f.',
  da: 'Um peão e um pouco da segurança do seu rei.',
  ganha: 'Centro com d4 e a coluna f apontada para f7.',
  risco: { tipo: 'ate', ate: 1600, apos: 'e4 e5 f4', texto: 'Ataque divertido, mas seu rei também fica aberto. O motor prefere as pretas por pouco.' },
  plano: ['Jogue d4 e recupere o peão de f4.', 'Abra a coluna f para a torre.', 'Olhe a diagonal de h4 até seu rei antes de cada lance.'],
  respostas: [
    { n: '2…', san: 'exf4', t: 'Aceita. Costuma segurar o peão com g5.', l: 'g5' },
    { n: '2…', san: 'd5', t: 'Contra-gambito. Ele devolve na hora.', l: 'falkbeer' },
    { n: '2…', san: 'Bc5', t: 'Recusa e impede seu roque.', l: 'recusado' },
  ],
  erro: { linha: 'castigo', texto: 'Ele defende g5 com o peão de h. Você troca duas vezes e a torre de h8 fica de graça.' },
  cuidado: { seq: 'e4 e5 f4 Bc5 fxe5 Qh4+', texto: 'Contra bispo em c5, não pegue e5 no lance 3. A dama em h4 dá xeque e ganha a torre ou o jogo.' },
  linhas: [
    { id: 'g5', nome: 'Ele segura com g5', resumo: 'A linha clássica. Você quebra a cadeia com h4.', lances: `
      e4 | Ocupa o centro.
      e5 | Ele também.
      f4!? | O gambito. Quer tirar o peão de e5 do centro. | f4e5
      exf4 | Aceita. Agora a dama pode ir a h4. | d8h4
      Nf3 | Impede a dama em h4. Sempre veja esse xeque. | f3h4
      g5 | Protege f4 e quer g4. | g5g4
      h4 | Quebra a cadeia antes que ela firme. | h4g5
      g4 | Ataca o cavalo. | g4f3
      Ne5 | Cavalo ativo. Ataca g4 e f7. | e5g4 e5f7
      Nf6 | Defende g4 e ataca e4. | f6e4
      d4 | Centro e bispo de c1 aberto para f4. | c1f4
      d6 | Expulsa o cavalo. | d6e5
      Nd3 | Recua atacando f4. | d3f4
      Nxe4 | Pega o peão do centro.
      Bxf4 | Você pega f4. Ele tem um peão a mais e o rei aberto.` },
    { id: 'd5', nome: 'Defesa moderna', resumo: 'Ele devolve o peão e abre o jogo.', lances: `
      = g5 5
      d5 | Devolve o peão para tirar as peças rápido. | d5e4
      exd5 | Pega.
      Nf6 | Quer recuperar d5 com o cavalo. | f6d5
      Bc4 | Tira o bispo e defende d5. | c4d5
      Nxd5 | Pega o peão.
      O-O | Rei seguro e torre na coluna f.
      Be7 | Prepara o roque.
      d4 | Centro e ataque em f4. | c1f4
      O-O | Guarda o rei.
      Bxd5 | Tira o defensor de f4.
      Qxd5 | Pega de volta. A dama fica exposta.
      Bxf4 | Peão recuperado. Jogo igual e ativo.` },
    { id: 'd6', nome: 'Defesa com d6', resumo: 'Ele prepara g5 e bispo em h6.', lances: `
      = g5 5
      d6 | Tira a casa e5 do seu cavalo.
      d4 | Centro inteiro seu. Ataca f4. | c1f4
      g5 | Defende f4.
      h4 | Quebra a cadeia antes de ela firmar. | h4g5
      g4 | Ataca o cavalo. | g4f3
      Ng1 | Parece feio, mas g4 e f4 ficaram fracos. | g1e2
      Bh6 | Defende f4.
      Nc3 | Peça para fora. Depois cavalo em e2 ataca f4. | g1e2 e2f4` },
    { id: 'recusado', nome: 'Gambito recusado', resumo: 'Ele mira g1. Você faz um centro grande.', lances: `
      = g5 3
      Bc5 | Não aceita. O bispo impede seu roque. | c5g1
      Nf3 | Agora sim e5 está atacado de verdade. | f3e5
      d6 | Defende e5.
      c3 | Prepara d4 para fechar a diagonal. | d2d4
      Nf6 | Ataca e4. | f6e4
      d4 | Bate no bispo. | d4c5
      exd4 | Troca.
      cxd4 | Centro enorme.
      Bb6 | Recua olhando d4.
      Nc3 | Defende e4.
      O-O | Guarda o rei.
      e5 | Avança e expulsa o cavalo que defendia o rei. | e5f6` },
    { id: 'falkbeer', nome: 'Contra-gambito Falkbeer', resumo: 'Ele quer te apertar com o peão em e4.', lances: `
      = g5 3
      d5 | Contra-gambito. Bate em e4. | d5e4
      exd5 | Pega esse, não o de e5.
      e4 | O peão aperta e tira f3 do cavalo. | e4f3
      d3 | Ataca o peão chato na hora. | d3e4
      Nf6 | Defende e4.
      dxe4 | Troca.
      Nxe4 | Cavalo forte. Olha f2. | e4f2
      Nf3 | Impede a dama em h4. | f3h4
      Bc5 | Mais um em f2. | c5f2 e4f2
      Qe2 | Defende f2 e crava o cavalo no rei. | e2e8
      Bf5 | Defende o cavalo.
      Nc3 | Ataca o cavalo cravado mais uma vez. | c3e4` },
    { id: 'castigo', nome: 'Torre de graça', tag: 'erro', resumo: 'Ele defende g5 com o peão errado.', lances: `
      = g5 7
      h6? | Defende g5, mas o peão de h fica preso à torre. | h6g5
      hxg5 | Troca e abre a coluna h.
      hxg5? | Pega de volta sem olhar a torre.
      Rxh8 | A torre dele estava sem defesa. Torre inteira a mais.` },
  ],
});
