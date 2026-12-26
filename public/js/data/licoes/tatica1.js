// Garfo e cravada. Um lance, dois problemas.
// src: posição tirada da base aberta de puzzles do Lichess (CC0).

export default {
  'tatica1-1': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'O garfo', text: 'Garfo é uma peça atacando duas de uma vez. O rival só salva uma.\nToda peça faz garfo. O cavalo é o mestre.', fen: '8/8/3k4/8/4N3/8/5b2/3K4 b - - 0 1', arrows: [{ from: 'e4', to: 'd6', kind: 'ok' }, { from: 'e4', to: 'f2', kind: 'ok' }], marks: [{ sq: 'd6', kind: 'threat' }, { sq: 'f2', kind: 'threat' }] },
      { type: 'video', id: 'UXWtNrm6a0w', title: 'Ataque duplo e Garfo no xadrez - Tema Tático', channel: 'Xadrez Nobre', lang: 'pt' },
      { type: 'lance', prompt: 'Até peão faz garfo. Você está de pretas.', fen: 'r1bqkb1r/pppp1ppp/2n5/4p3/2B1N3/5N2/PPPP1PPP/R1BQK2R b KQkq - 0 5', last: 'c3e4', line: ['d7d5'], hint: 'Um peão pode atacar o cavalo e o bispo.', why: 'O peão em d5 ataca o bispo e o cavalo. Um deles volta para você.' },
      { type: 'lance', prompt: 'Você está de brancas. A dama preta chegou em d5. Ache o garfo.', fen: '5rk1/5p2/3p2pp/p2q4/4N3/3r1N1P/5PP1/1R2R1K1 w - - 2 38', last: 'd4d5', line: ['e4f6', 'g8g7', 'f6d5'], hint: 'Procure um xeque de cavalo.', why: 'Cavalo em f6 dá xeque no rei e ataca a dama. O rei sai, a dama cai.', src: 'BkRRP' },
      { type: 'lance', prompt: 'Você está de pretas. Bispo também faz garfo.', fen: '8/2N2p2/1p4k1/p1b5/P1P2KP1/8/8/8 b - - 8 47', last: 'b5c7', line: ['c5d6', 'f4e4', 'd6c7'], hint: 'Ache o xeque na diagonal.', why: 'Bispo em d6 dá xeque e ataca o cavalo em c7.', src: 'EpOqX' },
      { type: 'lance', prompt: 'Você está de pretas. A torre branca está solta. Ganhe ela.', fen: '6rk/p3Q1p1/2p2p1p/4p2P/3qP1R1/1P6/P4PP1/6K1 b - - 6 32', last: 'g3g4', line: ['d4d1', 'g1h2', 'd1g4'], hint: 'Um xeque de dama que também olha para g4.', why: 'Dama em d1 dá xeque e mira a torre em g4.', src: '0q1Gr' },
      { type: 'lance', prompt: 'Você está de pretas. Agora com a torre.', fen: '3r2k1/p1b2pp1/2B1b1p1/1PP1P3/p7/4R2P/6P1/B5K1 b - - 1 38', last: 'e1e3', line: ['d8d1', 'g1f2', 'd1a1'], hint: 'Xeque na primeira fileira.', why: 'Torre em d1 dá xeque e ataca o bispo em a1.', src: '7pLX6' },
      { type: 'ameaca', prompt: 'Sua vez de se cuidar. Você está de brancas. Onde o cavalo preto faz garfo?', fen: '5rk1/5ppp/8/p3p3/P2nP3/1p5P/3B2P1/1BR3K1 w - - 1 31', targets: ['e2'], threat: ['d4e2'], why: 'Cavalo em e2 dá xeque e ataca a torre em c1.', src: 'HfGcZ' },
      { type: 'escolha', prompt: 'Como você evita esse garfo?', fen: '5rk1/5ppp/8/p3p3/P2nP3/1p5P/3B2P1/1BR3K1 w - - 1 31', src: 'HfGcZ', options: [
        { text: 'Bispo para d3', ok: true, why: 'O bispo guarda e2. O cavalo não pode mais entrar.', move: 'b1d3' },
        { text: 'Bispo toma o peão em a5', ok: false, why: 'Você ganha 1 ponto e perde a torre no garfo.', move: 'd2a5' },
        { text: 'Peão para g4', ok: false, why: 'O cavalo ainda tem outro garfo: f3, com xeque, atacando o bispo em d2.', move: 'g2g4' },
      ] },
      { type: 'lance', prompt: 'Você está de pretas. A torre branca caiu na armadilha.', fen: '5rk1/2R2p1p/6p1/8/3R4/2n3P1/P4P1P/6K1 b - - 0 30', last: 'a4d4', line: ['c3e2', 'g1f1', 'e2d4'], hint: 'Mesmo salto que você acabou de evitar.', why: 'Cavalo em e2 dá xeque e ataca a torre em d4. Peça solta mais xeque: garfo.', src: '2qBz7' },
    ],
  },
  'tatica1-2': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'A cravada', text: 'Peça cravada não pode sair porque atrás dela está o rei.\nAqui o cavalo em c6 está cravado pelo bispo.', fen: 'r1bqkbnr/ppp2ppp/2np4/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 4', last: 'b8c6', arrows: [{ from: 'b5', to: 'e8', kind: 'threat' }], marks: [{ sq: 'c6', kind: 'hint' }] },
      { type: 'escolha', prompt: 'Vez das pretas. O cavalo em c6 pode tomar em d4?', fen: 'r1bqkbnr/ppp2ppp/2np4/1B2p3/3PP3/5N2/PPP2PPP/RNBQK2R b KQkq - 0 4', last: 'd2d4', options: [
        { text: 'Não. O rei ficaria em xeque', ok: true, why: 'Peça cravada no rei não pode sair da linha.', illegal: 'c6d4' },
        { text: 'Sim. É um peão de graça', ok: false, why: 'O cavalo está cravado. Se sair, o bispo dá xeque no rei. É proibido.' },
        { text: 'Só se a dama ajudar', ok: false, why: 'Nenhuma ajuda muda isso. O cavalo está preso na frente do rei.' },
      ] },
      { type: 'lance', prompt: 'Você está de pretas. Crave a dama branca.', fen: '6k1/6b1/4q3/6p1/2b3P1/2PpPQ2/1B1R2K1/8 b - - 4 35', last: 'd1d2', line: ['c4d5', 'g2f2', 'd5f3'], hint: 'Dama e rei estão na mesma diagonal.', why: 'Bispo em d5 crava a dama no rei. Ela não escapa.', src: '2MLtC' },
      { type: 'lance', prompt: 'Você está de brancas. A dama preta está na diagonal do rei dela.', fen: '6k1/1pp1r3/7p/p2q2p1/3p4/3P1R1P/PP6/3B2RK w - - 2 35', last: 'f5d5', line: ['d1b3', 'd5b3', 'a2b3'], hint: 'Que peça anda na diagonal?', why: 'Bispo em b3 crava a dama. Ela toma o bispo e o peão toma ela.', src: 'GlCsw' },
      { type: 'texto', title: 'Peça cravada não defende', text: 'Ela parece guardar uma casa, mas não pode se mexer.\nJogue como se ela não existisse.' },
      { type: 'lance', prompt: 'Você está de pretas. O peão em c2 está cravado. Mate em 2.', fen: '8/4k3/8/2n1p1Np/1p2Pp1P/1P3P2/RKP1r1P1/8 b - - 0 41', last: 'a1a2', line: ['c5d3', 'b2a1', 'e2e1'], hint: 'O peão em c2 não pode tomar em d3.', why: 'Cavalo em d3 dá xeque. O peão está cravado e não toma. Depois a torre dá mate.', src: 'B9zOH' },
      { type: 'lance', prompt: 'Você está de pretas. O peão em g2 está cravado. Mate em 2.', fen: '8/R5p1/8/4n1k1/2P5/1P4PP/P4rPK/8 b - - 0 42', last: 'a6a7', line: ['e5f3', 'h2h1', 'f2f1'], hint: 'Ele não pode tomar em f3.', why: 'Cavalo em f3 dá xeque. O peão em g2 não pode tomar. Torre em f1 termina.', src: 'Fgwsq' },
      { type: 'lance', prompt: 'Você está de pretas. A torre branca em g2 está cravada. Mate em 1.', fen: '5rk1/p3R1p1/1pbP4/8/2P4p/1P4qP/P1Q3R1/7K b - - 0 37', last: 'f2g2', line: ['f8f1'], hint: 'O bispo em c6 segura essa torre.', why: 'Torre em f1. A torre em g2 está cravada e não pode voltar para tapar.', src: '1uxda' },
      { type: 'escolha', prompt: 'Uma peça sua foi cravada. O que você faz primeiro?', options: [
        { text: 'Vejo se um peão dele pode atacar ela', ok: true, why: 'Peça presa não foge. Defenda ela ou quebre a cravada antes.' },
        { text: 'Movo a peça cravada', ok: false, why: 'Se for o rei atrás, é proibido. Quebre a cravada ou defenda a peça.' },
        { text: 'Esqueço, porque ele não vai tomar', ok: false, why: 'Ele vai atacar de novo com peça mais barata. Resolva agora.' },
      ] },
    ],
  },
  'tatica1-3': {
    xp: 20,
    steps: [
      { type: 'texto', title: 'Olhe a cor da casa', text: 'O cavalo só faz garfo em peças na mesma cor de casa.\nRei e torre em casa escura? Procure o salto.', fen: '8/8/8/4k3/8/8/1N3r2/6K1 w - - 0 1', arrows: [{ from: 'b2', to: 'd3', kind: 'ok' }], marks: [{ sq: 'e5', kind: 'threat' }, { sq: 'f2', kind: 'threat' }, { sq: 'd3', kind: 'ok' }] },
      { type: 'lance', prompt: 'Brancas jogam. Rei e torre estão na mira.', fen: '8/7p/4k1p1/5N2/6P1/1r5P/7K/8 w - - 0 48', last: 'g7g6', line: ['f5d4', 'e6e5', 'd4b3'], hint: 'Xeque primeiro.', why: 'Cavalo em d4: rei e torre.', src: '19Y9p' },
      { type: 'lance', prompt: 'Pretas jogam. Ache o salto.', fen: '8/4p2p/4p1kB/3bn1P1/5R1P/1pP5/8/2K5 b - - 1 34', last: 'd4f4', line: ['e5d3', 'c1d2', 'd3f4'], hint: 'A torre está em f4.', why: 'Cavalo em d3: rei e torre.', src: 'H6rT8' },
      { type: 'lance', prompt: 'Pretas jogam. A torre em d4 está solta.', fen: '6k1/1r4pp/p3p3/1p2P1p1/1B1R1P2/1Pn3P1/P6P/6K1 b - - 1 32', last: 'd6b4', line: ['c3e2', 'g1f1', 'e2d4'], hint: 'O cavalo precisa dar xeque.', why: 'Cavalo em e2: rei e torre.', src: 'FC0W1' },
      { type: 'lance', prompt: 'Brancas jogam. A dama preta está em c7.', fen: '8/p1q3kp/5pp1/1p6/1Q1N1P2/2Pr1bPP/PP3K2/8 w - - 3 35', last: 'e3d3', line: ['d4e6', 'g7f7', 'e6c7'], hint: 'Uma casa ataca g7 e c7.', why: 'Cavalo em e6: rei e dama.', src: '1pzg2' },
      { type: 'lance', prompt: 'Brancas jogam. O rei preto chegou perto.', fen: '8/6p1/4r1kp/3N4/3pP1P1/3P2K1/6P1/8 w - - 7 47', last: 'h7g6', line: ['d5f4', 'g6f7', 'f4e6'], hint: 'Xeque que olha para e6.', why: 'Cavalo em f4: rei e torre.', src: '646Q4' },
      { type: 'ameaca', prompt: 'Pare e olhe. Você está de pretas. Onde o cavalo branco faz garfo?', fen: '8/2N1k3/p7/Pp4p1/1P2K1P1/2b5/8/8 b - - 4 52', targets: ['d5'], threat: ['c7d5'], why: 'Cavalo em d5: rei e bispo. Ele também procura garfos.', src: 'CGGyn' },
      { type: 'lance', prompt: 'Pretas jogam. O rei branco foi para a casa errada.', fen: '8/2K1R3/4p2p/8/3n3P/2R3Pk/P3r3/8 b - - 12 56', last: 'd6c7', line: ['d4b5', 'c7c6', 'b5c3'], hint: 'O cavalo salta para o lado do rei.', why: 'Cavalo em b5: rei e torre.', src: 'AvhPX' },
      { type: 'lance', prompt: 'Brancas jogam. A torre ataca o seu bispo em b7. Fugir? Tem coisa melhor.', fen: '1r1q3r/1B1n2k1/p4p2/6p1/3N4/2N2P2/1P3KPP/R6R w - - 1 23', last: 'a8b8', line: ['d4e6', 'g7h6', 'e6d8'], hint: 'Xeque de cavalo.', why: 'Cavalo em e6: rei e dama. Sempre procure o lance maior.', src: '35OHG' },
      { type: 'lance', prompt: 'Brancas jogam. Último salto.', fen: '8/5p2/4b2p/kp2b1p1/2pNP1P1/P3KP1P/4N3/8 w - - 0 41', last: 'b6a5', line: ['d4c6', 'a5a4', 'c6e5'], hint: 'O bispo em e5 está sem defesa.', why: 'Cavalo em c6: rei e bispo.', src: 'BY04F' },
    ],
  },
  'tatica1-4': {
    xp: 20,
    steps: [
      { type: 'ameaca', prompt: 'Primeiro o rival. Você está de brancas. Que casa o cavalo preto quer?', fen: '8/pp3k2/1n1p3p/2r3p1/1Q3p2/1Pn4P/P1P3q1/2KR2R1 w - - 0 26', targets: ['a2'], threat: ['c3a2'], why: 'Cavalo toma em a2 com xeque e ataca a sua dama em b4.', src: '5zjSx' },
      { type: 'lance', prompt: 'Escape e ganhe.', fen: '8/pp3k2/1n1p3p/2r3p1/1Q3p2/1Pn4P/P1P3q1/2KR2R1 w - - 0 26', line: ['b4c5'], hint: 'Sua dama também captura.', why: 'A dama toma a torre. Quando ele tomar de volta, a sua torre pega a dama em g2.', src: '5zjSx' },
      { type: 'lance', prompt: 'Você está de pretas. Um xeque que ataca a torre.', fen: '8/k1p4Q/pp2R3/6p1/6P1/P7/KPP3q1/6r1 b - - 0 38', last: 'e4h7', line: ['g2d5', 'b2b3', 'd5e6'], hint: 'A dama vai para o meio.', why: 'Dama em d5 dá xeque e ataca a torre em e6. Ninguém defende ela.', src: '4beSu' },
      { type: 'lance', prompt: 'Você está de brancas. A torre preta tomou em f2. Castigue.', fen: '8/6Rp/3k4/3p2N1/1p3n2/7P/1r3rP1/3R2K1 w - - 0 35', last: 'e2f2', line: ['g5e4', 'd6c6', 'e4f2'], hint: 'O peão em d5 está cravado pela torre.', why: 'Cavalo em e4 dá xeque. O peão em d5 está cravado e não toma. A torre em f2 cai.', src: '6rnkg' },
      { type: 'lance', prompt: 'Você está de brancas. Qual captura ataca duas peças?', fen: '5rk1/2q3p1/2p1p2p/p2pP3/P2Nn3/3Q3P/5PP1/5RK1 w - - 4 36', last: 'd7c7', line: ['d4e6', 'c7e5', 'e6f8'], hint: 'O peão em e6 está mal guardado.', why: 'O cavalo toma em e6 e ataca a dama e a torre em f8.', src: 'GYDm6' },
      { type: 'lance', prompt: 'Você está de brancas. Use a torre.', fen: '6k1/8/2p2R2/8/1PPP1pn1/P1K5/5r2/8 w - - 4 41', last: 'e3g4', line: ['f6g6', 'g8f7', 'g6g4'], hint: 'O cavalo em g4 está na coluna do rei.', why: 'Torre em g6 dá xeque e também ataca o cavalo em g4. O rei sai e o cavalo cai.', src: 'DMG9P' },
      { type: 'lance', prompt: 'Você está de brancas. O peão em g7 está cravado.', fen: '4r1k1/3Nr1pp/4Pp1q/1p1p4/pPn5/5Q1P/6R1/5R1K w - - 4 42', last: 'f8e8', line: ['d7f6', 'h6f6', 'f3f6'], hint: 'O que ele deixou de guardar?', why: 'O cavalo toma em f6. O peão em g7 está cravado pela torre e não pode tomar.', src: '0YscA' },
      { type: 'lance', prompt: 'Você está de pretas. Ataque rei e torre com uma peça só.', fen: '4k3/6R1/3b2p1/7p/3K2nP/8/B7/8 b - - 13 71', last: 'f7g7', line: ['d6e5', 'd4d5', 'e5g7'], hint: 'O bispo tem um xeque.', why: 'Bispo em e5 dá xeque e ataca a torre em g7.', src: '42A9y' },
    ],
  },
  'tatica1-5': {
    xp: 30,
    steps: [
      { type: 'texto', title: 'Chefe: Peão', text: 'Uma partida inteira, sem ajuda.\nXeque, captura, ameaça. Em todo lance.' },
      { type: 'partida', me: 'w', botElo: 500, goal: 'vencer', coach: false, fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' },
    ],
  },
};
