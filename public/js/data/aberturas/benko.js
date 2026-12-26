import { abertura } from './formato.js';

export default abertura({
  id: 'benko', nome: 'Gambito Benko', lado: 'b', tipo: 'gambito', primeiro: 'd4', nivel: 3,
  ideia: 'Dê o peão de b para abrir as colunas a e b para suas torres.',
  da: 'Um peão, para o jogo todo.',
  ganha: 'Pressão longa em a2 e b2.',
  risco: { tipo: 'ate', ate: 2000, apos: 'd4 Nf6 c4 c5 d5 b5', texto: 'Gambito sério, de plano longo. O motor prefere as brancas por um pouco. Pede paciência.' },
  plano: ['Bispo em g7, na diagonal longa.', 'Torres nas colunas a e b.', 'Não tenha pressa. A pressão dura até o final.'],
  respostas: [
    { n: '4.', san: 'cxb5', t: 'Aceita. Continue com a6.', l: 'aceito' },
    { n: '5.', san: 'b6', t: 'Devolve o peão para fechar as linhas.', l: 'b6' },
    { n: '4.', san: 'Nf3', t: 'Recusa. Avance para b4.', l: 'recusado' },
    { n: '3.', san: 'dxc5', t: 'Pega em c5. Você recupera.', l: 'dxc5' },
  ],
  erro: { linha: 'castigo', texto: 'Ele tenta segurar o peão de c5 com b4 e a3. A coluna a abre e a torre dele cai.' },
  linhas: [
    { id: 'aceito', nome: 'Aceito', resumo: 'O Benko de verdade. Pressão nas colunas.', lances: `
      d4 | Ele ocupa o centro.
      Nf6 | Controla e4. | f6e4
      c4 | Mais espaço.
      c5 | Bate em d4. | c5d4
      d5 | Avança e ganha espaço.
      b5 | O gambito. Bate em c4, que apoia d5. | b5c4
      cxb5 | Aceita.
      a6 | Ofereça mais. Quer abrir as colunas. | a6b5
      bxa6 | Pega tudo.
      g6 | Sem pressa. Bispo para g7. | f8g7
      Nc3 | Quer e4. | e2e4
      Bxa6 | Pega de volta e segura f1. | a6f1
      e4 | Centro grande.
      Bxf1 | Troca. O rei dele perde o roque.
      Kxf1 | Pega com o rei.
      d6 | Segura e5.
      Nf3 | Peça para fora.
      Bg7 | Diagonal longa até b2. | g7b2
      g3 | Casa para o rei em g2.
      O-O | Guarda o rei.
      Kg2 | O rei dele também se guarda.
      Nbd7 | Apoia c5. Depois torres em a8 e b8. | f8b8 a8a2` },
    { id: 'b6', nome: 'Ele devolve com b6', resumo: 'Fecha as linhas. Você abre pelo centro.', lances: `
      = aceito 8
      b6 | Devolve para não abrir a coluna a.
      e6 | Bate em d5 antes de pegar b6. | e6d5
      Nc3 | Defende d5.
      exd5 | Troca.
      Nxd5 | Pega.
      Nxd5 | Troca o cavalo forte dele.
      Qxd5 | Ataca sua torre de a8. | d5a8
      Nc6 | Tampa a diagonal e tira peça. O peão de b6 cai depois.` },
    { id: 'e3', nome: 'Ele segura com e3', resumo: 'Desenvolva e espere.', lances: `
      = aceito 8
      e3 | Defende b5 com o bispo. | f1b5
      g6 | Bispo para g7. | f8g7
      Nc3 | Peça para fora.
      Bg7 | Diagonal longa. | g7b2
      Nf3 | Mais uma peça.
      O-O | Guarda o rei.
      a4 | Segura b5.
      Bb7 | Ataca d5. | b7d5` },
    { id: 'recusado', nome: 'Recusado', resumo: 'Ele não pega. Você ganha espaço.', lances: `
      = aceito 6
      Nf3 | Não aceita.
      b4 | Avança e tira c3 do cavalo dele. | b4c3
      a3 | Tenta quebrar. | a3b4
      g6 | Bispo para g7. Posição firme. | f8g7` },
    { id: 'dxc5', nome: 'Ele pega c5', resumo: 'Você recupera e fica igual.', lances: `
      = aceito 4
      dxc5 | Pega e larga o centro.
      e6 | Abre o bispo para pegar c5. | f8c5
      Nf3 | Peça para fora.
      Bxc5 | Peão de volta e bispo ativo. | c5f2
      e3 | Fecha a mira em f2.
      O-O | Rei seguro. Jogo igual.` },
    { id: 'castigo', nome: 'Ele segura c5 com b4', tag: 'erro', resumo: 'A torre de a1 fica sem dono.', lances: `
      = dxc5 6
      b4 | Segura c5. Ganância.
      a5 | Bate na base. | a5b4
      a3? | Defende b4, mas a torre está na mesma coluna.
      axb4 | Troca.
      axb4? | Pega e abre a coluna a.
      Rxa1 | Torre de graça.` },
  ],
});
