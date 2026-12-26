// Jogue com plano. Achar a pior peça e melhorar.
// src: posição tirada da base aberta de puzzles do Lichess (CC0).

export default {
  'plano-1': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'E quando não há ameaça?', text: 'Primeiro as três perguntas. Nada urgente?\nEntão ache a sua pior peça e dê trabalho a ela. Esse é o plano mais simples que existe.' },
      { type: 'texto', title: 'Cavalo na borda', text: 'No meio o cavalo alcança oito casas. No canto, duas.\nPeça ruim é peça que alcança pouco.', fen: '8/8/4k3/8/8/2N5/8/N3K3 w - - 0 1', arrows: [{ from: 'c3', to: 'd5', kind: 'ok' }, { from: 'c3', to: 'b5', kind: 'ok' }, { from: 'c3', to: 'e4', kind: 'ok' }, { from: 'c3', to: 'a4', kind: 'ok' }, { from: 'c3', to: 'e2', kind: 'ok' }, { from: 'c3', to: 'd1', kind: 'ok' }, { from: 'c3', to: 'b1', kind: 'ok' }, { from: 'c3', to: 'a2', kind: 'ok' }, { from: 'a1', to: 'b3', kind: 'bad' }, { from: 'a1', to: 'c2', kind: 'bad' }] },
      { type: 'video', id: 'J_TLd81LV08', title: 'Como encontrar o plano certo no meio-jogo? 3 passos simples!', channel: 'GMEvandroBarbosa', lang: 'pt' },
      { type: 'lance', prompt: 'De brancas. Qual cavalo está pior? Melhore ele.', fen: '2r1k2r/1p3ppp/p1n1p3/3p4/P2Pn3/4P1q1/NP5Q/R1B1NR1K w k - 2 19', line: ['a2c3'], hint: 'O cavalo em a2 está na borda.', why: 'O cavalo vai para c3 e ataca o centro. Agora ele joga.', src: '126Aa' },
      { type: 'escolha', prompt: 'De brancas. Qual é a sua pior peça?', fen: '3rbrk1/pp1q4/2p1p1p1/4Pp1p/2P1pP1Q/1P2P3/PB4PP/R4RK1 w - - 0 22', src: 'G8FuD', options: [
        { text: 'O bispo em b2', ok: true, why: 'O próprio peão em e5 tapa a diagonal dele.' },
        { text: 'A dama em h4', ok: false, why: 'A dama está ativa, perto do rei dele. O bispo em b2 bate no próprio peão.' },
        { text: 'A torre em f1', ok: false, why: 'A torre pode agir. Quem não vê nada é o bispo em b2, tapado pelo peão em e5.' },
      ] },
      { type: 'escolha', prompt: 'Como você melhora esse bispo?', fen: '3rbrk1/pp1q4/2p1p1p1/4Pp1p/2P1pP1Q/1P2P3/PB4PP/R4RK1 w - - 0 22', src: 'G8FuD', options: [
        { text: 'Bispo para a3', ok: true, why: 'Diagonal nova, e já ataca a torre em f8.', move: 'b2a3' },
        { text: 'Bispo para c1', ok: false, why: 'Continua sem trabalho. Em a3 ele tem uma diagonal aberta e um alvo.', move: 'b2c1' },
        { text: 'Torre de a1 para d1', ok: false, why: 'A dama dele toma a torre, com a outra torre atrás dela. Olhe a coluna d antes.', move: 'a1d1' },
      ] },
      { type: 'lance', prompt: 'De pretas. O bispo em c8 não jogou ainda. Dê trabalho a ele.', fen: 'r1bq1rk1/p4pp1/7p/2N1p3/2BbP3/3Q4/P4PPP/3R1RK1 b - - 0 16', line: ['c8g4'], hint: 'Ele pode atacar uma torre.', why: 'Bispo em g4 sai de casa e ataca a torre em d1. Desenvolver atacando é o melhor.', src: '5mNFU' },
      { type: 'escolha', prompt: 'De brancas. Todo mundo joga, menos um. Qual lance?', fen: 'r2qk2r/p1p3pp/1p1b1p2/3p4/3P4/1Q2P3/PPP3PP/RN3RK1 w kq - 0 15', src: 'AtDjZ', soft: true, options: [
        { text: 'Cavalo de b1 para c3', ok: true, why: 'A última peça entra e ataca o peão em d5.', move: 'b1c3' },
        { text: 'Rei para h1', ok: false, why: 'O rei está bem. O cavalo em b1 ainda dorme.', move: 'g1h1' },
        { text: 'Peão para h3', ok: false, why: 'Não ajuda ninguém. O cavalo em b1 espera a vez.', move: 'h2h3' },
      ] },
      { type: 'ameaca', prompt: 'Antes de qualquer plano: segurança. De brancas, o que a dama preta quer tomar?', fen: 'r3k1nr/pp4Qp/4p3/3pPp2/3n4/1PqBB3/P4PPP/R2K3R w kq - 1 16', targets: ['d3'], threat: ['c3d3'], why: 'O bispo em d3, com xeque, e o rei fica no meio. Primeiro isso, depois o plano.', src: '9KkC7' },
      { type: 'escolha', prompt: 'Qual é a ordem certa em todo lance?', options: [
        { text: 'Ameaça dele, golpe meu, pior peça', ok: true, why: 'Segurança, golpe, plano. Nessa ordem.' },
        { text: 'Pior peça, golpe meu, ameaça dele', ok: false, why: 'De trás para a frente. A ameaça dele vem primeiro.' },
        { text: 'Só a pior peça', ok: false, why: 'Se ele ameaça algo, o plano espera.' },
      ] },
    ],
  },
  'plano-2': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'Torre gosta de estrada', text: 'Coluna aberta é coluna sem peão.\nA torre ali entra no campo do rival. Coluna fechada, torre parada.', fen: '2r2rk1/pp3ppp/4p3/3p4/3P4/4P3/PP3PPP/R4RK1 w - - 0 1', marks: [{ sq: 'c1', kind: 'ok' }, { sq: 'c2', kind: 'ok' }, { sq: 'c3', kind: 'ok' }, { sq: 'c4', kind: 'ok' }, { sq: 'c5', kind: 'ok' }, { sq: 'c6', kind: 'ok' }, { sq: 'c7', kind: 'ok' }] },
      { type: 'escolha', prompt: 'De brancas. As pretas já têm torre na coluna c. O que você faz?', fen: '2r2rk1/pp3ppp/4p3/3p4/3P4/4P3/PP3PPP/R4RK1 w - - 0 1', soft: true, options: [
        { text: 'Torre de a1 para c1', ok: true, why: 'Dispute a estrada. Ela não pode ser só dele.', move: 'a1c1' },
        { text: 'Peão para h3', ok: false, why: 'Dá uma casa de fuga ao rei, mas entrega a coluna c.', move: 'h2h3' },
        { text: 'Peão para a3', ok: false, why: 'Enquanto isso a torre dele entra em c2.', move: 'a2a3' },
      ] },
      { type: 'escolha', prompt: 'De pretas. A sua torre em a8 está na mira da dama. Qual casa é a melhor?', fen: 'r2r2k1/p4p1p/2QNb1p1/2n1q3/8/6P1/P3PPBP/R4RK1 b - - 0 19', src: 'FSi1I', soft: true, options: [
        { text: 'Torre de a8 para b8', ok: true, why: 'Sai da mira e fica na coluna b, que está aberta.', move: 'a8b8' },
        { text: 'Peão para a5', ok: false, why: 'O peão não tira a torre da mira.', move: 'a7a5' },
        { text: 'Peão para h6', ok: false, why: 'Não resolve a torre em a8.', move: 'h7h6' },
      ] },
      { type: 'lance', prompt: 'De pretas. A coluna e está aberta até o fim. Mate em 2.', fen: 'r3rknR/1p3pp1/p1n5/3R4/8/7Q/PPP2P1P/1K6 b - - 0 26', last: 'd1d5', line: ['e8e1', 'd5d1', 'e1d1'], hint: 'Torre no fundo.', why: 'Torre em e1 dá xeque. A torre branca tapa, e você toma com mate. Foi a coluna que ganhou.', src: '58YaQ' },
      { type: 'ameaca', prompt: 'De pretas de novo. As torres brancas dominam a coluna d. Onde elas querem entrar?', fen: '1B2q1k1/p4p2/6pb/3R4/P4P2/6Pp/5K1P/3R4 b - - 0 40', targets: ['d8'], threat: ['d5d8'], why: 'Torre em d8 crava a sua dama no rei. Coluna aberta serve para os dois.', src: 'Hc0PC' },
      { type: 'texto', title: 'A sétima fileira', text: 'Torre na sétima come peões por trás e prende o rei.\nCom duas torres lá, costuma dar mate.', fen: '6k1/1R3ppp/p7/8/8/8/5PPP/6K1 w - - 0 1', arrows: [{ from: 'b7', to: 'f7', kind: 'ok' }, { from: 'b7', to: 'b8', kind: 'hint' }], marks: [{ sq: 'a7', kind: 'ok' }, { sq: 'c7', kind: 'ok' }, { sq: 'd7', kind: 'ok' }, { sq: 'e7', kind: 'ok' }, { sq: 'f7', kind: 'ok' }] },
      { type: 'escolha', prompt: 'De brancas. A coluna d é sua. Qual lance usa ela?', fen: 'r5k1/pp3ppp/2p5/8/8/2P5/PP3PPP/3R2K1 w - - 0 1', soft: true, options: [
        { text: 'Torre para d7', ok: true, why: 'Na sétima ela ataca o peão em b7 e prende a torre preta na defesa.', move: 'd1d7' },
        { text: 'Torre para a1', ok: false, why: 'Você sai da única coluna aberta.', move: 'd1a1' },
        { text: 'Torre para b1', ok: false, why: 'Sai da estrada para defender um peão que ninguém ataca.', move: 'd1b1' },
      ] },
      { type: 'lance', prompt: 'De pretas. Sua torre está na sétima dele, e a dama também. Mate em 2.', fen: '8/5k1p/8/2p5/4P3/5P1Q/Prq3rP/R5RK b - - 4 26', last: 'h4h3', line: ['g2h2', 'h3h2', 'c2h2'], hint: 'Tudo aponta para h2.', why: 'Torre toma em h2, a dama branca toma, a sua dama termina.', src: 'FJmcm' },
      { type: 'escolha', prompt: 'Você tem uma torre parada em a1. O que procura primeiro?', options: [
        { text: 'Uma coluna sem peão', ok: true, why: 'Sem coluna aberta, procure uma sem peão seu.' },
        { text: 'Um peão para defender', ok: false, why: 'Torre defendendo peão é torre presa. Procure uma coluna.' },
        { text: 'Uma casa perto do rei', ok: false, why: 'O rei já tem os peões. A torre quer uma coluna.' },
      ] },
    ],
  },
  'plano-3': {
    xp: 20,
    steps: [
      { type: 'escolha', prompt: 'De brancas. O cavalo em f3 pode melhorar. Para onde?', fen: '2rqr1k1/1n3p2/p1p4p/1p1p2p1/1P1Pn3/P1NQPNP1/2R3PP/2R3K1 w - - 3 26', src: 'G8TVl', options: [
        { text: 'Cavalo para e5', ok: true, why: 'No centro, dentro do campo dele. Ataca f7 e c6.', move: 'f3e5' },
        { text: 'Dama para e2', ok: false, why: 'A dama já está bem. O cavalo ganha mais.', move: 'd3e2' },
        { text: 'Peão para h3', ok: false, why: 'Seguro, mas lento. O cavalo tem uma casa ótima em e5.', move: 'h2h3' },
      ] },
      { type: 'escolha', prompt: 'O rei dele ficou no meio e você já rocou. Qual é o plano?', options: [
        { text: 'Abrir a coluna do meio', ok: true, why: 'Rei no meio odeia coluna aberta. Troque peões do centro.' },
        { text: 'Trocar as damas', ok: false, why: 'Sem damas o rei dele descansa. Ataque enquanto dá.' },
        { text: 'Fechar o centro', ok: false, why: 'Centro fechado protege o rei dele. Você quer o contrário.' },
      ] },
      { type: 'escolha', prompt: 'De pretas. O cavalo em f6 tapa o seu bispo. Para onde ele vai?', fen: '2r3k1/p1rbppbp/q2p1np1/1p1P4/1P2P3/P1NQ3P/1B2BPP1/1R3RK1 b - - 3 19', src: '2RIck', soft: true, options: [
        { text: 'Cavalo para h5', ok: true, why: 'Abre o bispo em g7 e mira a casa f4, perto do rei branco.', move: 'f6h5' },
        { text: 'Cavalo para e8', ok: false, why: 'Abre o bispo, mas o cavalo recua. Em h5 ele ataca.', move: 'f6e8' },
        { text: 'Bispo para e8', ok: false, why: 'O bispo recua sem motivo. Quem atrapalha é o cavalo.', move: 'd7e8' },
      ] },
      { type: 'escolha', prompt: 'De pretas. O bispo em c8 não jogou. Qual lance?', fen: 'r1b1k2r/p1q1bppp/2p2n2/2pp2B1/8/2P2N2/PP2QPPP/RN2R1K1 b kq - 1 12', src: '9veQw', soft: true, options: [
        { text: 'Bispo para e6', ok: true, why: 'Tira a última peça leve de casa e guarda o centro.', move: 'c8e6' },
        { text: 'Peão para h6', ok: false, why: 'Pergunta ao bispo, mas o seu bispo em c8 continua dormindo.', move: 'h7h6' },
        { text: 'Rei para f8', ok: false, why: 'Você perde o roque sem motivo.', move: 'e8f8' },
      ] },
      { type: 'escolha', prompt: 'Você está com um cavalo a mais. Qual é o plano?', options: [
        { text: 'Trocar peças, uma por uma', ok: true, why: 'Menos peças, mais peso para o cavalo extra.' },
        { text: 'Atacar com tudo já', ok: false, why: 'Não precisa arriscar. Trocando peças a vantagem cresce.' },
        { text: 'Trocar só os peões', ok: false, why: 'Guarde peões. Um deles vai virar dama.' },
      ] },
      { type: 'escolha', prompt: 'De brancas. O cavalo em e5 tem um salto que obriga ele a responder. Qual?', fen: '3r1rk1/1b2qppp/1p3b2/p2pN3/1p1Pn3/1P1NP1P1/P4PBP/2RQ1RK1 w - - 2 20', src: 'BDMRV', soft: true, options: [
        { text: 'Cavalo para c6', ok: true, why: 'Ataca a dama e a torre em d8. Ele precisa responder.', move: 'e5c6' },
        { text: 'Cavalo para g4', ok: false, why: 'Boa casa, mas sem atacar nada grande. Em c6 ele ataca a dama.', move: 'e5g4' },
        { text: 'Peão para h4', ok: false, why: 'Longe da ação. O cavalo pode atacar a dama agora.', move: 'h2h4' },
      ] },
      { type: 'escolha', prompt: 'De brancas. Sua torre em a3 está fora do jogo. Para onde?', fen: 'r2qr2k/ppp3pp/6n1/8/P3p3/R1P1R2P/B1P2PP1/4Q1K1 w - - 3 20', src: '9UvJ2', soft: true, options: [
        { text: 'Torre para b3', ok: true, why: 'A coluna b está livre dos seus peões, e o peão em b7 fica na mira.', move: 'a3b3' },
        { text: 'Peão para c4', ok: false, why: 'Tapa o seu próprio bispo em a2.', move: 'c3c4' },
        { text: 'Bispo para b3', ok: false, why: 'O bispo já está bem em a2. A torre é que precisa de casa.', move: 'a2b3' },
      ] },
      { type: 'escolha', prompt: 'Seu rei está sendo atacado. Qual é o plano?', options: [
        { text: 'Trocar as peças que atacam', ok: true, why: 'Sem atacante não há ataque. Troque damas se puder.' },
        { text: 'Seguir o meu ataque do outro lado', ok: false, why: 'Só se ele for mais rápido. Na dúvida, defenda primeiro.' },
        { text: 'Avançar os peões do meu rei', ok: false, why: 'Você tira o muro da frente do próprio rei.' },
      ] },
    ],
  },
  'plano-4': {
    xp: 20,
    steps: [
      { type: 'texto', title: 'Nem todo golpe grita', text: 'Às vezes o melhor lance não toma nem dá xeque. É o lance calmo.\nEle só cria duas ameaças, ou tira a última saída.' },
      { type: 'lance', prompt: 'De pretas. Um lance calmo do cavalo ataca duas torres.', fen: '5r1k/4b2p/1N4pP/p2B1p2/1p3P2/1Prn2P1/8/1K1R3R b - - 5 29', line: ['d3f2'], hint: 'Procure uma casa que veja d1 e h1.', why: 'Cavalo em f2 ataca as torres em d1 e h1. Só uma se salva.', src: 'HTTFp' },
      { type: 'lance', prompt: 'De brancas. Um lance do bispo ataca duas peças grandes.', fen: '4r3/1b4pk/p1q3rp/1p2pp2/3p1n1R/1B1P1PN1/PPPQ2PP/4R1K1 w - - 6 28', line: ['b3f7'], hint: 'A dama preta e a torre preta estão perto de f7.', why: 'Bispo em f7 ataca a dama e a torre em e8.', src: 'AgxOv' },
      { type: 'lance', prompt: 'De brancas. O cavalo preto está na frente do rei. Segure ele ali.', fen: '8/3n3k/8/2R4P/P5PK/1r6/8/8 w - - 9 71', last: 'e5d7', line: ['c5c7'], hint: 'Crave, não tome.', why: 'Torre em c7 crava o cavalo no rei. Ele não sai mais, e os seus peões andam.', src: '6P4ER' },
      { type: 'lance', prompt: 'De pretas. O seu peão quer virar dama, mas a torre branca guarda h1.', fen: '8/8/1bP1k3/1P6/4K3/8/1P5p/3R4 b - - 0 53', last: 'e3e4', line: ['b6g1', 'e4d3', 'h2h1q'], hint: 'Tape a primeira fileira.', why: 'Bispo em g1 fecha a linha da torre. O peão vira dama no próximo lance.', src: '3Ny08' },
      { type: 'lance', prompt: 'De brancas. Final é quando sobram poucas peças. Aqui só reis e peões. Quem corre mais?', fen: '8/7p/6p1/1p6/3KP3/k7/6PP/8 w - - 0 41', last: 'a4a3', line: ['e4e5'], hint: 'Conte os passos até a última fileira.', why: 'O peão avança e o rei preto está longe. Conte os passos antes de correr.', src: 'EdSLy' },
      { type: 'lance', prompt: 'De pretas. Nenhum peão pode ser tomado agora. Melhore o rei.', fen: '8/8/3k3p/1p3p2/1P3P2/3K3P/8/8 b - - 2 45', last: 'd4d3', line: ['d6d5'], hint: 'O rei quer ficar de frente para o outro.', why: 'Rei em d5. O rei branco tem de sair do caminho, e o seu entra.', src: '0Svz6' },
      { type: 'ameaca', prompt: 'Um lance calmo do rival também machuca. De brancas, qual casa o cavalo dele quer?', fen: '8/pp3k2/1n1p3p/2r3p1/1Q3p2/1Pn4P/P1P3q1/2KR2R1 w - - 0 26', targets: ['a2'], threat: ['c3a2'], why: 'Cavalo em a2 dá xeque e ataca a dama em b4.', src: '5zjSx' },
      { type: 'escolha', prompt: 'Você não achou xeque nem captura boa. E agora?', options: [
        { text: 'Procuro um lance que cria duas ameaças', ok: true, why: 'Ou que melhora a pior peça. Lance calmo também ganha.' },
        { text: 'Dou um xeque qualquer', ok: false, why: 'Xeque sem motivo ajuda o rei dele a achar casa melhor.' },
        { text: 'Movo um peão do roque', ok: false, why: 'Você enfraquece o seu rei sem ganhar nada.' },
      ] },
    ],
  },
  'plano-5': {
    xp: 25,
    steps: [
      { type: 'texto', title: 'Partida com plano', text: 'Abertura pronta, tudo igual. Agora é com você.\nAmeaça dele, golpe seu, pior peça. São 15 lances.' },
      { type: 'partida', fen: 'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1 w - - 1 7', me: 'w', botElo: 650, goal: 'limpa', moves: 15, erros: 2 },
    ],
  },
};
