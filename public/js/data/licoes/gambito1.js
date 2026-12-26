// Seu primeiro gambito. Dar um peão e ganhar tempo.
// src: posição tirada da base aberta de puzzles do Lichess (CC0).

export default {
  'gambito1-1': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'Dar para receber', text: 'Gambito é dar um peão de propósito no começo.\nEm troca você ganha tempo (o rival gasta lances), centro ou caminhos livres.\nSe não ganhar nada disso, é só um peão perdido.', fen: 'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2', last: 'c2c4', arrows: [{ from: 'd5', to: 'c4', kind: 'threat' }], marks: [{ sq: 'c4', kind: 'ok' }] },
      { type: 'texto', title: 'Veja o que um peão compra', text: 'Aqui as brancas deram dois peões. É o Gambito Dinamarquês.\nOs dois bispos já miram o rei preto, que nem saiu de casa.', fen: 'rnbqkbnr/pppp1ppp/8/8/2B1P3/8/PB3PPP/RN1QK1NR b KQkq - 0 5', last: 'c1b2', arrows: [{ from: 'c4', to: 'f7', kind: 'ok' }, { from: 'b2', to: 'g7', kind: 'ok' }] },
      { type: 'video', id: 'a8iIhzII4GI', title: 'O que é um Gambito no jogo de Xadrez?', channel: 'Xadrez Nobre', lang: 'pt' },
      { type: 'ameaca', prompt: 'Você está de pretas e tomou tudo. A dama branca chegou. Que casa ela quer?', fen: 'rnbqkbnr/ppp2ppp/3p4/7Q/2B1P3/8/PB3PPP/RN2K1NR b KQkq - 1 6', last: 'd1h5', targets: ['f7'], threat: ['h5f7'], why: 'Dama e bispo miram f7: é mate. Aceitar tem preço. Pergunte sempre o que ele ganhou.' },
      { type: 'lance', prompt: 'De brancas, no mesmo gambito. As pretas moveram o cavalo e esqueceram algo. Mate em 1.', fen: 'rnbqkb1r/ppp2ppp/3p1n2/7Q/2B1P3/8/PB3PPP/RN2K1NR w KQkq - 2 7', last: 'g8f6', line: ['h5f7'], hint: 'Dama e bispo miram a mesma casa.', why: 'Dama em f7 é mate. O rival comeu peões e esqueceu do rei.', src: 'EQIHy' },
      { type: 'escolha', prompt: 'Quando o gambito vale a pena?', options: [
        { text: 'Quando minhas peças saem mais rápido', ok: true, why: 'O peão paga por peças ativas. Use elas logo, antes que ele se arrume.' },
        { text: 'Quando estou com pressa', ok: false, why: 'Pressa não é motivo. Você precisa receber algo pelo peão.' },
        { text: 'Sempre, peão vale pouco', ok: false, why: 'Um peão a menos pesa quando sobram poucas peças. Só dê se receber algo em troca.' },
      ] },
      { type: 'lance', prompt: 'Você está de brancas. As pretas foram comer com o bispo. Mate em 1.', fen: 'r2qkb1r/1p2pppp/p1n2n2/4N3/2B5/2N5/PP2bPPP/R1B2RK1 w kq - 0 11', last: 'g4e2', line: ['c4f7'], hint: 'O cavalo em e5 protege uma casa.', why: 'Bispo em f7 é mate, com o cavalo de guarda. Quem come demais atrasa a defesa.', src: '6SKJ1' },
      { type: 'lance', prompt: 'Agora de pretas. As brancas tomaram em e5 sem olhar. Mate em 1.', fen: 'r1b1k2r/1p1p1ppp/pqn5/4N3/4n3/P1B5/1PP1BPPP/R2QK2R b KQkq - 0 12', last: 'f3e5', line: ['b6f2'], hint: 'Sua dama em b6 olha longe.', why: 'Dama em f2 é mate, com o cavalo em e4 de guarda. Todo rei tem esse ponto fraco: f2 ou f7.', src: '3ypYo' },
      { type: 'escolha', prompt: 'O rival oferece um peão. Qual é a primeira pergunta?', options: [
        { text: 'O que ele ganha se eu tomar?', ok: true, why: 'É o hábito de sempre. Se a resposta for "nada", tome.' },
        { text: 'Quantos peões eu tenho?', ok: false, why: 'O número importa menos do que o ataque que ele ganha.' },
        { text: 'Posso recusar para sempre?', ok: false, why: 'Pode, mas primeiro veja se o peão é mesmo de graça.' },
      ] },
    ],
  },
  'gambito1-2': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'Gambito da Dama', text: 'Peão em d4, depois peão em c4. Você oferece o peão de c4.\nSe ele tomar, o seu centro fica livre.', fen: 'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2', last: 'c2c4', arrows: [{ from: 'c4', to: 'd5', kind: 'ok' }], marks: [{ sq: 'c4', kind: 'ok' }] },
      { type: 'escolha', prompt: 'Ele tomou. Qual lance usa bem o centro livre?', fen: 'rnbqkbnr/ppp1pppp/8/8/2pP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3', last: 'd5c4', soft: true, options: [
        { text: 'Peão para e4', ok: true, why: 'Dois peões no centro. E o bispo já mira o peão em c4.', move: 'e2e4' },
        { text: 'Peão para b3', ok: false, why: 'Ele troca em b3 e os seus peões daquele lado ficam fracos.', move: 'b2b3' },
        { text: 'Peão para a3', ok: false, why: 'Não faz nada pelo centro. Você deu um peão por tempo: use o tempo.', move: 'a2a3' },
      ] },
      { type: 'escolha', prompt: 'Ele quer segurar o peão com b5. Um peão guarda o outro, como uma corrente. Como você ataca?', fen: 'rnbqkbnr/p1p1pppp/8/1p6/2pP4/4P3/PP3PPP/RNBQKBNR w KQkq - 0 4', last: 'b7b5', soft: true, options: [
        { text: 'Peão para a4', ok: true, why: 'Bate na base. A corrente não aguenta.', move: 'a2a4' },
        { text: 'Bispo para e2', ok: false, why: 'Lance normal, mas não toca na corrente. Ele guarda o peão em paz.', move: 'f1e2' },
        { text: 'Peão para h3', ok: false, why: 'Longe da briga. A briga é em b5.', move: 'h2h3' },
      ] },
      { type: 'lance', prompt: 'Ele insistiu em guardar o peão. Castigue.', fen: 'rnbqkbnr/p3pppp/8/1p6/2pP4/4P3/1P3PPP/RNBQKBNR w KQkq - 0 6', last: 'c6b5', line: ['d1f3'], hint: 'Uma diagonal inteira ficou aberta até a8.', why: 'Dama em f3 ataca a torre em a8. Ele perde pelo menos uma peça. Segurar o peão custou caro.' },
      { type: 'escolha', prompt: 'Vez das brancas. O peão em d5 parece de graça: o cavalo em f6 está cravado, com a dama atrás. E aí?', fen: 'r1bqkb1r/pppn1ppp/5n2/3p2B1/3P4/2N5/PP2PPPP/R2QKBNR w KQkq - 0 6', last: 'e6d5', options: [
        { text: 'Peão para e3', ok: true, why: 'Calma. Peça para fora e nada solto.', move: 'e2e3' },
        { text: 'Cavalo toma em d5', ok: false, why: 'É cilada. O cavalo preto toma mesmo assim. Se você pegar a dama, vem bispo em b4 com xeque.', move: 'c3d5' },
      ] },
      { type: 'lance', prompt: 'Agora de pretas. As brancas caíram na cilada. Mostre por quê.', fen: 'r1bqkb1r/pppn1ppp/5n2/3N2B1/3P4/8/PP2PPPP/R2QKBNR b KQkq - 0 6', last: 'c3d5', line: ['f6d5', 'g5d8', 'f8b4'], hint: 'A cravada na dama não proíbe o lance.', why: 'Você deu a dama, mas o xeque em b4 obriga as brancas a devolver. No fim você tem uma peça a mais.' },
      { type: 'lance', prompt: 'Você está de brancas, em outra partida deste gambito. O cavalo em d5 está forte. Ache o garfo.', fen: 'rnb2rk1/1pp2ppp/p7/3Nbq2/3P4/8/PP2PPPP/R2QKB1R w KQ - 0 11', last: 'd6e5', line: ['d5e7', 'g8h8', 'e7f5'], hint: 'Xeque primeiro.', why: 'Cavalo em e7 dá xeque e ataca a dama em f5.', src: 'EDGPD' },
      { type: 'lance', prompt: 'De pretas, contra o gambito. O bispo branco tomou em c4 e ficou solto.', fen: 'r1b2rk1/pp3ppp/2nq1n2/8/2BN4/4P3/PP3PPP/R1BQK2R b KQ - 1 12', last: 'f1c4', line: ['d6b4', 'c1d2', 'b4c4'], hint: 'Um xeque de dama que também olha para c4.', why: 'Dama em b4 dá xeque e ataca o bispo em c4.', src: '8jvas' },
      { type: 'escolha', prompt: 'No Gambito da Dama ele recusou, com peão em e6. O que você faz?', options: [
        { text: 'Desenvolvo cavalos e bispo com calma', ok: true, why: 'O centro continua disputado. Peças para fora e rei seguro.' },
        { text: 'Avanço todos os peões', ok: false, why: 'Peão que avança não volta e larga casas. Tire as peças primeiro.' },
        { text: 'Saio com a dama para atacar', ok: false, why: 'Dama cedo vira alvo. Cavalos e bispos primeiro.' },
      ] },
    ],
  },
  'gambito1-3': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'Gambito Escocês', text: 'Peões em e4 e d4, cavalo em f3. Ele toma em d4.\nEm vez de tomar de volta, você põe o bispo em c4. Desenvolver primeiro, cobrar depois.', fen: 'r1bqkbnr/pppp1ppp/2n5/8/2BpP3/5N2/PPP2PPP/RNBQK2R b KQkq - 1 4', last: 'f1c4', arrows: [{ from: 'c4', to: 'f7', kind: 'ok' }], marks: [{ sq: 'd4', kind: 'hint' }] },
      { type: 'escolha', prompt: 'O que as brancas ganharam pelo peão?', fen: 'r1bqkbnr/pppp1ppp/2n5/8/2BpP3/5N2/PPP2PPP/RNBQK2R b KQkq - 1 4', last: 'f1c4', options: [
        { text: 'Duas peças fora e o rei quase no roque', ok: true, why: 'Tempo. O bispo mira f7 e o roque vem no próximo lance.' },
        { text: 'Nada, foi um erro', ok: false, why: 'Ganharam tempo: cavalo e bispo já jogam, e o roque está pronto.' },
        { text: 'Uma torre ativa', ok: false, why: 'A torre ainda dorme. Quem está ativo são o cavalo e o bispo.' },
      ] },
      { type: 'ameaca', prompt: 'Você está de pretas. O peão avançou para e5. O que ele ataca?', fen: 'r1bqkb1r/pppp1ppp/2n2n2/4P3/2Bp4/5N2/PPP2PPP/RNBQK2R b KQkq - 0 5', last: 'e4e5', targets: ['f6'], threat: ['e5f6'], why: 'O cavalo em f6. Peão que avança é ameaça.' },
      { type: 'escolha', prompt: 'Ainda de pretas. Qual é a melhor resposta?', fen: 'r1bqkb1r/pppp1ppp/2n2n2/4P3/2Bp4/5N2/PPP2PPP/RNBQK2R b KQkq - 0 5', last: 'e4e5', options: [
        { text: 'Peão para d5', ok: true, why: 'Contra-ataque: o peão bate no bispo. Ameaça responde ameaça.', move: 'd7d5' },
        { text: 'Cavalo de c6 toma em e5', ok: false, why: 'O outro cavalo toma de volta. Você deu uma peça por um peão.', move: 'c6e5' },
        { text: 'Cavalo de f6 para h5', ok: false, why: 'Cavalo na borda e sem defesa. As brancas atacam ele logo.', move: 'f6h5' },
      ] },
      { type: 'escolha', prompt: 'De brancas. Ele comeu mais um peão. Existe um golpe:', fen: 'r1bqk1nr/pppp1ppp/2n5/2b5/2B1P3/2p2N2/PP3PPP/RNBQK2R w KQkq - 0 6', last: 'd4c3', soft: true, options: [
        { text: 'Bispo toma f7, com xeque', ok: true, why: 'Você devolve a peça no próximo lance, e o rei dele fica no meio.', move: 'c4f7' },
        { text: 'Bispo para b3', ok: false, why: 'Recuar dá tempo para ele. Você já deu dois peões.', move: 'c4b3' },
        { text: 'Peão para h3', ok: false, why: 'Lance parado. Quem deu peão precisa de lance ativo.', move: 'h2h3' },
      ] },
      { type: 'lance', prompt: 'O rei tomou o bispo. Cobre a peça de volta.', fen: 'r1bq2nr/pppp1kpp/2n5/2b5/4P3/2p2N2/PP3PPP/RNBQK2R w KQ - 0 7', last: 'e8f7', line: ['d1d5'], hint: 'Um xeque que também ataca c5.', why: 'Dama em d5 dá xeque e ataca o bispo em c5. Você recupera a peça e o rei dele perdeu o roque.' },
      { type: 'lance', prompt: 'De brancas. O rei preto está preso. Mate em 1.', fen: 'r1bq2kr/ppp3p1/2n4p/2bpP1N1/3p1Q2/8/PPP2PPP/RNB2RK1 w - - 0 11', last: 'h7h6', line: ['f4f7'], hint: 'O cavalo em g5 ajuda.', why: 'Dama em f7 é mate, com o cavalo de guarda. Foi para isso que você deu o peão.', src: '5U9jT' },
      { type: 'lance', prompt: 'De brancas. As pretas tomaram mais um peão, em b2. Mate em 1.', fen: 'r1bq1bkr/ppp3pp/2n5/3pP1N1/8/5Q2/Pp3PPP/RNB1K2R w KQ - 0 11', last: 'c3b2', line: ['f3f7'], hint: 'Não olhe para b2. Olhe para o rei.', why: 'Dama em f7. Quem está atacando não para para comer.', src: 'DEvSE' },
      { type: 'lance', prompt: 'De pretas. As brancas tomaram em c6 e esqueceram do rei. Mate em 1.', fen: 'r1b1kb1r/ppp3pp/2Np1p2/4q3/2B1P1nP/8/PPP2PP1/RNBQ1RK1 b kq - 0 10', last: 'd4c6', line: ['e5h2'], hint: 'Dama e cavalo miram a mesma casa.', why: 'Dama em h2, com o cavalo em g4 de guarda. Gambito não dispensa olhar o rival.', src: '04dO2' },
    ],
  },
  'gambito1-4': {
    xp: 20,
    steps: [
      { type: 'escolha', prompt: 'Você está de pretas e aceitou o Gambito da Dama. E agora?', fen: 'rnbqkbnr/ppp1pppp/8/8/2pP4/4P3/PP3PPP/RNBQKBNR b KQkq - 0 3', last: 'e2e3', soft: true, options: [
        { text: 'Cavalo para f6', ok: true, why: 'Devolva o peão e desenvolva. É o jeito seguro de aceitar.', move: 'g8f6' },
        { text: 'Peão para b5', ok: false, why: 'Tentar segurar o peão enfraquece os seus peões. Vem peão em a4.', move: 'b7b5' },
        { text: 'Peão para f6', ok: false, why: 'Enfraquece o rei e tira a casa do cavalo.', move: 'f7f6' },
      ] },
      { type: 'escolha', prompt: 'De pretas, contra o Escocês. O que fazer com o peão em d4?', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq - 0 3', last: 'd2d4', soft: true, options: [
        { text: 'Tomar com o peão', ok: true, why: 'Resolva logo o centro. Depois desenvolva rápido.', move: 'e5d4' },
        { text: 'Defender com o peão em f6', ok: false, why: 'Enfraquece o rei e tira a casa do cavalo.', move: 'f7f6' },
        { text: 'Bispo para d6', ok: false, why: 'O bispo tapa o próprio peão em d7, e as brancas avançam em d5.', move: 'f8d6' },
      ] },
      { type: 'escolha', prompt: 'De brancas. As pretas também deram um peão: é o Contragambito Albin. O bispo em b4 está à mão. Qual lance é seguro?', fen: 'rnbqk1nr/ppp2ppp/8/4P3/1bP5/4p3/PP1B1PPP/RN1QKBNR w KQkq - 0 6', last: 'd4e3', options: [
        { text: 'Peão toma em e3', ok: true, why: 'Tire primeiro o peão perigoso. O bispo não foge.', move: 'f2e3' },
        { text: 'Bispo toma em b4', ok: false, why: 'Cilada. O peão toma em f2 com xeque e vira peça em g1.', move: 'd2b4' },
      ] },
      { type: 'lance', prompt: 'De pretas. Ele caiu. Castigue. Cuidado com a peça que você escolhe no fim.', fen: 'rnbqk1nr/ppp2ppp/8/4P3/1BP5/4p3/PP3PPP/RN1QKBNR b KQkq - 0 6', last: 'd2b4', line: ['e3f2', 'e1e2', 'f2g1n'], hint: 'O peão pode virar cavalo na promoção. Assim dá xeque.', why: 'Virou cavalo, com xeque. Se fosse dama, a torre tomaria sem problema. Depois vem bispo em g4 e a dama dele cai.' },
      { type: 'lance', prompt: 'De pretas. O rei branco tomou em f2. Ache o garfo.', fen: 'rn2k2r/pp3ppp/4bn2/3p4/5B2/Pq2PN2/1P1Q1KPP/RN3B1R b kq - 0 12', last: 'e2f2', line: ['f6e4', 'f2g1', 'e4d2'], hint: 'Xeque que também ataca a dama.', why: 'Cavalo em e4 dá xeque e ataca a dama em d2.', src: 'A3fHG' },
      { type: 'lance', prompt: 'De pretas. O rei branco saiu andando no Gambito do Rei. Mate em 1.', fen: 'rnb1k1nr/ppp2p1p/8/3P4/3P1p2/6q1/PPPK2P1/RNBQ1B1R b kq - 2 9', last: 'e1d2', line: ['g3e3'], hint: 'O peão em f4 protege uma casa.', why: 'Dama em e3. O peão em f4 guarda a dama.', src: '33ho7' },
      { type: 'lance', prompt: 'De brancas. O rei preto foi para f8. Mate em 1.', fen: 'rnb2knr/ppN2pbp/2p3p1/1B2p1B1/8/5q2/PPP3PP/2KR2NR w - - 2 13', last: 'e8f8', line: ['d1d8'], hint: 'A coluna d é sua.', why: 'Torre em d8. O bispo em g5 protege a torre e tapa e7.', src: 'GtSZE' },
      { type: 'escolha', prompt: 'Você aceitou um gambito e está com um peão a mais. Qual é a prioridade?', options: [
        { text: 'Tirar as peças e guardar o rei', ok: true, why: 'Se precisar, devolva o peão. O ataque dele acaba e o jogo fica igual ou melhor.' },
        { text: 'Segurar o peão a todo custo', ok: false, why: 'É assim que se perde para gambito. Devolva se for preciso.' },
        { text: 'Comer mais peões', ok: false, why: 'Cada peão custa um lance. Ele usa esse lance no ataque.' },
      ] },
    ],
  },
  'gambito1-5': {
    xp: 25,
    steps: [
      { type: 'texto', title: 'Jogue o gambito', text: 'Você está no Gambito Escocês, com um peão a menos e a vez.\nBispo em c4, roque, peças no ataque. São 12 lances.' },
      { type: 'partida', fen: 'r1bqkbnr/pppp1ppp/2n5/8/3pP3/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 4', me: 'w', botElo: 600, goal: 'limpa', moves: 12, erros: 2 },
    ],
  },
};
