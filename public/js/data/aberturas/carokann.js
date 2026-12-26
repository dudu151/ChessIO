import { abertura } from './formato.js';

export default abertura({
  id: 'carokann', nome: 'Caro-Kann', lado: 'b', tipo: 'abertura', primeiro: 'e4', nivel: 1,
  ideia: 'Apoie d5 com o peão de c e tire o bispo de c8 antes de jogar e6.',
  da: 'Nada. Só um pouco de espaço.',
  ganha: 'Posição sem buracos e poucas armadilhas contra você.',
  risco: { tipo: 'sempre', apos: 'e4 c6', texto: 'Sólida em qualquer nível. Ótima para quem perde peça cedo.' },
  plano: ['Bispo para f5 ou g4, depois e6.', 'Bata no centro com c5.', 'Troque peças se ele tiver mais espaço.'],
  respostas: [
    { n: '3.', san: 'Nc3', t: 'Clássica. Troque em e4 e tire o bispo.', l: 'classica' },
    { n: '3.', san: 'e5', t: 'Avanço. Bispo em f5 e depois c5.', l: 'avanco' },
    { n: '3.', san: 'exd5', t: 'Troca. Jogo calmo.', l: 'troca' },
    { n: '2.', san: 'Bc4', t: 'Comum em iniciante. Bata com d5.', l: 'bc4' },
  ],
  erro: { linha: 'castigo', texto: 'Seu bispo em f5 ataca o cavalo de e4. Ele tira outra peça e esquece.' },
  linhas: [
    { id: 'classica', nome: 'Clássica', resumo: 'O bispo sai e se guarda em h7.', lances: `
      e4 | Ele ocupa o centro.
      c6 | Prepara d5. Se ele trocar, você pega com peão. | d7d5
      d4 | Centro cheio.
      d5 | Bate em e4. | d5e4
      Nc3 | Defende e4. | c3e4
      dxe4 | Troca para abrir caminho ao bispo.
      Nxe4 | Cavalo no centro.
      Bf5 | Bispo sai antes de e6 e ataca o cavalo. | f5e4
      Ng3 | Foge atacando o bispo. | g3f5
      Bg6 | Recua sem sair da diagonal.
      h4 | Quer prender o bispo com h5. | h4h5
      h6 | Faz a casa h7 para ele. | g6h7
      Nf3 | Quer ir a e5 atacar o bispo. | f3e5
      Nd7 | Controla e5. | d7e5
      h5 | Ganha espaço.
      Bh7 | O bispo está salvo.
      Bd3 | Troca seu bispo bom. | d3h7
      Bxd3 | Troque. Você já fez o trabalho com ele.
      Qxd3 | Pega.
      e6 | Agora sim. Tudo firme, nenhum buraco.` },
    { id: 'avanco', nome: 'Avanço', resumo: 'Ele ganha espaço. Você bate na base.', lances: `
      = classica 4
      e5 | Fecha o centro e tira f6 do seu cavalo.
      Bf5 | Bispo para fora da cadeia.
      Nf3 | Peça para fora.
      e6 | Firma d5. O bispo já saiu.
      Be2 | Prepara o roque.
      c5 | Bata na base: d4. | c5d4
      Be3 | Defende d4. | e3d4
      cxd4 | Abre a coluna c.
      Nxd4 | Pega e olha seu bispo. | d4f5
      Ne7 | Apoia o bispo. Depois cavalo em c6.` },
    { id: 'troca', nome: 'Troca', resumo: 'Simétrico e calmo.', lances: `
      = classica 4
      exd5 | Troca o centro.
      cxd5 | Peão do centro no lugar do peão de lado.
      Bd3 | Impede seu bispo em f5. | d3f5
      Nc6 | Ataca d4. | c6d4
      c3 | Apoia d4.
      Nf6 | Peça para fora. Controla e4.
      Bf4 | Peça para fora. Olha e5. | f4e5
      Bg4 | Bispo ativo antes de e6. | g4d1
      Qb3 | Ataca b7 e d5. | b3b7 b3d5
      Qd7 | Defende b7 e d5 juntos.` },
    { id: 'panov', nome: 'Panov com c4', resumo: 'Ele abre o jogo. Você mira o peão isolado.', lances: `
      = troca 6
      c4 | Bate em d5. | c4d5
      Nf6 | Defende d5.
      Nc3 | Mais pressão. | c3d5
      e6 | Firma d5.
      Nf3 | Peça para fora.
      Be7 | Prepara o roque.
      cxd5 | Troca. O peão de d4 fica sozinho.
      Nxd5 | Ponha o cavalo na frente do peão isolado.
      Bd3 | Mira h7. | d3h7
      O-O | Guarda o rei.
      O-O | Ele também.
      Nc6 | Ataca d4, o alvo do jogo. | c6d4` },
    { id: 'bc4', nome: 'Bispo cedo em c4', resumo: 'Muito comum. Você ganha tempo com d5.', lances: `
      = classica 2
      Bc4 | Mira f7. Mas c6 já preparou a resposta. | c4f7
      d5 | Bate no bispo e no peão. | d5c4 d5e4
      exd5 | Troca.
      cxd5 | Pega de volta atacando o bispo de novo. | d5c4
      Bb3 | Foge.
      Nf6 | Peça para fora. O centro é seu.
      d4 | Segura seu centro.
      Nc6 | Olha d4. | c6d4
      Nf3 | Defende d4.
      Bg4 | Crava o defensor de d4. | g4d1` },
    { id: 'castigo', nome: 'Cavalo esquecido em e4', tag: 'erro', resumo: 'Peça de graça se você olhar.', lances: `
      = classica 8
      Nf3? | Tira outra peça. Não viu o ataque em e4.
      Bxe4 | Ninguém defende e4. Cavalo inteiro de graça.` },
  ],
});
