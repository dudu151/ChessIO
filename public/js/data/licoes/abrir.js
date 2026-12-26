// Abra bem. Centro, peças para fora, rei seguro.
// src: posição tirada da base aberta de puzzles do Lichess (CC0).

export default {
  'abrir-1': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'Regra 1: centro', text: 'Abertura é o começo da partida. Ponha logo um peão no centro, as quatro casas do meio.\nEle abre caminho para a dama e o bispo, e tira casas do rival.', fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1', last: 'e2e4', marks: [{ sq: 'e4', kind: 'ok' }, { sq: 'd5', kind: 'hint' }, { sq: 'f5', kind: 'hint' }] },
      { type: 'escolha', prompt: 'Quais são as quatro casas do centro?', options: [
        { text: 'e4, d4, e5 e d5', ok: true, why: 'Quem manda nessas casas move as peças com mais facilidade.' },
        { text: 'a1, h1, a8 e h8', ok: false, why: 'Esses são os cantos. O centro é e4, d4, e5 e d5.' },
        { text: 'f2, f7, c2 e c7', ok: false, why: 'f2 e f7 são pontos fracos. O centro é e4, d4, e5 e d5.' },
      ] },
      { type: 'escolha', prompt: 'Primeiro lance das brancas. Qual ajuda mais?', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', soft: true, options: [
        { text: 'Peão para e4', ok: true, why: 'Ocupa o centro e abre a dama e o bispo.', move: 'e2e4' },
        { text: 'Peão para f3', ok: false, why: 'Enfraquece o rei e tira a melhor casa do cavalo.', move: 'f2f3' },
        { text: 'Peão para g4', ok: false, why: 'Tira a proteção do seu rei e não toma o centro.', move: 'g2g4' },
      ] },
      { type: 'texto', title: 'Regra 2: peças para fora', text: 'Cavalos e bispos primeiro. Isso se chama desenvolver. Cada peça joga uma vez.\nDama cedo vira alvo. Peão demais atrasa.', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', last: 'b8c6', arrows: [{ from: 'f1', to: 'c4', kind: 'ok' }, { from: 'b1', to: 'c3', kind: 'hint' }] },
      { type: 'escolha', prompt: 'Vez das brancas. Qual lance traz peça e ainda ataca?', fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', last: 'e7e5', soft: true, options: [
        { text: 'Cavalo para f3', ok: true, why: 'Sai do lugar, ataca o peão em e5 e prepara o roque.', move: 'g1f3' },
        { text: 'Dama para g4', ok: false, why: 'O cavalo preto sai para f6 e ataca a dama. Você gasta outro lance para fugir.', move: 'd1g4' },
        { text: 'Peão para h4', ok: false, why: 'Não ajuda o centro nem tira peça de casa.', move: 'h2h4' },
      ] },
      { type: 'ameaca', prompt: 'O hábito vale desde o lance 3. O peão preto avançou. O que ele quer tomar?', fen: 'rnbqkbnr/ppp1pppp/8/8/3pP3/2N5/PPPP1PPP/R1BQKBNR w KQkq - 0 3', last: 'd5d4', targets: ['c3'], threat: ['d4c3'], why: 'O peão ataca o cavalo em c3. Peão que avança também ameaça.' },
      { type: 'texto', title: 'Regra 3: rei seguro', text: 'Faça o roque cedo, até o lance 8 mais ou menos.\nO rei anda duas casas para o lado, e a torre pula para o outro lado dele.', fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', last: 'f8c5', arrows: [{ from: 'e1', to: 'g1', kind: 'ok' }, { from: 'h1', to: 'f1', kind: 'ok' }] },
      { type: 'escolha', prompt: 'Vez das brancas. Qual lance é bom e seguro?', fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', last: 'f8c5', options: [
        { text: 'Roque', ok: true, why: 'Rei guardado, torre em jogo. As três regras em cinco lances.', move: 'e1g1' },
        { text: 'Cavalo para g5', ok: false, why: 'A dama preta em d8 toma o cavalo. Pergunte sempre: meu lance é seguro?', move: 'f3g5' },
        { text: 'Bispo toma f7, com xeque', ok: false, why: 'O rei toma o bispo. Você perde 3 e ganha 1.', move: 'c4f7' },
      ] },
      { type: 'escolha', prompt: 'O rival atacou a sua peça no lance 4. O que vem antes das três regras?', options: [
        { text: 'Responder à ameaça', ok: true, why: 'Regra de abertura nunca vem antes da segurança da peça.' },
        { text: 'Fazer o roque', ok: false, why: 'O roque espera um lance. A peça atacada, não.' },
        { text: 'Pôr mais um peão no centro', ok: false, why: 'Primeiro salve a peça. Depois volte ao plano.' },
      ] },
    ],
  },
  'abrir-2': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'Por que rocar', text: 'No meio os peões somem cedo. Coluna sem peão é coluna aberta, e o rei fica na linha de tiro.\nVeja o que acontece com quem demora.' },
      { type: 'lance', prompt: 'Você está de brancas. O rei preto saiu para e7. Castigue: mate em 1.', fen: 'r1bq1b1r/ppppkBpp/8/4P3/8/8/PPP3PP/RNBn1RK1 w - - 1 9', last: 'e8e7', line: ['c1g5'], hint: 'Seu bispo de c1 ainda não jogou.', why: 'Bispo em g5 dá mate. O outro bispo e o peão em e5 tapam a fuga.', src: 'CLsaA' },
      { type: 'lance', prompt: 'Você está de brancas. O rei preto ficou no meio. Mate em 1.', fen: 'r2qkb1r/1pp1n1pp/p7/4Np2/2BP4/8/PPP3PP/RN1b1RK1 w kq - 0 12', last: 'g4d1', line: ['c4f7'], hint: 'Seu cavalo em e5 protege uma casa.', why: 'Bispo em f7 dá mate, protegido pelo cavalo. As peças pretas travam o próprio rei.', src: '6BQFc' },
      { type: 'escolha', prompt: 'Quando o roque é proibido?', options: [
        { text: 'Com o rei em xeque, ou passando por casa atacada', ok: true, why: 'E também se o rei ou a torre já saíram do lugar.' },
        { text: 'Depois do lance 10', ok: false, why: 'Não há prazo. Só não pode em xeque, por casa atacada, ou se rei ou torre já jogaram.' },
        { text: 'Quando a dama ainda está em casa', ok: false, why: 'No roque do lado do rei a dama não atrapalha. Proibido é em xeque ou por casa atacada.' },
      ] },
      { type: 'escolha', prompt: 'As brancas podem rocar agora?', fen: 'rn1qkbnr/p1pp1ppp/bp2p3/8/4P3/5NP1/PPPP1PBP/RNBQK2R w KQkq - 0 4', options: [
        { text: 'Não. O bispo em a6 ataca f1', ok: true, why: 'O rei passaria por f1, que está atacada. Feche a diagonal com o peão em d3.', illegal: 'e1g1' },
        { text: 'Sim. O caminho está vazio', ok: false, why: 'Vazio, mas atacado. O bispo em a6 mira f1, por onde o rei passa.' },
        { text: 'Não. Falta mover a dama', ok: false, why: 'A dama não fica no caminho desse roque. O problema é o bispo em a6.' },
      ] },
      { type: 'texto', title: 'Depois do roque', text: 'Os peões da frente são o muro do rei. Não mexa neles à toa.\nE olhe sempre quem mira g7 e h7, ou g2 e h2.', fen: 'r1bq1rk1/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 1', marks: [{ sq: 'f7', kind: 'ok' }, { sq: 'g7', kind: 'ok' }, { sq: 'h7', kind: 'ok' }, { sq: 'f2', kind: 'ok' }, { sq: 'g2', kind: 'ok' }, { sq: 'h2', kind: 'ok' }] },
      { type: 'ameaca', prompt: 'Você está de pretas e já rocou. O bispo branco e a dama miram a mesma casa. Qual?', fen: '1r2q1k1/2Q3p1/6pp/p7/P2B3P/1P2P1P1/5P2/6K1 b - - 3 42', targets: ['g7'], threat: ['c7g7'], why: 'Dama em g7 é mate, com o bispo em d4 protegendo.', src: '5eH7y' },
      { type: 'lance', prompt: 'Guarde o seu rei.', fen: '1r2q1k1/2Q3p1/6pp/p7/P2B3P/1P2P1P1/5P2/6K1 b - - 3 42', line: ['e8f8'], hint: 'A dama pode voltar para perto.', why: 'Dama em f8 guarda g7. Primeiro o rei, depois o resto.', src: '5eH7y' },
      { type: 'escolha', prompt: 'Seu rival não fez o roque. O que você procura?', options: [
        { text: 'Abrir colunas no meio', ok: true, why: 'Coluna aberta leva torre e dama direto ao rei dele.' },
        { text: 'Trocar todas as damas', ok: false, why: 'Sem damas o rei dele fica tranquilo. Melhor atacar.' },
        { text: 'Fechar o centro com peões', ok: false, why: 'Centro fechado protege o rei dele. Abra as colunas.' },
      ] },
    ],
  },
  'abrir-3': {
    xp: 15,
    steps: [
      { type: 'texto', title: 'O mate pastor', text: 'Dama e bispo contra f7. Dura quatro lances.\nQuem conhece nunca perde assim, e ainda sai melhor.', fen: 'rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 1 2', last: 'd1h5', arrows: [{ from: 'h5', to: 'f7', kind: 'threat' }], marks: [{ sq: 'f7', kind: 'threat' }] },
      { type: 'video', id: 'vt_jQgt5V4o', title: 'Aprenda a PUNIR quem tenta o MATE DO PASTOR!!', channel: 'Gato Mexicano', lang: 'pt' },
      { type: 'ameaca', prompt: 'Lance 2 e a dama já saiu. O que ela quer tomar agora?', fen: 'rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 1 2', last: 'd1h5', targets: ['e5'], threat: ['h5e5'], why: 'O peão em e5 está solto. E a dama tomaria com xeque.' },
      { type: 'escolha', prompt: 'Você está de pretas. Qual lance é o certo?', fen: 'rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 1 2', last: 'd1h5', options: [
        { text: 'Cavalo para c6', ok: true, why: 'Guarda o peão e tira uma peça de casa.', move: 'b8c6' },
        { text: 'Peão para g6', ok: false, why: 'Ataca a dama, mas ela toma em e5 com xeque e depois a torre em h8.', move: 'g7g6' },
        { text: 'Rei para e7', ok: false, why: 'A dama toma em e5 e é mate. Nunca saia com o rei assim.', move: 'e8e7' },
      ] },
      { type: 'escolha', prompt: 'Chegou o bispo. Qual lance perde na hora?', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', last: 'f1c4', options: [
        { text: 'Cavalo para f6', ok: true, why: 'Isso. Ataca a dama, mas esquece f7. A dama toma em f7 e é mate.', loses: 'g8f6' },
        { text: 'Peão para g6', ok: false, why: 'Esse é o melhor. Fecha a dama e ataca ela.' },
        { text: 'Dama para e7', ok: false, why: 'Esse serve. A dama guarda f7.' },
      ] },
      { type: 'lance', prompt: 'Defenda duas vezes seguidas. A dama vai insistir.', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', last: 'f1c4', line: ['g7g6', 'h5f3', 'g8f6'], alt: [['d8e7', 'd8f6', 'g8h6'], ['d8f6', 'd8e7', 'g8h6', 'f7f5', 'f7f6']], hint: 'Primeiro expulse a dama. Depois tape a coluna f.', why: 'Peão em g6, cavalo em f6. O ataque acabou e você já tem duas peças em jogo.' },
      { type: 'ameaca', prompt: 'Outra versão, com a dama em f3. Que casa ela quer?', fen: 'rnbqk1nr/pppp1ppp/8/2b1p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 3 3', last: 'd1f3', targets: ['f7'], threat: ['f3f7'], why: 'f7 de novo. O bispo em c4 ajuda a dama.' },
      { type: 'escolha', prompt: 'Você está de pretas. Pare o mate.', fen: 'rnbqk1nr/pppp1ppp/8/2b1p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 3 3', last: 'd1f3', options: [
        { text: 'Cavalo para f6', ok: true, why: 'Tapa a coluna f e entra em jogo. A dama em f3 ainda atrapalha o cavalo dela.', move: 'g8f6' },
        { text: 'Cavalo para c6', ok: false, why: 'Tira peça de casa, mas esquece f7. A dama toma e é mate.', move: 'b8c6' },
        { text: 'Peão para d6', ok: false, why: 'Abre o bispo, mas não guarda f7. A dama toma e é mate.', move: 'd7d6' },
      ] },
      { type: 'lance', prompt: 'A dama insiste e mira f7 por outra diagonal. Ataque ela.', fen: 'r1bqkb1r/pppp1p1p/2n2np1/4p3/2B1P3/1Q6/PPPP1PPP/RNB1K1NR b KQkq - 3 5', last: 'f3b3', line: ['c6d4'], hint: 'Um salto do cavalo ataca a dama e c2.', why: 'O cavalo ataca a dama e ameaça c2 com garfo. Quem saiu cedo com a dama só foge.' },
      { type: 'escolha', prompt: 'Por que não usar o mate pastor contra os outros?', options: [
        { text: 'Se o rival defende, a minha dama vira alvo', ok: true, why: 'Cada ataque à dama é um lance de graça para ele.' },
        { text: 'É proibido', ok: false, why: 'É permitido. Só é ruim contra quem sabe defender.' },
        { text: 'A dama não chega em f7', ok: false, why: 'Chega sim. O problema é quando o rival defende e a dama só foge.' },
      ] },
    ],
  },
  'abrir-4': {
    xp: 20,
    steps: [
      { type: 'lance', prompt: 'Você está de pretas. As brancas fizeram o roque do lado da dama e se distraíram. Mate em 1.', fen: 'r1b1k2r/1p3ppp/1q2pb2/p1N5/P4B2/8/1PPQ1PPP/2KR1B1R b kq - 0 13', last: 'b3c5', line: ['b6b2'], hint: 'Dama e bispo miram o mesmo peão.', why: 'Dama toma em b2. O bispo em f6 protege ela.', src: '94jAo' },
      { type: 'lance', prompt: 'Você está de brancas. O bispo preto em e5 está sem defesa. Tome com xeque.', fen: 'r1bqk1nr/pppp2pp/8/4b3/8/2N2Q2/P5PP/R1B1KB1R w KQkq - 0 12', last: 'd4e5', line: ['f3h5', 'g7g6', 'h5e5'], hint: 'Primeiro um xeque que olha para a quinta fileira.', why: 'Dama em h5 dá xeque e mira o bispo. Depois ela toma.', src: '8KPIR' },
      { type: 'lance', prompt: 'Você está de pretas. A dama branca tomou em d5. A sua está na mesma coluna.', fen: 'r1bqk2r/5ppp/p1nb4/2pQ4/8/1P2PN2/P3BPPP/R1B2RK1 b kq - 0 12', last: 'd1d5', line: ['d6h2', 'f3h2', 'd8d5'], hint: 'Tire o bispo do caminho com xeque.', why: 'O bispo dá xeque em h2 e abre a coluna. A dama branca cai.', src: '8ig1N' },
      { type: 'lance', prompt: 'Você está de pretas. O rei branco não rocou. Prenda a dama.', fen: 'N1bk1b1r/pp1p1pp1/5n1p/8/4q3/2Q1B3/PP3PPP/R3KB1R b KQ - 1 13', last: 'f4e3', line: ['f8b4'], hint: 'Um bispo pode chegar na diagonal do rei.', why: 'Isso é uma cravada: atrás da dama está o rei, então ela não pode sair da linha.', src: '0YWYB' },
      { type: 'lance', prompt: 'Você está de brancas. O rei preto ainda está no meio. Ache o xeque.', fen: 'r3kbnr/p4ppp/2p1bq2/8/2Q5/2N5/PPPP1PPP/R1B2RK1 w kq - 1 12', last: 'c8e6', line: ['c4c6', 'e8d8', 'c6a8'], hint: 'A dama toma um peão e olha para o canto.', why: 'Dama em c6 dá xeque e ataca a torre em a8.', src: 'GQhjR' },
      { type: 'lance', prompt: 'Você está de brancas. A diagonal do rei preto abriu. Mate em 1.', fen: 'rnb1qk1r/1p1pb2p/p6p/4PP2/2B5/2N5/PPP3PP/R1B2RK1 w - - 0 17', last: 'g7h6', line: ['c1h6'], hint: 'O bispo em c1 vê h6.', why: 'Bispo toma em h6. O outro bispo tapa f7 e o rei não tem casa.', src: '5ozwL' },
      { type: 'lance', prompt: 'Você está de brancas. O rei preto está preso pelas próprias peças. Mate em 1.', fen: 'r2qkb1r/1b1pnppp/p7/3Pp3/2N5/8/PP3PPP/R1BQKB1R w KQkq - 1 12', last: 'c8b7', line: ['c4d6'], hint: 'Cavalo salta por cima.', why: 'Cavalo em d6. É o mate abafado: as peças pretas fecham todas as casas.', src: '3STBi' },
      { type: 'lance', prompt: 'Você está de pretas. O rei branco ficou no meio e a coluna e abriu. Mate em 1.', fen: '2k1rb1r/pp5p/2N3p1/2pn1b2/8/2P3BP/PP1N1PP1/R1K2B1R b - - 0 15', last: 'e5c6', line: ['e8e1'], hint: 'Sua torre em e8.', why: 'Torre em e1. O bispo em f5 guarda b1 e c2. O rei não tem casa.', src: '5eGC9' },
    ],
  },
  'abrir-5': {
    xp: 25,
    steps: [
      { type: 'texto', title: 'Dez lances bons', text: 'Centro, peças, roque. São só dez lances, mas limpos.\nAntes de cada um: o que ele quer?' },
      { type: 'partida', me: 'w', botElo: 600, goal: 'limpa', moves: 10, erros: 1, fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' },
    ],
  },
};
