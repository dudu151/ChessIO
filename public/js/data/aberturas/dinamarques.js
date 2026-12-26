import { abertura } from './formato.js';

export default abertura({
  id: 'dinamarques', nome: 'Gambito Dinamarquês', lado: 'w', tipo: 'gambito', primeiro: 'e4', nivel: 2,
  ideia: 'Dê dois peões para apontar dois bispos ao rei rival.',
  da: 'Dois peões.',
  ganha: 'Dois bispos em linhas abertas e muito ataque.',
  risco: { tipo: 'ate', ate: 1400, apos: 'e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2', texto: 'Quem não conhece sofre. Quem devolve um peão com d5 iguala. O motor prefere as pretas por pouco.' },
  plano: ['Bispos em c4 e b2 miram f7 e g7.', 'Faça o roque, para qualquer lado, e traga as torres.', 'Não troque damas sem motivo. Você deu peões, precisa de ataque.'],
  respostas: [
    { n: '5…', san: 'd5', t: 'A melhor. Devolve um peão e respira.', l: 'd5' },
    { n: '3…', san: 'd5', t: 'Recusa e abre o centro.', l: 'recusado' },
    { n: '5…', san: 'd6', t: 'Fecha e tenta segurar os dois peões.', l: 'd6' },
    { n: '3…', san: 'd3', t: 'Devolve o peão de outro jeito.', l: 'd3' },
  ],
  erro: { linha: 'castigo', texto: 'Ele sai com a dama cedo para pegar g2. Você sacrifica em f7 e o cavalo ganha a dama.' },
  linhas: [
    { id: 'd5', nome: 'A defesa certa', resumo: 'Ele devolve tudo. Fica igual.', lances: `
      e4 | Ocupa o centro.
      e5 | Ele também.
      d4 | Abre o centro. | d4e5
      exd4 | Pega.
      c3 | Oferece mais um. | c3d4
      dxc3 | Aceita.
      Bc4 | Bispo mira f7. | c4f7
      cxb2 | Pega o segundo peão e olha a torre. | b2a1
      Bxb2 | Segundo bispo mira g7. | b2g7
      d5 | Devolve um peão para tirar o bispo dali. | d5c4
      Bxd5 | Pega com o bispo.
      Nf6 | Ataca o bispo. | f6d5
      Bxf7+ | Dá o bispo para tirar o rei da defesa da dama.
      Kxf7 | Pega.
      Qxd8 | A dama dele ficou sem defesa.
      Bb4+ | Xeque descoberto: a torre dele mira sua dama. | b4e1 h8d8
      Qd2 | Tampa e devolve a dama. É a saída certa.
      Bxd2+ | Pega a dama.
      Nxd2 | Material igual. Final jogável para os dois.` },
    { id: 'd6', nome: 'Ele segura com d6', resumo: 'Dois peões a menos. Você tem mais peças fora.', lances: `
      = d5 9
      d6 | Fecha a casa e5 e se defende.
      Nf3 | Peça para fora. Sem pressa.
      Nc6 | Ele também.
      O-O | Rei seguro.
      Be6 | Quer trocar seu bispo bom. | e6c4
      Bxe6 | Troca e estraga os peões dele.
      fxe6 | Pega. e6 fica fraco.
      Qb3 | Ataca e6 e b7 juntos. | b3e6 b3b7` },
    { id: 'recusado', nome: 'Ele recusa com d5', resumo: 'Você fica com peças ativas e um peão isolado.', lances: `
      = d5 5
      d5 | Recusa e bate no centro. | d5e4
      exd5 | Pega.
      Qxd5 | Dama no centro. Dá para atacá-la.
      cxd4 | Pega o peão de volta.
      Nc6 | Ataca d4. | c6d4
      Nf3 | Defende d4.
      Bg4 | Crava o defensor. | g4d1
      Be2 | Desfaz a cravada.
      Nf6 | Mais uma peça.
      Nc3 | Sai atacando a dama. Tempo grátis. | c3d5
      Qa5 | Foge e crava o cavalo. | a5e1
      O-O | O rei sai da cravada.` },
    { id: 'd3', nome: 'Ele devolve com d3', resumo: 'Não pega c3. Você sai mais rápido.', lances: `
      = d5 5
      d3 | Não quer abrir linhas para você.
      Bxd3 | Pega e já tira o bispo.
      d6 | Abre o bispo dele.
      Nf3 | Peça para fora.
      Nf6 | Ele também. Olha e4.
      O-O | Rei seguro. Você tem mais espaço.` },
    { id: 'nf6', nome: 'Cavalo em f6', resumo: 'O peão e vira um martelo.', lances: `
      = d5 9
      Nf6 | Ataca e4. | f6e4
      e5 | Expulsa o cavalo. | e5f6
      d5 | Contra-ataca o bispo. | d5c4
      exf6 | Pega o cavalo.
      dxc4 | Pega o bispo.
      Qxd8+ | Troca. O rei dele perde o roque.
      Kxd8 | Pega.
      fxg7 | O peão ataca a torre. | g7h8
      Bb4+ | Xeque antes de salvar a torre. | b4e1
      Nc3 | Tampa e tira uma peça.
      Rg8 | Salva a torre e segura g7.
      O-O-O+ | Roque com xeque! A torre já entra na coluna aberta. | d1d8` },
    { id: 'castigo', nome: 'Dama gulosa', tag: 'erro', resumo: 'A dama dele sai cedo e não volta.', lances: `
      = d5 9
      Qg5? | Ataca g2 com a dama. | g5g2
      Nf3 | Ignora g2 e ataca a dama. | f3g5
      Qxg2? | Pega. A dama está sozinha no seu campo.
      Rg1 | Ataca a dama. | g1g2
      Qh3 | Uma das poucas casas livres.
      Bxf7+ | Dá o bispo para puxar o rei. | f3g5
      Kxf7? | Pega e cai no garfo.
      Ng5+ | Cavalo ataca rei e dama. A dama cai. | g5f7 g5h3` },
  ],
});
