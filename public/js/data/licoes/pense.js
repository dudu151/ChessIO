// Pare e pense. O hábito mais importante do site.
// src: posição tirada da base aberta de puzzles do Lichess (CC0).

export default {
  'pense-1': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'Por que a peça some?', text: 'Quase todo erro vem daqui: você olha só o seu plano.\nO rival também tem um. Aqui as brancas querem a casa f7.', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', last: 'd1h5', arrows: [{ from: 'h5', to: 'f7', kind: 'threat' }, { from: 'c4', to: 'f7', kind: 'threat' }], marks: [{ sq: 'f7', kind: 'threat' }] },
      { type: 'texto', title: 'As três perguntas', text: '1. O que o lance dele mudou?\n2. Ele tem xeque, captura ou ameaça?\n3. Meu lance é seguro?\nFaça as três em todo lance, nessa ordem.' },
      { type: 'ameaca', prompt: 'As brancas puseram a dama em h5. Que casa elas querem tomar?', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', last: 'd1h5', targets: ['f7'], threat: ['h5f7'], why: 'Dama e bispo miram f7. Só o rei defende essa casa. Dama em f7 é mate.' },
      { type: 'lance', prompt: 'Agora defenda. Pare o mate em f7.', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', last: 'd1h5', line: ['g7g6'], alt: [['d8e7', 'd8f6', 'g8h6']], hint: 'Feche o caminho da dama.', why: 'O peão em g6 fecha a linha da dama e ainda ataca ela. A dama tem de sair.' },
      { type: 'texto', title: 'Comece pelo xeque', text: 'Xeque obriga o rei a responder. Por isso ele vem primeiro.\nDepois veja as capturas. Por último, as ameaças.' },
      { type: 'ameaca', prompt: 'Você está de brancas. O cavalo preto tem um xeque que dói. Em que casa?', fen: 'r4rk1/pp3ppp/8/q3B3/3Q4/P1n1Pb2/5PPP/R4RK1 w - - 0 18', targets: ['e2'], threat: ['c3e2'], why: 'Cavalo em e2 dá xeque no rei e ataca a dama em d4 ao mesmo tempo. Você perderia a dama.', src: 'GNJtm' },
      { type: 'lance', prompt: 'Pare esse xeque duplo.', fen: 'r4rk1/pp3ppp/8/q3B3/3Q4/P1n1Pb2/5PPP/R4RK1 w - - 0 18', line: ['d4c3'], hint: 'Sua dama alcança o cavalo.', why: 'A dama toma o cavalo em c3. Se a dama preta tomar de volta, seu bispo em e5 toma a dama.', src: 'GNJtm' },
      { type: 'ameaca', prompt: 'Você está de pretas. Agora olhe as capturas. O que o bispo branco quer tomar?', fen: 'r1b1k3/p7/1pn1p1p1/1BN1bp2/1P6/P1P1B3/8/R6K b q - 1 32', targets: ['c6'], threat: ['b5c6'], why: 'O bispo toma o cavalo em c6 com xeque. Depois ele ainda pega a torre em a8.', src: '0Jq5M' },
      { type: 'ameaca', prompt: 'De pretas de novo. Dama e bispo brancos estão na mesma diagonal. Que casa eles miram?', fen: 'r2q1rk1/3p2pp/p3p1p1/1p2Q3/3B3b/2N5/PP3PKP/2RR4 b - - 2 19', targets: ['g7'], threat: ['e5g7'], why: 'Dama em g7 é mate. O bispo em d4 protege a dama, então o rei não pode tomar.', src: '5Wnda' },
      { type: 'escolha', prompt: 'O rival acabou de jogar. O que você faz primeiro?', options: [
        { text: 'Pergunto o que o lance dele mudou', ok: true, why: 'Isso. Primeiro o lance dele. Depois o seu plano.' },
        { text: 'Sigo o meu plano', ok: false, why: 'Seu plano pode ter ficado ruim com o lance dele. Olhe primeiro o que mudou.' },
        { text: 'Procuro uma captura para mim', ok: false, why: 'Boa pergunta, mas é a segunda. Antes veja o que ele quer.' },
      ] },
    ],
  },
  'pense-2': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'Treino de detetive', text: 'Estas posições são de partidas de verdade. Quem jogou não viu a ameaça e perdeu.\nAche a casa que o rival quer.' },
      { type: 'video', id: 'FfG2zt87Wcc', title: 'A Regra de Ouro que Previne 50% dos Erros no Xadrez', channel: 'GMEvandroBarbosa', lang: 'pt' },
      { type: 'ameaca', prompt: 'Você está de pretas. O que a dama branca quer tomar?', fen: 'r5k1/NQ3ppp/6q1/8/8/4B2P/1p3PPK/8 b - - 1 33', targets: ['a8'], threat: ['b7a8'], why: 'A dama toma a torre em a8. É mate na última fileira, porque seus peões prendem o rei.', src: 'FN4Gy' },
      { type: 'ameaca', prompt: 'Você está de brancas. Qual casa a dama preta mira?', fen: 'r2brnk1/5ppp/1p2p3/3pP1PQ/p1qP4/2P4R/PP1B1N1P/5R1K w - - 6 26', targets: ['f1'], threat: ['c4f1'], why: 'A dama toma a torre em f1. É mate. O rei em h1 não tem para onde ir.', src: '4dPhe' },
      { type: 'ameaca', prompt: 'Você está de pretas. Qual peça sua está sem defesa?', fen: 'r3k2r/3n1p2/8/3Q4/2n5/P7/1PP3PP/1K3b2 b kq - 0 27', targets: ['a8'], threat: ['d5a8'], why: 'A torre em a8 está solta. A dama toma com xeque.', src: '0cwjd' },
      { type: 'ameaca', prompt: 'Você está de pretas. Um lance branco acaba o jogo. Em que casa?', fen: 'k1b2Br1/p1Qp4/2pP4/1pP1p3/4q3/P6p/1P6/K4R2 b - - 3 42', targets: ['c8'], threat: ['c7c8'], why: 'A dama toma o bispo em c8. É mate. Seu rei está preso no canto.', src: '8uIdJ' },
      { type: 'ameaca', prompt: 'Você está de brancas. Dama e torre pretas miram a mesma casa. Qual?', fen: '8/6pk/6rp/3q4/8/7P/6P1/1Q2R2K w - - 4 40', targets: ['g2'], threat: ['d5g2'], why: 'As duas miram g2. Dama em g2 é mate, porque a torre protege a dama.', src: 'CJOYQ' },
      { type: 'ameaca', prompt: 'Você está de pretas. O cavalo branco tem um xeque. Em que casa?', fen: '6k1/p2b3p/1p2n1p1/2p5/2P1N2P/PP3PK1/8/3B4 b - - 5 34', targets: ['f6'], threat: ['e4f6'], why: 'Cavalo em f6 dá xeque e ataca o bispo em d7. Isso é um garfo.', src: '3JrBi' },
      { type: 'ameaca', prompt: 'Você está de pretas. Cuidado com o cavalo de novo. Para onde ele quer ir?', fen: '2q2rk1/7p/p2p2p1/2pN4/2P1p3/8/PP4PP/2Q3K1 b - - 1 24', targets: ['e7'], threat: ['d5e7'], why: 'Cavalo em e7 dá xeque e ataca a dama em c8.', src: 'ATPGF' },
      { type: 'ameaca', prompt: 'Você está de brancas. Qual salto do cavalo preto machuca?', fen: '4r1k1/pb3p1p/1p2p1p1/3p4/BP3n2/P1R5/5PPP/5RK1 w - - 0 26', targets: ['e2'], threat: ['f4e2'], why: 'Cavalo em e2 dá xeque e ataca a torre em c3.', src: 'BmMWf' },
      { type: 'ameaca', prompt: 'Poucas peças, mesmo cuidado. Você está de brancas. Onde a torre dá mate?', fen: '8/8/8/Rp3k1K/8/P4P2/8/1r6 w - - 1 44', targets: ['h1'], threat: ['b1h1'], why: 'Torre em h1 dá xeque na coluna h. O rei preto tapa todas as saídas. É mate.', src: '5kAjK' },
    ],
  },
  'pense-3': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'Antes de soltar a peça', text: 'Escolheu o lance? Espere.\nImagine a peça na casa nova e pergunte: o que ele toma agora? Que xeque ele ganha?' },
      { type: 'escolha', prompt: 'Você está de pretas. As brancas miram a sua torre em e8. Qual lance é seguro?', fen: '4r1k1/pbp2ppp/1p1r2q1/6b1/Q5N1/P1P2P1P/1P3NP1/R4R1K b - - 5 23', src: '9YmwX', options: [
        { text: 'Bispo para c6', ok: true, why: 'O bispo tapa a linha e ainda ataca a dama. Defender atacando é o melhor.', move: 'b7c6' },
        { text: 'Peão para a5', ok: false, why: 'O peão não tapa nada. A dama toma a torre em e8 e é mate.', move: 'a7a5' },
        { text: 'Bispo toma o peão em f3', ok: false, why: 'Um peão, mas a torre em e8 segue solta. A dama toma e é mate.', move: 'b7f3' },
      ] },
      { type: 'escolha', prompt: 'Você está de pretas. Sua torre em f8 está atacada. Qual lance é seguro?', fen: '5r1k/4Q1pp/2P2p2/3q4/3b4/6P1/7P/2R2K2 b - - 3 37', src: 'HpLVh', options: [
        { text: 'Torre para c8', ok: true, why: 'A torre foge e continua na última fileira. O rei fica protegido.', move: 'f8c8' },
        { text: 'Dama para e5', ok: false, why: 'Atacar a dama não basta. Ela toma a torre em f8 e é mate.', move: 'd5e5' },
        { text: 'Peão para h6', ok: false, why: 'A dama toma a torre em f8 com xeque. O peão não ajudou.', move: 'h7h6' },
      ] },
      { type: 'escolha', prompt: 'Você está de brancas. Qual lance é seguro?', fen: '5r1k/1p3pp1/p7/3R1nq1/8/5Q2/PP3PPP/2R3K1 w - - 0 25', src: 'GWjMx', options: [
        { text: 'Torre de c1 para e1', ok: true, why: 'A torre sai da mira da dama e continua guardando a primeira fileira.', move: 'c1e1' },
        { text: 'Torre toma o cavalo em f5', ok: false, why: 'Você ganha um cavalo e perde o jogo. A dama toma em c1 e vem o mate.', move: 'd5f5' },
        { text: 'Peão para h3', ok: false, why: 'A torre em c1 continua na mira. A dama toma com xeque.', move: 'h2h3' },
      ] },
      { type: 'texto', title: 'Peça que guarda não passeia', text: 'Nas posições que você viu, o erro foi tomar uma peça.\nTomar é bom. Mas antes veja o que a sua peça estava guardando.' },
      { type: 'escolha', prompt: 'Você está de brancas. Qual lance é seguro?', fen: 'r3kb1r/pp2nppp/8/q2N4/8/1p3Q2/P1P2PPP/R1B1R1K1 w kq - 0 14', src: '4BXXN', options: [
        { text: 'Bispo para f4', ok: true, why: 'O bispo sai para jogo e a torre de a1 passa a defender a de e1.', move: 'c1f4' },
        { text: 'Dama toma o peão em b3', ok: false, why: 'A dama preta toma a torre em e1. É mate.', move: 'f3b3' },
        { text: 'Cavalo para c7, com xeque', ok: false, why: 'O xeque parece forte, mas a dama preta toma o cavalo.', move: 'd5c7' },
      ] },
      { type: 'escolha', prompt: 'Você está de pretas. Qual lance é seguro?', fen: '5r1k/pr4pp/3Q4/q1p5/8/2P1PN1P/P1P2PP1/2K4R b - - 0 19', src: '8pFPm', options: [
        { text: 'Torre de f8 para d8', ok: true, why: 'A torre sai da mira e ataca a dama. A sua dama em a5 protege ela.', move: 'f8d8' },
        { text: 'Dama toma o peão em c3', ok: false, why: 'Um peão por um mate. A dama branca toma em f8 e acabou.', move: 'a5c3' },
        { text: 'Peão para c4', ok: false, why: 'A torre em f8 segue solta. A dama toma e é mate.', move: 'c5c4' },
      ] },
      { type: 'escolha', prompt: 'Você está de brancas. O cavalo preto está perto. Qual lance é seguro?', fen: 'r7/4k2p/p1Pp2p1/P4n2/1PQ5/7P/6K1/8 w - - 2 39', src: 'AkMbK', options: [
        { text: 'Rei para f2', ok: true, why: 'O rei sai do garfo e guarda a casa e3.', move: 'g2f2' },
        { text: 'Peão para b5', ok: false, why: 'Cavalo em e3 dá xeque no rei e ataca a dama em c4. Você perde a dama.', move: 'b4b5' },
        { text: 'Dama para d5', ok: false, why: 'Mesmo problema. Cavalo em e3 dá xeque e ataca a dama em d5.', move: 'c4d5' },
      ] },
      { type: 'lance', prompt: 'Agora jogue. De pretas: o cavalo branco quer um xeque duplo em d6. Resolva.', fen: '4k2r/1q1n1pb1/4p1pp/2p1P1B1/Pp2NP2/3Q4/2P3PP/3R2K1 b k - 1 23', line: ['e8g8'], hint: 'Tire o rei da coluna do meio.', why: 'Com o roque, o cavalo em d6 já não dá xeque. Sua dama tem tempo de sair.', src: 'DZ824' },
      { type: 'escolha', prompt: 'Você vai tomar uma peça. Qual é a última pergunta antes de soltar?', options: [
        { text: 'O que a minha peça deixou de guardar?', ok: true, why: 'Isso. Foi o que faltou nessas partidas.' },
        { text: 'Quantos pontos eu ganho?', ok: false, why: 'Isso você já sabe. O perigo é o que você deixa para trás.' },
        { text: 'Dá para ir mais rápido?', ok: false, why: 'Pressa é o que faz a peça sumir.' },
      ] },
    ],
  },
  'pense-4': {
    xp: 20,
    steps: [
      { type: 'texto', title: 'Ache e pare', text: 'Agora são dois passos.\nPrimeiro ache o que o rival quer. Depois ache o lance que estraga o plano dele.' },
      { type: 'ameaca', prompt: 'Você está de pretas. Que casa as brancas querem?', fen: 'r1bqk2r/ppp2p2/3p3p/8/2BpP1n1/2NP1Q2/PPP2PP1/R3R1K1 b kq - 1 13', targets: ['f7'], threat: ['f3f7'], why: 'Dama e bispo miram f7. Dama em f7 é mate.', src: 'ET4Qn' },
      { type: 'lance', prompt: 'Pare o mate e ainda ataque.', fen: 'r1bqk2r/ppp2p2/3p3p/8/2BpP1n1/2NP1Q2/PPP2PP1/R3R1K1 b kq - 1 13', line: ['g4e5'], hint: 'Um cavalo pode guardar f7 e atacar a dama.', why: 'Cavalo em e5 guarda f7. De quebra ataca a dama e o bispo.', src: 'ET4Qn' },
      { type: 'ameaca', prompt: 'Você está de brancas. Onde a dama preta dá mate?', fen: 'r1b1k2r/ppp2ppp/2p5/6q1/4P1n1/3P4/PPP3PP/RN1Q1BKR w kq - 0 9', targets: ['e3'], threat: ['g5e3'], why: 'Dama em e3 é mate. O cavalo em g4 protege ela e tapa o rei.', src: '7hpXQ' },
      { type: 'lance', prompt: 'Pare o mate.', fen: 'r1b1k2r/ppp2ppp/2p5/6q1/4P1n1/3P4/PPP3PP/RN1Q1BKR w kq - 0 9', line: ['d1d2'], hint: 'Sua dama pode guardar e3.', why: 'Dama em d2 guarda e3. Se ela trocar damas, a ameaça acaba.', src: '7hpXQ' },
      { type: 'ameaca', prompt: 'Você está de brancas. O que a torre preta quer tomar?', fen: 'r3r1k1/pb1N2bp/1qp3p1/3n1p2/2Q5/8/PPPP1PPP/RNB1R1K1 w - - 8 15', targets: ['e1'], threat: ['e8e1'], why: 'A torre toma em e1 com xeque. Sua torre está sem defesa.', src: 'CJW0k' },
      { type: 'lance', prompt: 'Resolva com força.', fen: 'r3r1k1/pb1N2bp/1qp3p1/3n1p2/2Q5/8/PPPP1PPP/RNB1R1K1 w - - 8 15', line: ['e1e8'], hint: 'Quem toma primeiro?', why: 'Você toma primeiro, com xeque. A outra torre toma de volta e seu cavalo pega a dama em b6.', src: 'CJW0k' },
      { type: 'ameaca', prompt: 'Você está de pretas. A torre branca está no fundo do seu lado. O que ela quer tomar?', fen: 'R1b1k2r/3p1pp1/1r1Bpn1p/1q6/2p5/3p1B2/3P1PPP/4QRK1 b k - 3 22', targets: ['c8'], threat: ['a8c8'], why: 'A torre toma o bispo em c8 e é mate. O bispo está solto.', src: 'FbJjY' },
      { type: 'lance', prompt: 'Guarde o bispo.', fen: 'R1b1k2r/3p1pp1/1r1Bpn1p/1q6/2p5/3p1B2/3P1PPP/4QRK1 b k - 3 22', line: ['e8d8'], hint: 'A peça mais perto é o próprio rei.', why: 'O rei em d8 defende o bispo. Às vezes o rei é o melhor defensor.', src: 'FbJjY' },
    ],
  },
  'pense-5': {
    xp: 25,
    steps: [
      { type: 'texto', title: 'Partida pensada', text: 'Jogue 12 lances contra o bot. O placar não importa. Importa não entregar peça.\nNa dúvida, toque em "O que ele quer?".' },
      { type: 'partida', me: 'w', botElo: 400, goal: 'limpa', moves: 12, erros: 3, fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' },
    ],
  },
};
