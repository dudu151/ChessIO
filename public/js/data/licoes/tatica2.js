// Golpes escondidos. Espeto, descoberto e desvio.
// src: posição tirada da base aberta de puzzles do Lichess (CC0).

export default {
  'tatica2-1': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'O espeto', text: 'Espeto é a cravada ao contrário: a peça mais valiosa está na frente.\nEla sai, e você toma a que estava atrás.', fen: '8/8/8/8/1R1k3r/8/8/6K1 b - - 0 1', arrows: [{ from: 'b4', to: 'd4', kind: 'ok' }, { from: 'd4', to: 'h4', kind: 'threat' }] },
      { type: 'lance', prompt: 'De brancas. Ele acabou de fazer dama em c1. Não por muito tempo.', fen: '8/6R1/8/3p4/2k2P2/1p6/4K3/2q5 w - - 0 58', last: 'c2c1q', line: ['g7c7', 'c4d4', 'c7c1'], hint: 'Rei e dama estão na mesma coluna.', why: 'Torre em c7 dá xeque. O rei sai da coluna e a dama em c1 cai.', src: 'FLD5d' },
      { type: 'lance', prompt: 'De brancas. Rei e torre na mesma coluna.', fen: '1r6/p1p5/8/1kp5/8/8/6R1/6K1 w - - 2 49', last: 'f8b8', line: ['g2b2', 'b5c4', 'b2b8'], hint: 'Xeque por baixo.', why: 'Torre em b2 dá xeque. O rei sai e a torre em b8 é sua.', src: 'HF6Wh' },
      { type: 'lance', prompt: 'De pretas. Bispo também espeta.', fen: '3B4/8/2k2p2/4b1p1/bPK3P1/7P/8/5B2 b - - 8 51', last: 'a5d8', line: ['a4b5', 'c4b3', 'b5f1'], hint: 'Rei e bispo na mesma diagonal.', why: 'Bispo em b5 dá xeque. Atrás do rei está o bispo em f1.', src: '8Rx1v' },
      { type: 'ameaca', prompt: 'Agora o espeto é contra você. De brancas: em que casa a torre preta quer entrar?', fen: 'r5k1/5ppp/8/2K5/8/8/5PPP/2R5 w - - 0 1', targets: ['c8'], threat: ['a8c8'], why: 'Torre em c8 dá xeque. O seu rei sai e a torre em c1 some.' },
      { type: 'escolha', prompt: 'Como você evita?', fen: 'r5k1/5ppp/8/2K5/8/8/5PPP/2R5 w - - 0 1', options: [
        { text: 'Rei para d4', ok: true, why: 'O rei sai da coluna da torre. Sem fila, sem espeto.', move: 'c5d4' },
        { text: 'Peão para h3', ok: false, why: 'A ameaça continua. Torre em c8 e você perde a torre.', move: 'h2h3' },
        { text: 'Rei para c6', ok: false, why: 'Ainda na coluna c. O espeto continua valendo.', move: 'c5c6' },
      ] },
      { type: 'lance', prompt: 'De brancas. O rei preto está na frente de uma torre.', fen: '5r2/7b/8/1p5P/1P6/5kP1/3K4/7R w - - 3 59', last: 'd3h7', line: ['h1f1', 'f3g4', 'f1f8'], hint: 'Mude a sua torre de coluna.', why: 'Torre em f1 dá xeque. O rei sai e a torre em f8 cai.', src: '4P209' },
      { type: 'lance', prompt: 'De brancas. As damas estão no tabuleiro. Ache a fila.', fen: '8/2Q5/8/p2p1k2/7P/3q4/6PK/8 w - - 3 46', last: 'e5f5', line: ['c7h7', 'f5f6', 'h7d3'], hint: 'Rei em f5, dama em d3. Que diagonal é essa?', why: 'Dama em h7 dá xeque na diagonal. O rei sai e a dama em d3 é sua.', src: '0lqE6' },
      { type: 'lance', prompt: 'De pretas. A torre branca tomou em a4. Castigue.', fen: '4r3/8/5p2/2Pp1k2/R2K2p1/6P1/5P2/8 b - - 0 48', last: 'a5a4', line: ['e8e4', 'd4d5', 'e4a4'], hint: 'Rei e torre na mesma fileira.', why: 'Torre em e4 dá xeque. O rei sai e a torre em a4 cai.', src: '5rr9e' },
    ],
  },
  'tatica2-2': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'Ataque descoberto', text: 'No ataque descoberto a peça da frente sai, e a de trás passa a atacar.\nSe a da frente sair com xeque, ele não tem tempo para nada.', fen: '3q2k1/5ppp/8/8/3B4/8/8/3R2K1 w - - 0 1', arrows: [{ from: 'd4', to: 'f6', kind: 'ok' }, { from: 'd1', to: 'd8', kind: 'threat' }] },
      { type: 'video', id: 'Q_LRrwM5z2s', title: 'APRENDA O GOLPE TÁTICO ATAQUE DESCOBERTO NO XADREZ', channel: 'Xeque!', lang: 'pt' },
      { type: 'escolha', prompt: 'O bispo vai sair da coluna. Quem passa a atacar a dama?', fen: '3q2k1/5ppp/8/8/3B4/8/8/3R2K1 w - - 0 1', options: [
        { text: 'A torre em d1', ok: true, why: 'Ela estava tapada pelo próprio bispo.' },
        { text: 'O rei', ok: false, why: 'O rei está em g1. Quem está atrás do bispo é a torre.' },
        { text: 'Ninguém', ok: false, why: 'Olhe atrás do bispo: a torre em d1 vê a coluna toda.' },
      ] },
      { type: 'lance', prompt: 'De brancas. Seu cavalo em d7 tapa a torre. Tire ele com xeque.', fen: '3r2k1/Bp1Nppbp/n1p3p1/8/4n3/8/PP2NPPP/3R2K1 w - - 3 18', last: 'f8d8', line: ['d7f6', 'g7f6', 'd1d8'], hint: 'O cavalo pode dar xeque em f6.', why: 'O cavalo dá xeque, e a torre em d1 toma a torre em d8.', src: '5NJ8i' },
      { type: 'lance', prompt: 'De pretas. Seu bispo em d4 tapa a torre.', fen: '2kr4/pp4pp/5n2/1P3p2/P2bpB2/6P1/4PPBP/3R2K1 b - - 1 22', last: 'f1d1', line: ['d4f2', 'g1f2', 'd8d1'], hint: 'Saia com xeque.', why: 'Bispo toma f2 com xeque. Atrás dele, a sua torre pega a torre em d1.', src: 'FOZNn' },
      { type: 'lance', prompt: 'De pretas. A dama branca em e4 está na linha da sua.', fen: '8/6k1/1p2qp2/p1p1b1p1/P1P1Q1N1/1P4PP/7K/8 b - - 0 49', last: 'f2g3', line: ['e5g3', 'h2g3', 'e6e4'], hint: 'O bispo em e5 está no meio.', why: 'O bispo sai com xeque e a sua dama toma a dama branca.', src: '7LgZE' },
      { type: 'lance', prompt: 'De pretas. O bispo em g7 olha para c3. Quem está no meio?', fen: '6k1/p1N1p1bp/4R1p1/8/3r4/2R3P1/Pn3P1P/6K1 b - - 0 24', last: 'g2g3', line: ['d4d1', 'g1g2', 'g7c3'], hint: 'A torre em d4 pode sair com xeque.', why: 'Torre em d1 dá xeque e abre o bispo. A torre em c3 cai.', src: 'BfEmQ' },
      { type: 'lance', prompt: 'De brancas. A dama preta deu xeque em c1. Responda com troco.', fen: '4r1k1/6p1/4R2p/3Q4/8/8/6PP/2q4K w - - 1 32', last: 'b2c1', line: ['e6e1', 'g8h8', 'e1c1'], hint: 'A torre em e6 volta e descobre a dama.', why: 'A torre tapa o xeque e abre a sua dama com xeque no rei. Depois ela toma em c1.', src: 'FIBEi' },
      { type: 'lance', prompt: 'De pretas. Seu cavalo em c4 tapa a torre.', fen: '2r5/8/8/8/2n4B/P1R1p2P/1PP3k1/3K4 b - - 1 40', last: 'c1d1', line: ['c4b2', 'd1e2', 'c8c3'], hint: 'Tome algo com xeque.', why: 'O cavalo toma em b2 com xeque e a torre pega a torre em c3.', src: 'HhrpY' },
      { type: 'escolha', prompt: 'Você vê uma peça dele tapando outra peça dele. O que faz?', options: [
        { text: 'Imagino o que acontece se a da frente sair', ok: true, why: 'É assim que se vê o descoberto antes dele.' },
        { text: 'Nada. Está tapado', ok: false, why: 'A tampa sai em um lance, às vezes com xeque.' },
        { text: 'Ataco a peça de trás', ok: false, why: 'O perigo vem quando a da frente sai. Olhe essa saída primeiro.' },
      ] },
    ],
  },
  'tatica2-3': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'O desvio', text: 'Uma peça dele guarda algo importante.\nDesvio é obrigar essa peça a sair. O que ela guardava fica solto.' },
      { type: 'escolha', prompt: 'De brancas. Quem defende a dama preta em c5?', fen: '2r3k1/5p1p/6p1/2q5/2pQ4/7P/5PP1/4R1K1 w - - 0 1', count: { sq: 'c5', by: 'b', n: 1 }, options: [
        { text: 'A torre em c8', ok: true, why: 'Só ela. Se a torre sair da coluna, a dama fica solta.' },
        { text: 'O peão em c4', ok: false, why: 'O peão anda para baixo e não defende para trás. É a torre em c8.' },
        { text: 'O rei', ok: false, why: 'O rei está longe. É a torre em c8.' },
      ] },
      { type: 'lance', prompt: 'Agora use isso. Desvie a torre.', fen: '2r3k1/5p1p/6p1/2q5/2pQ4/7P/5PP1/4R1K1 w - - 2 35', last: 'a3c5', line: ['e1e8', 'c8e8', 'd4c5'], hint: 'Um xeque na última fileira.', why: 'A torre dá xeque em e8 e a torre preta é obrigada a tomar. A dama em c5 ficou solta.', src: '8UpDn' },
      { type: 'lance', prompt: 'De brancas. O rei preto é quem defende a dama em f6.', fen: '2R5/5pk1/5qpp/1p6/4rP2/P1Q4P/6PK/8 w - - 3 39', last: 'd6f6', line: ['c8g8', 'g7g8', 'c3f6'], hint: 'Obrigue o rei a sair.', why: 'Torre em g8 com xeque. O rei toma e larga a dama em f6.', src: '67qgK' },
      { type: 'lance', prompt: 'De pretas. O rei branco guarda a dama em f2.', fen: '6k1/p7/1q2p2r/1p3p2/5P2/2P3P1/P4Q2/3R2K1 b - - 4 41', last: 'g2f2', line: ['h6h1', 'g1h1', 'b6f2'], hint: 'Dê a torre com xeque.', why: 'Torre em h1. O rei toma e larga a dama em f2.', src: '6knkd' },
      { type: 'lance', prompt: 'De pretas. O rei branco defende a dama em f3.', fen: '8/7k/3p2p1/2p4p/2P1PPqP/5QP1/3R1K2/2r5 b - - 10 37', last: 'g2f3', line: ['c1f1', 'f2f1', 'g4f3'], hint: 'Mesma ideia, na primeira fileira.', why: 'Torre em f1. O rei toma e a sua dama pega a dama com xeque.', src: '7BM5F' },
      { type: 'lance', prompt: 'De pretas. O rei branco defende a torre em f1. Mate em 2.', fen: '5r1k/p1q4p/3b4/2pB2Q1/2Pp4/8/PP1B2PP/5RK1 b - - 2 33', last: 'e1d2', line: ['d6h2', 'g1h1', 'f8f1'], hint: 'Bispo com xeque.', why: 'O bispo dá xeque em h2 e o rei sai de perto da torre. A sua torre toma e é mate.', src: 'HAms8' },
      { type: 'lance', prompt: 'De brancas. O rei preto é quem segura a torre em f8. Mate em 2.', fen: '3Q1rk1/6pp/p1B5/4p3/5b2/P6P/1P2qPK1/8 w - - 2 43', last: 'f5f8', line: ['c6d5', 'g8h8', 'd8f8'], hint: 'Bispo com xeque.', why: 'O bispo dá xeque, o rei vai para o canto, a dama toma em f8.', src: '1B7ia' },
      { type: 'escolha', prompt: 'Uma peça sua guarda duas coisas ao mesmo tempo. O que você faz?', options: [
        { text: 'Tiro uma das tarefas dela logo', ok: true, why: 'Peça com dois trabalhos é alvo de desvio.' },
        { text: 'Dou um terceiro trabalho', ok: false, why: 'Pior ainda. Ela não aguenta nem dois.' },
        { text: 'Nada, ela dá conta', ok: false, why: 'Um xeque tira ela do lugar, e uma das coisas cai.' },
      ] },
    ],
  },
  'tatica2-4': {
    xp: 20,
    steps: [
      { type: 'lance', prompt: 'Brancas. Mate em 2. O peão em g7 está cravado.', fen: '3r1rk1/p2Q1Np1/bp2p3/3q4/8/5PR1/PP4K1/8 w - - 1 35', last: 'h8g8', line: ['f7h6', 'g8h8', 'd7g7'], hint: 'Cavalo com xeque.', why: 'O cavalo dá xeque em h6 e o peão cravado não toma. A dama dá mate em g7.', src: 'AZ3uj' },
      { type: 'lance', prompt: 'Pretas. As brancas tomaram em d5. Não tome de volta ainda.', fen: 'rnb1kb1r/pp1q1ppp/8/3Q2B1/8/5N2/PP2PPPP/3RKB1R b Kkq - 0 10', last: 'd4d5', line: ['f8b4', 'g5d2', 'd7d5'], hint: 'Existe um xeque antes.', why: 'Bispo em b4 com xeque. O bispo branco tapa em d2 e corta a torre que guardava a dama. Aí você toma de graça.', src: 'CrJGl' },
      { type: 'lance', prompt: 'Pretas. Mate em 2. Dê a dama.', fen: '4r1k1/p4pb1/2p3pp/8/P4B2/1P3Q2/2q2PPP/2R3K1 b - - 1 25', last: 'b1c1', line: ['c2c1', 'f4c1', 'e8e1'], hint: 'A primeira fileira tem um só guarda.', why: 'A dama toma em c1, o bispo toma de volta, e a torre dá mate em e1.', src: '33T6R' },
      { type: 'lance', prompt: 'Brancas. Mate em 2.', fen: 'r1b1Qbk1/ppp3p1/2n1p2r/3q2N1/3P4/8/PP3PPP/R1B1R1K1 w - - 6 17', last: 'e7f8', line: ['e8f7', 'g8h8', 'f7f8'], hint: 'O bispo em f8 é a última defesa.', why: 'A dama dá xeque em f7, o rei vai para o canto, a dama toma em f8.', src: '4NIeJ' },
      { type: 'lance', prompt: 'Brancas. O cavalo tem um xeque que também mira uma torre.', fen: '6rk/R7/1p1N4/2p1rb1q/3p4/6pP/PP2p1Q1/4R1K1 w - - 0 42', last: 'h7f5', line: ['d6f7', 'h8h7', 'f7e5'], hint: 'Cavalo em f7.', why: 'O cavalo dá xeque em f7 e depois toma a torre em e5.', src: 'D7V8Q' },
      { type: 'lance', prompt: 'Pretas. Mate em 2. O bispo em c1 está cravado.', fen: '7k/4b2p/1p2P3/1N3R1P/4n3/8/PPP5/1KB3r1 b - - 2 31', last: 'h6c1', line: ['e4d2', 'b1a1', 'g1c1'], hint: 'Cavalo com xeque.', why: 'O cavalo dá xeque em d2 e o bispo cravado não toma. A torre termina em c1.', src: '2nmVn' },
      { type: 'lance', prompt: 'Brancas. Mate em 2.', fen: '1k1r1b1r/1ppbnppp/3p1q2/1N6/Q3P3/2P1n3/PP3PPP/RN3RK1 w - - 0 13', last: 'c4e3', line: ['a4a7', 'b8c8', 'a7a8'], hint: 'Dama e cavalo miram a7.', why: 'A dama entra em a7 com xeque e depois dá mate em a8.', src: '3ZlS0' },
      { type: 'lance', prompt: 'Brancas. Ele fez uma dama. Você tem coisa melhor.', fen: '7r/p3k3/1p3bP1/2pPp2P/4PpQ1/5P2/P1R4K/3q4 w - - 5 41', last: 'a1d1', line: ['g4e6', 'e7d8', 'e6f6'], hint: 'Xeque que também olha para f6.', why: 'Dama em e6 dá xeque. O rei sai e larga o bispo em f6, que cai com novo xeque.', src: 'DitAj' },
    ],
  },
  'tatica2-5': {
    xp: 30,
    steps: [
      { type: 'texto', title: 'Chefe: Cavalo', text: 'Partida inteira contra um rival de Elo 700. Sem ajuda.\nAmeaça dele, golpe seu, pior peça.' },
      { type: 'partida', me: 'w', botElo: 700, goal: 'vencer', coach: false, fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' },
    ],
  },
};
