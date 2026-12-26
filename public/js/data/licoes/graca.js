// Nada de graça. Contar quem ataca e quem defende.
// src: posição tirada da base aberta de puzzles do Lichess (CC0).

export default {
  'graca-1': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'O que é peça solta', text: 'Peça solta é peça sem defesa. O cavalo ataca o peão em e5, e ninguém guarda ele.\nPor isso as pretas costumam jogar cavalo em c6.', fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2', last: 'g1f3', arrows: [{ from: 'f3', to: 'e5', kind: 'threat' }, { from: 'b8', to: 'c6', kind: 'ok' }], marks: [{ sq: 'e5', kind: 'threat' }] },
      { type: 'lance', prompt: 'Você está de pretas. A dama deu xeque em h3. Quem defende ela?', fen: '4rr2/1p6/p3b3/3p1p2/6k1/2PB3Q/PP5P/5RK1 b - - 1 37', last: 'h6h3', line: ['g4h3'], hint: 'Olhe seu rei.', why: 'Ninguém defende a dama. O rei toma. Nem todo xeque é perigoso.', src: '4GdtH' },
      { type: 'lance', prompt: 'Você está de pretas. A dama branca tomou em b7. O que ficou solto?', fen: '7k/1Qp3p1/3p1q1p/3P4/1BP1p3/1K2P2b/P1P4r/R7 b - - 0 24', last: 'a7b7', line: ['f6a1'], hint: 'Olhe a diagonal da sua dama até o canto.', why: 'A torre em a1 está sem defesa, no fim da diagonal da sua dama.', src: '2ABX5' },
      { type: 'lance', prompt: 'Você está de pretas. Procure a peça branca sem defesa.', fen: '4r2k/p1p3p1/1pqp4/4b1Q1/2P5/1P3R1P/P2B1P2/6K1 b - - 0 30', last: 'f5g5', line: ['c6f3'], hint: 'Sua dama enxerga longe na diagonal.', why: 'A torre em f3 está solta. A dama toma de graça.', src: 'H35bv' },
      { type: 'lance', prompt: 'Você está de pretas. Um peão resolve. O que está de graça?', fen: 'r2q1k1r/1p2n1pp/2p1bp2/p7/1Q1PN3/4P3/3NBPPP/R1B1K2R b KQ - 1 16', last: 'b1d2', line: ['a5b4'], hint: 'Olhe o que está ao lado do peão em a5.', why: 'O peão toma a dama. O rival não olhou o que o peão ataca.', src: '61fmt' },
      { type: 'ameaca', prompt: 'Agora a peça solta é sua. Você está de brancas. O que as pretas querem tomar?', fen: 'r2qr1k1/pp1nbpp1/2p4p/3p4/3P3B/2N4P/PPP1QPP1/R4RK1 w - - 0 15', targets: ['h4'], threat: ['e7h4'], why: 'O bispo em e7 mira o seu em h4. Ninguém defende ele.', src: 'HWIZK' },
      { type: 'escolha', prompt: 'Como você salva o bispo em h4?', fen: 'r2qr1k1/pp1nbpp1/2p4p/3p4/3P3B/2N4P/PPP1QPP1/R4RK1 w - - 0 15', src: 'HWIZK', options: [
        { text: 'Troco os bispos em e7', ok: true, why: 'Você toma um bispo e ele toma outro. Fica igual, e nada fica solto.', move: 'h4e7' },
        { text: 'Levo a torre para e1', ok: false, why: 'O bispo continua solto. As pretas tomam e você perde uma peça.', move: 'f1e1' },
        { text: 'Rei para h1', ok: false, why: 'O rei não ajuda. O bispo em h4 some.', move: 'g1h1' },
      ] },
      { type: 'lance', prompt: 'Você está de pretas. O bispo deu xeque em d5. Responda.', fen: '3r2k1/6pp/2P2pb1/3Bp1P1/3p1P2/7P/P1r5/2RR2K1 b - - 1 30', last: 'g2d5', line: ['d8d5'], hint: 'Quem defende o bispo?', why: 'O bispo está solto. A torre toma, e o xeque acaba.', src: '5cAdL' },
      { type: 'escolha', prompt: 'Sua peça está solta e atacada. Quais são as três saídas?', options: [
        { text: 'Fugir, defender ou tomar quem ataca', ok: true, why: 'Isso. Olhe a captura primeiro. Às vezes ela resolve tudo.' },
        { text: 'Fugir, sempre', ok: false, why: 'Às vezes dá para defender, ou tomar quem ataca.' },
        { text: 'Atacar outra coisa e torcer', ok: false, why: 'Só funciona se a sua ameaça for maior. Na dúvida, resolva a sua peça.' },
      ] },
    ],
  },
  'graca-2': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'A conta', text: 'Antes de tomar, conte.\nMais atacantes que defensores: em geral dá para tomar. Número igual ou menor: a casa aguenta.\nTroca é cada um tomar uma peça do outro. Olhe os pontos: cavalo vale 3, peão vale 1. Não troque cavalo por peão.' },
      { type: 'escolha', prompt: 'Quantas peças brancas atacam o peão em d5?', fen: 'r1bqkb1r/pp3ppp/2n1pn2/3p4/3P4/2N1PN2/PP3PPP/R1BQKB1R w KQkq - 0 1', count: { sq: 'd5', by: 'w', n: 1 }, options: [
        { text: 'Uma', ok: true, why: 'Só o cavalo em c3. O peão em d4 ataca na diagonal, não para a frente.' },
        { text: 'Duas', ok: false, why: 'Só o cavalo em c3 chega lá. O peão em d4 toma na diagonal, não para a frente.' },
        { text: 'Três', ok: false, why: 'Só o cavalo em c3 chega em d5. A dama está tapada pelo peão.' },
      ] },
      { type: 'escolha', prompt: 'E quantas peças pretas defendem d5?', fen: 'r1bqkb1r/pp3ppp/2n1pn2/3p4/3P4/2N1PN2/PP3PPP/R1BQKB1R w KQkq - 0 1', count: { sq: 'd5', by: 'b', n: 3 }, options: [
        { text: 'Uma', ok: false, why: 'São três: o peão em e6, o cavalo em f6 e a dama em d8.' },
        { text: 'Duas', ok: false, why: 'São três: o peão em e6, o cavalo em f6 e a dama em d8.' },
        { text: 'Três', ok: true, why: 'Peão em e6, cavalo em f6 e dama em d8.' },
      ] },
      { type: 'escolha', prompt: 'Um ataca, três defendem. O que você joga?', fen: 'r1bqkb1r/pp3ppp/2n1pn2/3p4/3P4/2N1PN2/PP3PPP/R1BQKB1R w KQkq - 0 1', options: [
        { text: 'Bispo para d3', ok: true, why: 'Peça para fora, sem dar nada. Boa.', move: 'f1d3' },
        { text: 'Cavalo toma em d5', ok: false, why: 'Você ganha 1 ponto e perde 3. O peão toma o cavalo de volta.', move: 'c3d5' },
      ] },
      { type: 'escolha', prompt: 'O rival jogou peão para d6. Quantas peças brancas atacam f7?', fen: 'r1bqkb1r/ppp2ppp/2np1n2/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R w KQkq - 0 5', last: 'd7d6', count: { sq: 'f7', by: 'w', n: 2 }, options: [
        { text: 'Uma', ok: false, why: 'São duas: o cavalo em g5 e o bispo em c4.' },
        { text: 'Duas', ok: true, why: 'O cavalo em g5 e o bispo em c4.' },
        { text: 'Três', ok: false, why: 'São duas: cavalo e bispo. A dama em d1 ainda não chega.' },
      ] },
      { type: 'escolha', prompt: 'E quantas peças pretas defendem f7?', fen: 'r1bqkb1r/ppp2ppp/2np1n2/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R w KQkq - 0 5', last: 'd7d6', count: { sq: 'f7', by: 'b', n: 1 }, options: [
        { text: 'Nenhuma', ok: false, why: 'O rei defende. Mas rei é defensor fraco.' },
        { text: 'Uma', ok: true, why: 'Só o rei. Dois atacam, um defende.' },
        { text: 'Duas', ok: false, why: 'Só o rei. A dama em d8 não chega em f7.' },
      ] },
      { type: 'lance', prompt: 'Dois contra um. Tome do jeito que ataca mais coisas.', fen: 'r1bqkb1r/ppp2ppp/2np1n2/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R w KQkq - 0 5', last: 'd7d6', line: ['g5f7'], hint: 'O cavalo ataca a dama e a torre de uma vez.', why: 'Cavalo em f7 ataca a dama em d8 e a torre em h8. O rei não pode tomar, porque o bispo protege.' },
      { type: 'lance', prompt: 'Você está de pretas. Conte a defesa do bispo em f6 e jogue.', fen: '3q1k2/8/1pQPBB2/3P4/5p2/6r1/5K2/8 b - - 3 46', last: 'f3f2', line: ['d8f6'], hint: 'Quem defende f6? Ninguém?', why: 'Zero defensores. A dama toma de graça.', src: '1RztP' },
      { type: 'ameaca', prompt: 'Vez das brancas. Conte em d1. O que as pretas querem tomar?', fen: 'r2r4/ppp1kppp/2n1b3/8/1b2NB2/8/PPP2PPP/1K1R1B1R w - - 3 13', targets: ['d1'], threat: ['d8d1'], why: 'A torre em d8 mira a sua em d1. Se você distrair, ela toma com xeque.', src: 'Gik42' },
    ],
  },
  'graca-3': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'Quanto vale cada peça', text: 'Peão 1. Cavalo 3. Bispo 3. Torre 5. Dama 9.\nCavalo e bispo são as peças leves. O rei não tem preço.\nEsses números dizem se a troca é boa.' },
      { type: 'video', id: 'dwmauJBQR1c', title: 'VOCÊ PRECISA SABER AVALIAR UMA TROCA PARA EVOLUIR NO XADREZ! - GUIA DOS 0 AOS 2000', channel: 'Miya Chess', lang: 'pt' },
      { type: 'escolha', prompt: 'Você dá uma torre e ganha um bispo. Boa troca?', options: [
        { text: 'Não. Perco 2 pontos', ok: true, why: 'Torre vale 5. Bispo vale 3.' },
        { text: 'Sim. É uma por uma', ok: false, why: 'Conte pontos, não peças. Torre vale 5, bispo vale 3.' },
        { text: 'Tanto faz', ok: false, why: 'Dois pontos fazem falta no fim. Torre vale 5, bispo vale 3.' },
      ] },
      { type: 'escolha', prompt: 'Você dá bispo e cavalo. Ganha torre e peão. Isso no começo da partida. E aí?', options: [
        { text: 'Dá 6 a 6, mas duas peças jogam mais', ok: true, why: 'No começo a torre ainda dorme. Cavalo e bispo trabalham mais.' },
        { text: 'Ganhei 2 pontos', ok: false, why: 'São 6 pontos por 6. E no começo as duas peças ajudam mais que a torre.' },
        { text: 'Perdi 3 pontos', ok: false, why: 'A conta dá 6 por 6. O problema é outro: a torre demora a entrar em jogo.' },
      ] },
      { type: 'lance', prompt: 'Você está de brancas. Troque as torres. O que aparece depois?', fen: '8/5rk1/3p2p1/3np2p/P5nP/5RP1/2r2PB1/R5K1 w - - 0 33', last: 'f8f7', line: ['f3f7', 'g7f7', 'g2d5'], hint: 'A torre em f3 está tapando o seu bispo.', why: 'Você troca torre por torre. A linha do bispo abre, e ele toma o cavalo em d5 com xeque.', src: 'Ex63K' },
      { type: 'lance', prompt: 'Você está de brancas. Dê uma torre e ganhe a dama. Como?', fen: 'r7/p4nkr/1p6/3P2q1/2p3Q1/8/PP4PP/5R1K w - - 2 38', last: 'e7g5', line: ['f1f7', 'g7f7', 'g4g5'], hint: 'O cavalo em f7 é quem guarda a dama preta.', why: 'Você deu a torre, 5 pontos. Ganhou cavalo e dama, 12 pontos.', src: '9hL42' },
      { type: 'lance', prompt: 'Você está de pretas. Agora a conta muda. Procure o mate.', fen: '4r1k1/pp1n3p/6p1/2pP4/2P1RQ2/1Pq5/P4PPP/4R1K1 b - - 0 29', last: 'e2e4', line: ['c3e1', 'e4e1', 'e8e1'], hint: 'Dama por torre, e depois?', why: 'Você deu a dama, e a torre deu mate. Mate vale mais que qualquer conta.', src: '94yoR' },
      { type: 'escolha', prompt: 'Você está de brancas. Qual lance é bom?', fen: 'r2r4/ppp1kppp/2n1b3/8/1b2NB2/8/PPP2PPP/1K1R1B1R w - - 3 13', src: 'Gik42', options: [
        { text: 'Bispo para e2', ok: true, why: 'O bispo guarda a torre em d1 e abre caminho para a outra torre ajudar.', move: 'f1e2' },
        { text: 'Bispo toma o peão em c7', ok: false, why: 'Um peão, e a torre preta toma em d1 com mate. Conta ruim.', move: 'f4c7' },
        { text: 'Peão para g4', ok: false, why: 'A torre em d1 segue mal defendida. As pretas tomam com xeque.', move: 'g2g4' },
      ] },
      { type: 'escolha', prompt: 'Você tem uma torre a mais. Trocar as outras peças é bom?', options: [
        { text: 'Sim. Menos peças, menos perigo', ok: true, why: 'Com menos peças o rival não consegue complicar, e a sua torre decide.' },
        { text: 'Não. Preciso de todas', ok: false, why: 'Quando está na frente, trocar ajuda. O rival fica sem ataque.' },
        { text: 'Só troco peões', ok: false, why: 'Ao contrário: troque peças e guarde peões. Um deles pode chegar no fim e valer uma dama.' },
      ] },
    ],
  },
  'graca-4': {
    xp: 20,
    steps: [
      { type: 'lance', prompt: 'Você está de brancas. O peão preto vai chegar no fim e virar dama: é a promoção. O que está solto?', fen: '5bk1/5p1p/6p1/8/7P/1Q1qB1P1/2p2PK1/8 w - - 0 40', last: 'c3c2', line: ['b3d3'], hint: 'Duas damas se olham na mesma fileira.', why: 'A dama preta em d3 não tem defesa. Depois o seu bispo ainda para o peão.', src: 'CerEm' },
      { type: 'lance', prompt: 'Você está de pretas. Qual peça branca está sem guarda?', fen: '8/p7/1p5P/2pk2p1/4Rn2/2P5/6P1/7K b - - 0 55', last: 'h5h6', line: ['d5e4'], hint: 'O rei também captura.', why: 'A torre em e4 estava ao lado do seu rei, sem defesa.', src: '0KKVK' },
      { type: 'lance', prompt: 'Você está de pretas. Tome e acabe o jogo.', fen: '1r2r3/R4ppk/4p3/3bR1P1/5n2/3p1Q2/P6P/6BK b - - 0 29', last: 'e1e5', line: ['d5f3'], hint: 'Qual peça sua mira a dama branca?', why: 'O bispo toma a dama em f3 e dá mate. O rei em h1 não tem saída.', src: 'HbBjm' },
      { type: 'lance', prompt: 'Você está de brancas. A torre deu xeque. Quem toma?', fen: '8/1p6/p1k5/2p5/3p4/1P1K2r1/P1PR3r/4B3 w - - 6 42', last: 'g2g3', line: ['e1g3', 'h2d2', 'd3d2'], hint: 'Seu bispo olha para g3.', why: 'O bispo toma a torre. Quando a outra torre tomar em d2, o rei toma de volta.', src: '4rQ7F' },
      { type: 'lance', prompt: 'Você está de pretas. Dois presentes. Comece pelo que dá xeque.', fen: '2R1nk2/6p1/7p/7q/4Q3/4P1PB/5P2/7K b - - 0 38', last: 'h2h1', line: ['h5h3', 'h1g1', 'h3c8'], hint: 'A dama toma em h3 com xeque. E depois?', why: 'Xeque primeiro. O rei foge e a dama pega a torre em c8.', src: '5o2za' },
      { type: 'lance', prompt: 'Você está de brancas. A torre preta saiu da defesa. Aproveite.', fen: '5r1k/pr4pp/8/4pb2/1Q6/K3P2P/PPq5/R1B4R w - - 0 26', last: 'b8b7', line: ['b4f8'], hint: 'Quem guarda f8 agora?', why: 'A torre tomou em b7 e largou f8. A dama toma e é mate.', src: 'FSwhK' },
      { type: 'lance', prompt: 'Você está de brancas. As pretas tomaram em d1. Não tome de volta tão rápido.', fen: '2r3k1/5ppp/p3p3/4Nn2/5P2/P5P1/5PKP/2Rr4 w - - 0 28', last: 'd8d1', line: ['c1c8', 'd1d8', 'c8d8'], hint: 'Existe um xeque melhor.', why: 'Torre em c8 com xeque, e depois mate. Olhe o xeque antes de tomar de volta.', src: 'DQ39p' },
      { type: 'lance', prompt: 'Você está de pretas. Quem defende a torre em a1?', fen: 'k2r2B1/1pQ2R2/p2P4/2P3p1/1P1q3p/P7/6PP/R6K b - - 1 29', last: 'f1f7', line: ['d4a1', 'f7f1', 'a1f1'], hint: 'A dama vai até o canto da diagonal.', why: 'A torre estava solta. A dama toma com xeque e depois dá mate em f1.', src: 'C6Xk2' },
    ],
  },
  'graca-5': {
    xp: 25,
    steps: [
      { type: 'texto', title: 'Não perca peça', text: 'São 15 lances. Antes de cada um, ache as suas peças soltas.\nVocê pode errar feio só duas vezes.' },
      { type: 'partida', me: 'w', botElo: 450, goal: 'limpa', moves: 15, erros: 2, fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' },
    ],
  },
};
