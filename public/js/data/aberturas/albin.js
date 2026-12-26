import { abertura } from './formato.js';

export default abertura({
  id: 'albin', nome: 'Contra-Gambito Albin', lado: 'b', tipo: 'gambito', primeiro: 'd4', nivel: 2,
  ideia: 'Contra o Gambito da Dama, dê o peão de e e ponha uma cunha em d4.',
  da: 'Um peão.',
  ganha: 'Um peão em d4 que atrapalha tudo no campo dele.',
  risco: { tipo: 'ate', ate: 1500, apos: 'd4 d5 c4 e5 dxe5 d4', texto: 'Pega muita gente de surpresa. Contra jogo certo, você fica um pouco pior, e o motor concorda.' },
  plano: ['Segure o peão de d4. Ele é sua força.', 'Cavalo de g8 vai a e7 e g6 para atacar e5.', 'Se ele jogar e3 cedo, dê xeque em b4.'],
  respostas: [
    { n: '4.', san: 'Nf3', t: 'A melhor. Depois g3.', l: 'g3' },
    { n: '4.', san: 'e3', t: 'Natural e ruim. Entra no truque de Lasker.', l: 'lasker' },
    { n: '4.', san: 'e4', t: 'Tenta segurar o centro.', l: 'e4' },
    { n: '3.', san: 'e3', t: 'Não aceita. Fica igual.', l: 'e3' },
  ],
  erro: { linha: 'lasker', texto: 'Ele bate em d4 com e3. Seu peão corre até g1 e vira cavalo com xeque.' },
  linhas: [
    { id: 'lasker', nome: 'Truque de Lasker', tag: 'erro', resumo: 'O peão vira cavalo no lance 7.', lances: `
      d4 | Ele ocupa o centro.
      d5 | Você também.
      c4 | Gambito da Dama. | c4d5
      e5 | Contra-gambito. Bate em d4. | e5d4
      dxe5 | Pega.
      d4 | A cunha. Tira c3 e e3 dele. | d4e3 d4c3
      e3 | Bate na cunha. Erro natural. | e3d4
      Bb4+ | Xeque primeiro. | b4e1
      Bd2 | Tampa e ataca o bispo. | d2b4
      dxe3 | Não troque! Ataque f2. | e3f2
      Bxb4? | Pega o bispo. Não viu o peão.
      exf2+ | Xeque de peão. | f2e1
      Ke2 | Se pegar em f2, perde a dama em d1.
      fxg1=N+ | Vira cavalo, não dama: assim é xeque. | g1e2
      Ke1 | Foge.
      Qh4+ | A dama entra. O rei dele está perdido. | h4e1` },
    { id: 'lasker2', nome: 'Ele evita o pior', resumo: 'Pega com o peão. Você recupera tudo.', lances: `
      = lasker 10
      fxe3 | O melhor para ele. Os peões ficam feios.
      Qh4+ | Xeque pela diagonal aberta. | h4e1
      g3 | Tampa e ataca a dama. | g3h4
      Qe4 | Ataca a torre de h1 e o peão de e3. | e4h1 e4e3
      Nf3 | Salva a torre.
      Qxe3+ | Peão de volta com xeque. | e3e1
      Qe2 | Oferece troca.
      Qxe2+ | Troque. Os peões dele são fracos.
      Bxe2 | Pega.
      Nc6 | Ataca e5. Jogo igual. | c6e5` },
    { id: 'g3', nome: 'A melhor defesa', resumo: 'Ele vai a g2. Você recupera e5.', lances: `
      = lasker 6
      Nf3 | Ataca d4. | f3d4
      Nc6 | Defende d4 e ataca e5. | c6e5
      g3 | Bispo para g2. | f1g2
      Nge7 | O cavalo vai a g6 atacar e5. | e7g6 g6e5
      Bg2 | Diagonal longa. | g2b7
      Ng6 | Dois em e5. | g6e5 c6e5
      O-O | Guarda o rei.
      Ngxe5 | Peão de volta. d4 segue vivo.
      Nxe5 | Troca.
      Nxe5 | Pega e ataca c4. | e5c4
      Nd2 | Defende c4.
      Be7 | Prepara o roque. Você lutou bem.` },
    { id: 'e4', nome: 'Peão em e4', resumo: 'Ele quer segurar tudo. Você quebra com g5.', lances: `
      = lasker 6
      e4 | Tenta firmar o centro.
      Nc6 | Ataca e5. | c6e5
      f4 | Segura e5.
      g5 | Quebre a corrente. Se f4 sair, e5 cai. | g5f4` },
    { id: 'e3', nome: 'Ele não aceita', resumo: 'Troca simples. Jogo igual.', lances: `
      = lasker 4
      e3 | Apoia d4.
      exd4 | Troca.
      exd4 | Pega.
      Nf6 | Peça para fora. Defende d5.
      Nc3 | Pressiona d5. | c3d5
      Bb4 | Crava o cavalo. | b4c3` },
    { id: 'cxd5', nome: 'Ele troca em d5', resumo: 'As damas saem. Seu jogo é fácil.', lances: `
      = lasker 4
      cxd5 | Troca o centro.
      Qxd5 | Pega e ataca d4. | d5d4
      dxe5 | Pega e oferece damas. | d1d5
      Qxd1+ | Troque. O rei dele perde o roque.
      Kxd1 | Pega com o rei.
      Nc6 | Ataca e5. O peão volta. | c6e5` },
  ],
});
