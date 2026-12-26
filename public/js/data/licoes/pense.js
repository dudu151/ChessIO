// Pare e pense. O hábito mais importante do site.
// src: posição tirada da base aberta de puzzles do Lichess (CC0).

export default {
  // Só palavra que as primeiras lições usam. Cada uma: explica, mostra, o aluno faz.
  'pense-0': {
    xp: 15,
    semCaixa: true,
    steps: [
      { type: 'texto', title: 'Captura', text: 'Captura é tomar uma peça do rival. A sua peça vai para a casa dela, e ela sai do jogo.\nAqui a torre pode capturar o cavalo.', fen: '6k1/5ppp/3n4/8/8/8/5PPP/3R2K1 b - - 0 1', arrows: [{ from: 'd1', to: 'd6', kind: 'ok' }], marks: [{ sq: 'd6', kind: 'ok' }] },
      { type: 'lance', prompt: 'Você está de brancas. Faça uma captura.', fen: '6k1/5pp1/7p/8/4n3/8/5PPP/4R1K1 w - - 0 1', line: ['e1e4'], hint: 'A torre anda reto. O que está na frente dela?', why: 'A torre tomou o cavalo em e4. Isso é uma captura.' },
      { type: 'texto', title: 'Peça solta', text: 'Peça solta é peça sem defesa: se você toma, ninguém toma de volta.\nO cavalo em a5 está solto. O bispo em d5 não, porque o peão guarda ele.', fen: '6k1/5ppp/4p3/n2b4/8/8/5PPP/R2R2K1 b - - 0 1', arrows: [{ from: 'a1', to: 'a5', kind: 'ok' }, { from: 'e6', to: 'd5', kind: 'hint' }], marks: [{ sq: 'a5', kind: 'ok' }] },
      { type: 'lance', prompt: 'Você está de brancas. A dama pode tomar o cavalo ou a torre. Tome a peça solta.', fen: '6k1/pp3pp1/1n5p/8/3Q2r1/8/5PPP/6K1 w - - 0 1', line: ['d4g4'], hint: 'Um peão guarda o cavalo. Quem guarda a torre?', why: 'Ninguém guardava a torre em g4. Se tomasse o cavalo, o peão tomaria a sua dama.' },
      { type: 'texto', title: 'Ameaça', text: 'Ameaça é o que o rival vai fazer no próximo lance se você não cuidar.\nAqui a torre preta mira o seu bispo. Se você se distrair, ela toma.', fen: '3r2k1/5ppp/8/8/3B4/8/5PPP/6K1 w - - 0 1', arrows: [{ from: 'd8', to: 'd4', kind: 'threat' }], marks: [{ sq: 'd4', kind: 'threat' }] },
      { type: 'ameaca', prompt: 'Você está de brancas. O bispo preto chegou em b7. Toque a peça que ele ameaça tomar.', fen: '6k1/1b3pp1/7p/8/4N3/8/5PPP/3R2K1 w - - 0 1', last: 'c8b7', targets: ['e4'], threat: ['b7e4'], why: 'O bispo mira o cavalo em e4, e o cavalo está solto. Essa é a ameaça.' },
      { type: 'texto', title: 'Xeque', text: 'Xeque é ataque ao rei. Quem leva xeque salva o rei na hora.\nSão três jeitos: fugir, tapar o caminho ou tomar quem ataca.', fen: '4k3/8/8/8/8/8/8/4R1K1 b - - 0 1', arrows: [{ from: 'e1', to: 'e8', kind: 'threat' }] },
      { type: 'lance', prompt: 'Você está de brancas. Tome uma peça e dê xeque no mesmo lance.', fen: 'n2b2k1/5pp1/7p/8/8/8/5PB1/3R2K1 w - - 0 1', line: ['d1d8'], hint: 'Qual captura também ataca o rei?', why: 'A torre tomou o bispo e ataca o rei. Ele tem de sair, e o cavalo em a8 fica para depois.' },
      { type: 'texto', title: 'Xeque-mate', text: 'Xeque-mate, ou só mate, é xeque sem saída. O jogo acaba na hora.\nAqui a torre dá xeque, e os peões pretos prendem o próprio rei.', fen: '4R1k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1', arrows: [{ from: 'e8', to: 'g8', kind: 'threat' }], marks: [{ sq: 'f7', kind: 'threat' }, { sq: 'g7', kind: 'threat' }, { sq: 'h7', kind: 'threat' }] },
      { type: 'lance', prompt: 'Você está de brancas. Dê o mate.', fen: '6k1/8/6K1/8/8/8/8/1Q6 w - - 0 1', line: ['b1b8'], hint: 'O seu rei já tapa as casas da frente. Falta o xeque.', why: 'A dama dá xeque lá do fundo. O seu rei tapa f7, g7 e h7. Sem saída: mate.' },
      { type: 'texto', title: 'Garfo', text: 'Garfo é uma peça atacando duas ao mesmo tempo. O rival só salva uma.\nAqui o cavalo ataca o rei e a torre. O rei sai, e a torre cai.', fen: 'r3k3/2N5/8/8/8/8/5PPP/6K1 b - - 0 1', arrows: [{ from: 'c7', to: 'e8', kind: 'ok' }, { from: 'c7', to: 'a8', kind: 'ok' }], marks: [{ sq: 'a8', kind: 'threat' }, { sq: 'e8', kind: 'threat' }] },
      { type: 'lance', prompt: 'Você está de brancas. Faça um garfo de cavalo: ataque o rei e a dama. Depois tome a dama.', fen: '2q3k1/5pp1/7p/3N4/8/8/5PPP/6K1 w - - 0 1', line: ['d5e7', 'g8h7', 'e7c8'], hint: 'Que salto do cavalo ataca g8 e c8?', why: 'O cavalo deu xeque e atacou a dama. O rei saiu, e você ganhou a dama.' },
    ],
  },
  // pedido: o enunciado diz o lance. O teste confere que ele é bom, não que é o único.
  'pense-roque': {
    xp: 15,
    semCaixa: true,
    steps: [
      { type: 'texto', title: 'O roque', text: 'No roque o rei anda duas casas para o lado, e a torre pula para o outro lado dele.\nÉ o único lance que mexe duas peças suas. No verde o rei para. No azul, a torre.', fen: '4k3/5ppp/8/8/8/8/5PPP/4K2R w K - 0 1', arrows: [{ from: 'e1', to: 'g1', kind: 'ok' }], marks: [{ sq: 'g1', kind: 'ok' }, { sq: 'f1', kind: 'hint' }] },
      { type: 'texto', title: 'Para que serve', text: 'O rei sai do meio e fica seguro atrás dos peões.\nA torre sai do canto e entra no jogo. Tudo em um lance só.', fen: '4k3/5ppp/8/8/8/8/5PPP/5RK1 b - - 0 1', marks: [{ sq: 'f2', kind: 'ok' }, { sq: 'g2', kind: 'ok' }, { sq: 'h2', kind: 'ok' }] },
      { type: 'lance', pedido: true, prompt: 'Você está de brancas. Aqui no site, mova só o rei, duas casas. A torre vai sozinha. Faça o roque pequeno.', fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5', line: ['e1g1'], hint: 'Leve o rei de e1 para g1.', why: 'O rei foi para g1 e a torre pulou para f1. Esse é o roque pequeno, para o lado da torre mais perto.' },
      { type: 'texto', title: 'Roque grande', text: 'Para o outro lado, o da dama, é o roque grande. O rei também anda duas casas.\nA torre anda mais: de a1 até d1.', fen: '4k3/5ppp/8/8/8/8/PPP2PPP/R3K3 w Q - 0 1', arrows: [{ from: 'e1', to: 'c1', kind: 'ok' }], marks: [{ sq: 'c1', kind: 'ok' }, { sq: 'd1', kind: 'hint' }] },
      { type: 'lance', prompt: 'Você está de brancas. Faça o roque grande. Depois tome a torre preta, que está solta.', fen: '3k4/ppp2ppp/8/8/8/8/1r3PPP/R3K3 w Q - 0 1', line: ['e1c1', 'd8e7', 'c1b2'], alt: [[], ['d1e1']], hint: 'Leve o rei de e1 para c1.', why: 'A torre pulou para d1 e deu xeque. O rei em c1 atacou a torre em b2 e ganhou ela.' },
      { type: 'texto', title: 'Quando não pode', text: '1. O rei ou essa torre já mexeu.\n2. Tem peça no meio, como o bispo aqui.\n3. O rei está em xeque.\n4. O rei passa ou cai em casa atacada.', fen: '4k3/5ppp/8/8/8/8/5PPP/4KB1R w K - 0 1', marks: [{ sq: 'f1', kind: 'threat' }] },
      { type: 'escolha', prompt: 'Você está de brancas. Pode fazer o roque agora?', fen: '5rk1/6pp/8/8/8/8/PPP3PP/4K2R w K - 0 1', options: [
        { text: 'Não pode. A torre preta ataca f1', ok: true, why: 'O rei passaria por f1, que está atacada. O rei não passa por ataque.', illegal: 'e1g1' },
        { text: 'Pode. O caminho está vazio', ok: false, why: 'Vazio, mas atacado: a torre em f8 mira f1, por onde o rei passa.' },
      ] },
      { type: 'escolha', prompt: 'Você está de brancas. E agora, pode ou não pode?', fen: '4r1k1/5ppp/8/8/8/8/PP3PPP/4K2R w K - 0 1', options: [
        { text: 'Não pode. O rei está em xeque', ok: true, why: 'O roque não serve para fugir de xeque. Primeiro saia do xeque de outro jeito.', illegal: 'e1g1' },
        { text: 'Pode. O rei foge do xeque', ok: false, why: 'A torre em e8 dá xeque. Em xeque, o roque é proibido.' },
      ] },
      { type: 'escolha', prompt: 'Você está de brancas. O bispo preto ataca a sua torre em h1. Pode ou não pode?', fen: '6k1/1b3ppp/8/8/8/8/PP3P1P/4K2R w K - 0 1', options: [
        { text: 'Pode. Só a torre está atacada', ok: true, why: 'A regra é do rei. Ele não está em xeque nem passa por ataque. E a torre ainda escapa.', legal: 'e1g1' },
        { text: 'Não pode. A torre está atacada', ok: false, why: 'Torre atacada pode. O que não pode é o rei em xeque, ou passar por casa atacada.' },
      ] },
      { type: 'escolha', prompt: 'O seu rei saiu de casa e depois voltou. Pode fazer o roque mais tarde?', options: [
        { text: 'Não. O rei já mexeu', ok: true, why: 'Mexeu uma vez, perdeu o roque até o fim da partida. Com a torre é igual.' },
        { text: 'Sim. Ele voltou para o lugar', ok: false, why: 'Voltar não adianta. Rei que mexeu perdeu o roque até o fim da partida.' },
      ] },
    ],
  },
  'pense-1': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'Por que a peça some?', text: 'Quase todo erro vem daqui: você olha só o seu plano.\nO rival também tem um. Aqui as brancas querem a casa f7.', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', last: 'd1h5', arrows: [{ from: 'h5', to: 'f7', kind: 'threat' }, { from: 'c4', to: 'f7', kind: 'threat' }], marks: [{ sq: 'f7', kind: 'threat' }] },
      { type: 'texto', title: 'As três perguntas', text: '1. O que o lance dele mudou?\n2. Ele tem xeque, captura ou ameaça?\n3. Meu lance é seguro?\nFaça as três em todo lance, nessa ordem.' },
      { type: 'ameaca', prompt: 'As brancas puseram a dama em h5. Que casa elas querem tomar?', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', last: 'd1h5', targets: ['f7'], threat: ['h5f7'], why: 'Dama e bispo miram f7. Só o rei defende essa casa. Dama em f7 é mate.' },
      { type: 'lance', prompt: 'Agora defenda. Pare o mate em f7.', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', last: 'd1h5', line: ['g7g6'], alt: [['d8e7', 'd8f6', 'g8h6']], hint: 'Feche o caminho da dama.', why: 'O peão em g6 fecha a linha da dama e ainda ataca ela. A dama tem de sair.' },
      { type: 'texto', title: 'Comece pelo xeque', text: 'Xeque obriga o rei a responder. Por isso ele vem primeiro.\nDepois veja as capturas. Por último, as ameaças.' },
      { type: 'ameaca', prompt: 'Você está de brancas. O cavalo preto tem um xeque que dói. Em que casa?', fen: 'r4rk1/pp3ppp/8/q3B3/3Q4/P1n1Pb2/5PPP/R4RK1 w - - 0 18', targets: ['e2'], threat: ['c3e2'], why: 'Cavalo em e2 dá xeque no rei e ataca a dama em d4 ao mesmo tempo. É um garfo: você perderia a dama.', src: 'GNJtm' },
      { type: 'lance', prompt: 'Pare esse garfo.', fen: 'r4rk1/pp3ppp/8/q3B3/3Q4/P1n1Pb2/5PPP/R4RK1 w - - 0 18', line: ['d4c3'], hint: 'Sua dama alcança o cavalo.', why: 'A dama toma o cavalo em c3. Se a dama preta tomar de volta, seu bispo em e5 toma a dama.', src: 'GNJtm' },
      { type: 'ameaca', prompt: 'Você está de pretas. Agora olhe as capturas. O que o bispo branco quer tomar?', fen: 'r1b1k3/p7/1pn1p1p1/1BN1bp2/1P6/P1P1B3/8/R6K b q - 1 32', targets: ['c6'], threat: ['b5c6'], why: 'O bispo toma o cavalo em c6 com xeque. Depois ele ainda pega a torre em a8.', src: '0Jq5M' },
      { type: 'ameaca', prompt: 'De pretas de novo. Dama e bispo brancos estão na mesma diagonal, a linha inclinada. Que casa eles miram?', fen: 'r2q1rk1/3p2pp/p3p1p1/1p2Q3/3B3b/2N5/PP3PKP/2RR4 b - - 2 19', targets: ['g7'], threat: ['e5g7'], why: 'Dama em g7 é mate. O bispo em d4 protege a dama, então o rei não pode tomar.', src: '5Wnda' },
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
      { type: 'ameaca', prompt: 'Você está de pretas. O que a dama branca quer tomar?', fen: 'r5k1/NQ3ppp/6q1/8/8/4B2P/1p3PPK/8 b - - 1 33', targets: ['a8'], threat: ['b7a8'], why: 'A dama toma a torre em a8. Fileira é a linha deitada. É mate na última fileira, porque seus peões prendem o rei.', src: 'FN4Gy' },
      { type: 'ameaca', prompt: 'Você está de brancas. Qual casa a dama preta mira?', fen: 'r2brnk1/5ppp/1p2p3/3pP1PQ/p1qP4/2P4R/PP1B1N1P/5R1K w - - 6 26', targets: ['f1'], threat: ['c4f1'], why: 'A dama toma a torre em f1. É mate. O rei em h1 não tem para onde ir.', src: '4dPhe' },
      { type: 'ameaca', prompt: 'Você está de pretas. Qual peça sua está sem defesa?', fen: 'r3k2r/3n1p2/8/3Q4/2n5/P7/1PP3PP/1K3b2 b kq - 0 27', targets: ['a8'], threat: ['d5a8'], why: 'A torre em a8 está solta. A dama toma com xeque.', src: '0cwjd' },
      { type: 'ameaca', prompt: 'Você está de pretas. Um lance branco acaba o jogo. Em que casa?', fen: 'k1b2Br1/p1Qp4/2pP4/1pP1p3/4q3/P6p/1P6/K4R2 b - - 3 42', targets: ['c8'], threat: ['c7c8'], why: 'A dama toma o bispo em c8. É mate. Seu rei está preso no canto.', src: '8uIdJ' },
      { type: 'ameaca', prompt: 'Você está de brancas. Dama e torre pretas miram a mesma casa. Qual?', fen: '8/6pk/6rp/3q4/8/7P/6P1/1Q2R2K w - - 4 40', targets: ['g2'], threat: ['d5g2'], why: 'As duas miram g2. Dama em g2 é mate, porque a torre protege a dama.', src: 'CJOYQ' },
      { type: 'ameaca', prompt: 'Você está de pretas. O cavalo branco tem um xeque. Em que casa?', fen: '6k1/p2b3p/1p2n1p1/2p5/2P1N2P/PP3PK1/8/3B4 b - - 5 34', targets: ['f6'], threat: ['e4f6'], why: 'Cavalo em f6 dá xeque e ataca o bispo em d7. Isso é um garfo.', src: '3JrBi' },
      { type: 'ameaca', prompt: 'Você está de pretas. Cuidado com o cavalo de novo. Para onde ele quer ir?', fen: '2q2rk1/7p/p2p2p1/2pN4/2P1p3/8/PP4PP/2Q3K1 b - - 1 24', targets: ['e7'], threat: ['d5e7'], why: 'Cavalo em e7 dá xeque e ataca a dama em c8.', src: 'ATPGF' },
      { type: 'ameaca', prompt: 'Você está de brancas. Qual salto do cavalo preto machuca?', fen: '4r1k1/pb3p1p/1p2p1p1/3p4/BP3n2/P1R5/5PPP/5RK1 w - - 0 26', targets: ['e2'], threat: ['f4e2'], why: 'Cavalo em e2 dá xeque e ataca a torre em c3.', src: 'BmMWf' },
      { type: 'ameaca', prompt: 'Poucas peças, mesmo cuidado. Você está de brancas. Onde a torre dá mate?', fen: '8/8/8/Rp3k1K/8/P4P2/8/1r6 w - - 1 44', targets: ['h1'], threat: ['b1h1'], why: 'Torre em h1 dá xeque na coluna h. Coluna é a linha em pé. O rei preto tapa todas as saídas. É mate.', src: '5kAjK' },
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
      { type: 'lance', prompt: 'Agora jogue. De pretas: o cavalo branco quer um garfo em d6, no rei e na dama. Tire o rei daí.', fen: '4k2r/1q1n1pb1/4p1pp/2p1P1B1/Pp2NP2/3Q4/2P3PP/3R2K1 b k - 1 23', line: ['e8g8'], hint: 'Leve o rei duas casas para o lado da torre.', why: 'O roque tirou o rei do meio. O cavalo em d6 já não dá xeque. Sua dama tem tempo de sair.', src: 'DZ824' },
      { type: 'escolha', prompt: 'Você vai tomar uma peça. Qual é a última pergunta antes de soltar?', options: [
        { text: 'O que a minha peça deixou de guardar?', ok: true, why: 'Isso. Foi o que faltou nessas partidas.' },
        { text: 'Quanto eu ganho com isso?', ok: false, why: 'Isso você já sabe. O perigo é o que você deixa para trás.' },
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
      { type: 'lance', prompt: 'Pare o mate.', fen: 'r1b1k2r/ppp2ppp/2p5/6q1/4P1n1/3P4/PPP3PP/RN1Q1BKR w kq - 0 9', line: ['d1d2'], hint: 'Sua dama pode guardar e3.', why: 'Dama em d2 guarda e3. Se ela tomar a sua dama, o cavalo toma de volta e a ameaça acaba.', src: '7hpXQ' },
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
