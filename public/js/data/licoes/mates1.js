// Primeiros mates. Fechar a partida ganha.
// src: posição tirada da base aberta de puzzles do Lichess (CC0).

export default {
  'mates1-1': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'A escada', text: 'Uma torre fecha uma fileira. A outra dá xeque na próxima.\nO rei só anda para trás, até acabar o tabuleiro.', fen: '8/8/8/4k3/R7/1R6/8/6K1 w - - 0 1', arrows: [{ from: 'b3', to: 'b5', kind: 'ok' }], marks: [{ sq: 'a4', kind: 'ok' }, { sq: 'b4', kind: 'ok' }, { sq: 'c4', kind: 'ok' }, { sq: 'd4', kind: 'ok' }, { sq: 'e4', kind: 'ok' }, { sq: 'f4', kind: 'ok' }, { sq: 'g4', kind: 'ok' }, { sq: 'h4', kind: 'ok' }] },
      { type: 'video', id: 'JoWG9csFTPA', title: 'Xeque Mate da ESCADINHA | Xadrez para iniciantes', channel: 'GM Krikor', lang: 'pt' },
      { type: 'lance', prompt: 'O rei está na borda. Dê o mate.', fen: '5k2/2R5/8/8/8/3R4/7K/8 w - - 0 1', line: ['d3d8'], hint: 'Uma torre já fecha a sétima fileira.', why: 'A torre em c7 fecha a sétima. A outra dá xeque na oitava. Sem saída.' },
      { type: 'lance', prompt: 'A escada também funciona de lado. Mate em 1 é mate com um lance só. Ache ele.', fen: '8/6R1/8/7k/8/6K1/8/2R5 w - - 0 1', line: ['c1h1'], hint: 'Agora são colunas, não fileiras.', why: 'A torre em g7 fecha a coluna g. A outra dá xeque na coluna h.' },
      { type: 'escolha', prompt: 'O rei preto atacou a sua torre em a4. O que você faz?', fen: '8/8/8/1k6/R7/7R/8/6K1 w - - 0 1', options: [
        { text: 'Torre de a4 para g4', ok: true, why: 'Longe do rei e na mesma fileira. A cerca continua de pé.', move: 'a4g4' },
        { text: 'Torre de h3 dá xeque em h5', ok: false, why: 'O rei toma a torre em a4. Veja sempre o que ele ataca.', move: 'h3h5' },
        { text: 'Rei para g2', ok: false, why: 'A torre em a4 estava atacada. O rei preto toma.', move: 'g1g2' },
      ] },
      { type: 'lance', prompt: 'Mate em 2 é mate com dois lances seus. Primeiro feche a sétima fileira.', fen: '4k3/8/8/8/6K1/8/5R1R/8 w - - 0 1', line: ['h2h7', 'e8d8', 'f2f8'], hint: 'Uma torre fecha. A outra espera.', why: 'Primeiro a cerca, depois o xeque.' },
      { type: 'lance', prompt: 'Mate em 2. Primeiro um lance sem xeque.', fen: '8/7K/8/6k1/3R4/8/8/3R4 w - - 0 1', line: ['d1f1', 'g5h5', 'f1f5'], hint: 'Feche a coluna f.', why: 'A torre fechou a coluna. O rei foi para a borda e levou mate. O seu rei ajudou.' },
      { type: 'lance', prompt: 'Mate em 2. Suas duas torres e o rei trabalham juntos.', fen: '8/4R3/3k4/1K6/R7/8/8/8 w - - 0 1', line: ['a4a7', 'd6d5', 'a7d7'], hint: 'Junte as torres na mesma fileira.', why: 'Uma torre fecha a coluna e. A outra dá xeque. O seu rei tapa o resto.' },
      { type: 'escolha', prompt: 'Você tem duas torres contra o rei. Qual é a maior cilada?', options: [
        { text: 'Deixar uma torre perto do rei dele', ok: true, why: 'O rei sozinho só toma o que chega perto. Fique longe.' },
        { text: 'Demorar mais de dez lances', ok: false, why: 'Sem problema. Você tem 50 lances. Só não perca a torre.' },
        { text: 'Não usar o seu rei', ok: false, why: 'Com duas torres o rei nem precisa ajudar. O perigo é perder a torre.' },
      ] },
    ],
  },
  'mates1-2': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'A dama encurrala', text: 'Ponha a dama a um salto de cavalo do rei dele. Ele perde espaço.\nQuando ele for para um lado, copie o passo com a dama.', fen: '8/8/8/4k3/8/3Q4/8/K7 w - - 0 1', marks: [{ sq: 'd3', kind: 'ok' }, { sq: 'e5', kind: 'threat' }] },
      { type: 'texto', title: 'O rei precisa ajudar', text: 'Sozinha a dama não dá mate.\nPrenda o rei na borda. Depois traga o seu rei para perto.\nCuidado: rei afogado é rei sem xeque e sem lance. Aí o jogo empata.', fen: '8/2K5/k7/8/8/8/1Q6/8 w - - 0 1', marks: [{ sq: 'c7', kind: 'ok' }, { sq: 'b2', kind: 'ok' }, { sq: 'a6', kind: 'threat' }] },
      { type: 'lance', prompt: 'Seu rei já chegou. Mate em 1.', fen: '8/2K5/k7/8/8/8/1Q6/8 w - - 0 1', line: ['b2b6'], hint: 'A dama encosta, protegida pelo rei.', why: 'O rei em c7 protege a dama. O rei preto não pode tomar.' },
      { type: 'lance', prompt: 'Mate em 1. Agora de longe.', fen: '8/Q7/8/8/8/8/5K1k/8 w - - 0 1', line: ['a7h7'], hint: 'A coluna h.', why: 'A dama dá xeque na coluna h. O seu rei tapa as casas do lado.' },
      { type: 'escolha', prompt: 'Cuidado: um destes lances empata na hora. Qual?', fen: 'k7/8/8/1K6/8/8/8/2Q5 w - - 0 1', options: [
        { text: 'Dama para c7', ok: true, why: 'O rei não está em xeque e não tem lance. Rei afogado: empate.', stalemate: 'c1c7' },
        { text: 'Rei para b6', ok: false, why: 'Esse é bom. O rei preto ainda pode ir para b8, e o mate vem.' },
        { text: 'Dama para c6, com xeque', ok: false, why: 'Com xeque nunca há afogado. O jogo segue.' },
      ] },
      { type: 'lance', prompt: 'Mate em 1.', fen: '6Q1/8/8/2K5/k7/8/8/8 w - - 0 1', line: ['g8a2'], hint: 'Xeque na coluna a.', why: 'A dama dá xeque de longe e o seu rei tapa a fuga.' },
      { type: 'lance', prompt: 'Mate em 2. A dama já prendeu o rei. Quem falta?', fen: '8/4Q3/8/8/2K5/8/8/3k4 w - - 0 1', line: ['c4c3', 'd1c1', 'e7e1'], hint: 'Traga o seu rei.', why: 'O rei chegou perto e a dama deu o mate na borda.' },
      { type: 'lance', prompt: 'Mate em 2. Mesma ideia.', fen: '8/4K3/8/7k/Q7/8/8/8 w - - 0 1', line: ['e7f6', 'h5h6', 'a4h4'], hint: 'O rei fecha as casas da frente.', why: 'O rei fechou as casas e a dama deu xeque na coluna h.' },
      { type: 'escolha', prompt: 'O rei dele está sozinho. Antes de cada lance da dama, o que você confere?', options: [
        { text: 'Se ele ainda tem um lance, ou se é xeque', ok: true, why: 'Isso evita o empate por rei afogado.' },
        { text: 'Se a dama está no meio do tabuleiro', ok: false, why: 'A casa do meio não importa aqui. O perigo é afogar o rei.' },
        { text: 'Nada, já ganhei', ok: false, why: 'Muita partida ganha acaba em empate assim. Confira se ele tem lance.' },
      ] },
    ],
  },
  'mates1-3': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'O corredor', text: 'Os próprios peões prendem o rei. Uma torre ou dama na última fileira dá mate.\nIsso decide muita partida no seu nível.', fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1', arrows: [{ from: 'e1', to: 'e8', kind: 'ok' }], marks: [{ sq: 'f7', kind: 'threat' }, { sq: 'g7', kind: 'threat' }, { sq: 'h7', kind: 'threat' }] },
      { type: 'lance', prompt: 'Você está de pretas. As brancas tomaram uma peça e largaram a primeira fileira.', fen: 'r5k1/p4ppp/2Q5/q7/P7/8/1P3PPP/4R1K1 b - - 0 25', last: 'c2c6', line: ['a5e1'], hint: 'Olhe a torre em e1.', why: 'A dama toma em e1. Os peões em f2, g2 e h2 prendem o rei.', src: '5CKUP' },
      { type: 'lance', prompt: 'Você está de pretas. Outra fileira sem guarda. Mate em 1.', fen: '2br2k1/5ppp/4p3/1pB5/2p5/P1b5/2P1PPBP/3Q1KR1 b - - 0 24', last: 'd6c5', line: ['d8d1'], hint: 'Sua torre em d8 olha para baixo.', why: 'O bispo branco saiu e a dama ficou sem ajuda. A torre toma e é mate.', src: '8pvFU' },
      { type: 'lance', prompt: 'Você está de brancas. Dê a dama e ganhe o jogo. Mate em 2.', fen: '3r2k1/pp3ppp/8/6Q1/2qr3P/8/P4PP1/3R2K1 w - - 0 26', last: 'd5d4', line: ['g5d8', 'd4d8', 'd1d8'], hint: 'Quantas peças suas miram d8?', why: 'A dama toma, a torre preta toma, e a sua torre termina.', src: '5OhDq' },
      { type: 'lance', prompt: 'Você está de pretas. Duas torres contra uma defesa. Mate em 2.', fen: '3r2k1/5ppp/pn6/6N1/8/8/PP1R1PPP/2rR2K1 b - - 0 28', last: 'e2d2', line: ['c1d1', 'd2d1', 'd8d1'], hint: 'Conte atacantes em d1.', why: 'Dois atacam d1 e só um defende. A segunda torre dá o mate.', src: '2Yxt9' },
      { type: 'lance', prompt: 'Você está de brancas. A torre preta está em g2, mas a última fileira dele está fraca.', fen: '4r2k/6pp/2Q3b1/8/P2Pp3/4P3/1q4rP/R4R1K w - - 0 29', last: 'f2g2', line: ['c6e8', 'g6e8', 'f1f8'], hint: 'Dê a dama em e8.', why: 'A torre que guardava a última fileira sumiu. A sua dá mate em f8.', src: '44UhZ' },
      { type: 'ameaca', prompt: 'Agora o corredor é o seu. De brancas: que casa as pretas querem?', fen: '1r3rk1/p3ppbp/2pp2p1/7q/3N4/2P1Q3/PP3PPP/R1BR2K1 w - - 6 18', targets: ['d1'], threat: ['h5d1'], why: 'A dama toma a torre em d1. Depois vem mate na primeira fileira.', src: 'CkzCG' },
      { type: 'escolha', prompt: 'Você está de brancas. O rival quer torre em e1 com mate. Qual lance resolve?', fen: '4r1k1/7p/6p1/p4p2/1b5P/1P4B1/P1R2PP1/5K2 w - - 3 29', src: 'Bj2r5', options: [
        { text: 'Peão para f3', ok: true, why: 'O rei ganha a casa f2. Isso se chama abrir um respiro.', move: 'f2f3' },
        { text: 'Torre para c4', ok: false, why: 'A torre ataca o bispo, mas torre preta em e1 é mate.', move: 'c2c4' },
        { text: 'Bispo para c7', ok: false, why: 'O bispo não guarda e1. Torre em e1 é mate.', move: 'g3c7' },
      ] },
      { type: 'escolha', prompt: 'Qual hábito evita o mate do corredor?', options: [
        { text: 'Dar uma casa de fuga ao rei, com calma', ok: true, why: 'Um passo do peão da ponta já resolve. Isso se chama abrir um respiro.' },
        { text: 'Nunca fazer roque', ok: false, why: 'O roque é bom. Só falta dar uma casa de fuga ao rei depois.' },
        { text: 'Deixar a dama parada em casa', ok: false, why: 'Ela precisa jogar. Uma casa de fuga para o rei resolve melhor.' },
      ] },
    ],
  },
  'mates1-4': {
    xp: 20,
    steps: [
      { type: 'lance', prompt: 'Brancas dão mate em 1.', fen: '4R3/4R3/2p3rk/3p2p1/3r3p/5P2/6PP/6K1 w - - 2 41', last: 'g7h6', line: ['e8h8'], hint: 'O rei está na coluna h.', why: 'Torre em h8. A outra torre fecha a sétima fileira.', src: '6138Y' },
      { type: 'lance', prompt: 'Brancas dão mate em 1.', fen: '7r/2p2q1k/1bB1pQ1p/4P1p1/7P/6P1/6P1/7K w - - 0 36', last: 'f8f7', line: ['f6f7'], hint: 'A dama preta está sem defesa.', why: 'A dama toma em f7 e dá mate. As peças do rei tapam a fuga dele.', src: '26PAQ' },
      { type: 'lance', prompt: 'Pretas dão mate em 1.', fen: 'r3k3/3N4/p1p1p2q/5p2/2QP1P2/2N3R1/Pr6/5RK1 b q - 0 29', last: 'c5d7', line: ['h6h2'], hint: 'A torre em b2 ajuda.', why: 'Dama em h2. A torre em b2 fecha a segunda fileira.', src: 'FNitV' },
      { type: 'lance', prompt: 'Brancas dão mate em 1.', fen: '4r1k1/1p3p1p/p4QpB/4p3/4P2P/3PK3/1P6/3q3n w - - 0 26', last: 'a1d1', line: ['f6g7'], hint: 'O bispo em h6 protege uma casa.', why: 'Dama em g7, com o bispo de guarda. O rei não pode tomar.', src: 'AMprQ' },
      { type: 'lance', prompt: 'Brancas dão mate em 1.', fen: '6rk/2R4p/4pK2/1p1bN3/p2P3P/8/8/8 w - - 1 35', last: 'g3g8', line: ['e5f7'], hint: 'O rei está preso no canto. Quem salta?', why: 'Cavalo em f7. A torre e o peão pretos prendem o próprio rei, e o seu rei guarda g7.', src: '8aSf8' },
      { type: 'lance', prompt: 'Pretas dão mate em 1.', fen: '5q1k/2p2p2/3p3p/4pPPQ/1r6/8/2P5/K5RR b - - 0 33', last: 'b2a1', line: ['f8a8'], hint: 'Coluna a.', why: 'Dama em a8. A torre em b4 fecha a coluna b.', src: 'EYf4s' },
      { type: 'lance', prompt: 'Brancas dão mate em 1.', fen: '6rk/p1p2R2/2p2Npn/3pP3/2b5/8/PP3KPP/8 w - - 0 33', last: 'f5h6', line: ['f7h7'], hint: 'O cavalo em f6 ajuda.', why: 'Torre em h7. O cavalo protege a torre, então o rei não pode tomar.', src: 'HgXfK' },
      { type: 'lance', prompt: 'Brancas dão mate em 1.', fen: '4Q3/6bk/7r/8/2pP1p2/2P2N1P/Pq3PPK/8 w - - 0 42', last: 'b1b2', line: ['f3g5'], hint: 'O cavalo tem um salto bom.', why: 'Cavalo em g5 dá xeque e a dama fecha as saídas.', src: '3mBiY' },
      { type: 'lance', prompt: 'Pretas dão mate em 1.', fen: '8/5p1p/2p1k1p1/2P5/3RKP2/r7/5P1P/8 b - - 0 37', last: 'c4c5', line: ['f7f5'], hint: 'Até peão dá mate.', why: 'Peão em f5 dá xeque, protegido pelo peão em g6. O rei branco não tem casa.', src: 'GODv3' },
    ],
  },
  'mates1-5': {
    xp: 25,
    steps: [
      { type: 'texto', title: 'Ganhe do rei só', text: 'Você joga até o mate. Primeiro com duas torres. Depois com dama e rei.\nCuidado com o rei afogado.' },
      { type: 'partida', fen: '8/8/8/4k3/8/8/R7/1R4K1 w - - 0 1', me: 'w', botElo: 1500, goal: 'mate' },
      { type: 'partida', fen: '8/8/8/4k3/8/8/3Q4/4K3 w - - 0 1', me: 'w', botElo: 1500, goal: 'mate' },
    ],
  },
};
