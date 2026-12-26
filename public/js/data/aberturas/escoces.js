import { abertura } from './formato.js';

export default abertura({
  id: 'escoces', nome: 'Gambito Escocês', lado: 'w', tipo: 'gambito', primeiro: 'e4', nivel: 1,
  ideia: 'Abra o centro já no lance 3 e, em vez de pegar o peão de volta, ponha uma peça no jogo.',
  da: 'Um peão por alguns lances.',
  ganha: 'Um lance a mais de desenvolvimento e linhas abertas.',
  risco: { tipo: 'sempre', apos: 'e4 e5 Nf3 Nc6 d4 exd4 Bc4', texto: 'Quase sempre você recupera o peão. Contra a melhor defesa fica igual.' },
  plano: ['Empurre e5 quando o cavalo dele for para f6.', 'Faça o roque antes de caçar peão.', 'Procure f7: bispo, dama e cavalo podem mirar lá.'],
  respostas: [
    { n: '4…', san: 'Nf6', t: 'A melhor. Ataca e4.', l: 'nf6' },
    { n: '4…', san: 'Bc5', t: 'Defende d4. Vai para a Italiana aberta.', l: 'bc5' },
    { n: '4…', san: 'Bb4+', t: 'Xeque que ajuda você a sair com as peças.', l: 'castigo' },
  ],
  erro: { linha: 'castigo', texto: 'Ele come peões com o rei no meio. Um xeque na coluna do rei abre tudo.' },
  linhas: [
    { id: 'nf6', nome: 'Cavalo em f6', resumo: 'A defesa certa. Você recupera o peão.', lances: `
      e4 | Ocupa o centro.
      e5 | Ele também.
      Nf3 | Ataca e5. | f3e5
      Nc6 | Defende e5.
      d4 | Abre o centro já. | d4e5
      exd4 | Pega o peão.
      Bc4 | Não pega de volta. Tira o bispo e mira f7. | c4f7
      Nf6 | Ataca e4. | f6e4
      e5 | Expulsa o cavalo. | e5f6
      d5 | Contra-ataca o bispo em vez de fugir. | d5c4
      Bb5 | Salva o bispo e crava o cavalo de c6. | b5e8
      Ne4 | O cavalo acha uma casa forte.
      Nxd4 | Peão recuperado. Agora são dois ataques em c6. | d4c6 b5c6
      Bd7 | Desfaz a cravada.
      Bxc6 | Troca e estraga os peões dele.
      bxc6 | Pega de volta e segura d5.
      O-O | Rei seguro.
      Bc5 | Mira d4 e f2. | c5d4
      Be3 | Defende d4. Depois vem f3 para tirar o cavalo. | f2f3` },
    { id: 'nf6b', nome: 'Cavalo em f6 e bispo em c5', resumo: 'Ele ataca d4 e f2. Você defende e troca.', lances: `
      = nf6 13
      Bc5 | Bate em d4 e olha f2. | c5d4 e4f2
      Be3 | Defende d4 e tampa a linha até f2.
      O-O | Guarda o rei. Deixa c6 fraco.
      Nxc6 | Troca enquanto dá.
      bxc6 | Pega e ataca seu bispo. | c6b5
      Bxc5 | Pega o bispo dele primeiro.
      Nxc5 | Ele pega de volta. Seu bispo segue atacado.
      Bxc6 | Come o peão e ataca a torre. | c6a8` },
    { id: 'bc5', nome: 'Bispo em c5', resumo: 'Ele segura d4. Você constrói o centro.', lances: `
      = nf6 7
      Bc5 | Defende o peão de d4.
      c3 | Ataca d4 outra vez. | c3d4
      Nf6 | Ataca e4. | f6e4
      e5 | Expulsa o cavalo. | e5f6
      d5 | Ataca seu bispo. | d5c4
      Bb5 | Salva e crava. | b5e8
      Ne4 | Casa forte. Olha f2. | e4f2
      cxd4 | Peão de volta e bispo atacado. | d4c5
      Bb6 | Recua olhando d4. | b6d4
      Nc3 | Tira peça e questiona o cavalo de e4. | c3e4
      O-O | Guarda o rei.
      Be3 | Firma d4. Falta só o roque.` },
    { id: 'golpe', nome: 'Golpe em f7', resumo: 'Ele pega c3 e deixa o bispo de c5 solto.', lances: `
      = bc5 9
      dxc3? | Pega outro peão. O bispo de c5 ficou sem defesa.
      Bxf7+ | Dá o bispo para puxar o rei. | d1d5
      Kxf7 | Pega o bispo.
      Qd5+ | Xeque e ataque ao bispo de c5. | d5f7 d5c5
      Ke8 | Foge.
      Qh5+ | Mais um xeque. Força uma fraqueza. | h5e8
      g6 | Tampa. As casas escuras ficam fracas. | g6h5
      Qxc5 | Bispo de volta. O rei dele não faz mais roque.` },
    { id: 'castigo', nome: 'Peões demais', tag: 'erro', resumo: 'Ele come três peões e esquece o rei.', lances: `
      = nf6 7
      Bb4+ | Xeque. Quer trocar peças. | b4e1
      c3 | Tampa e ataca o bispo. | c3b4
      dxc3 | Pega.
      O-O | Rei seguro. Você já está pronto, ele não.
      cxb2 | Mais um peão. Quer a torre de a1. | b2a1
      Bxb2 | O bispo entra mirando g7. | b2g7
      Nf6 | Tampa a diagonal.
      e5 | Bate no cavalo. | e5f6
      d5? | Tenta contra-atacar. Agora a coluna do rei abre. | d5c4
      exf6 | Pega o cavalo.
      dxc4 | Pega o bispo.
      Qe2+ | Xeque na coluna aberta. | e2e8
      Be6 | Tampa.
      Rd1 | A torre entra atacando a dama. | d1d8
      Bd6 | Tampa outra vez.
      fxg7 | Come o peão e ataca a torre de h8. | g7h8` },
  ],
});
