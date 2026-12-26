// Guia de mates. Toda posição e linha daqui passa em tests/puzzles.test.mjs.
// kind 'padrao': treino com posições. kind 'final': treino contra o motor.
// steps.list[].moves: lances em SAN a partir da posição anterior.
// real: nome da lista em data/puzzles/mates.json (partidas reais do Lichess).

const A = (kind, ...pairs) => pairs.map((p) => ({ from: p.slice(0, 2), to: p.slice(2), kind }));
const M = (kind, squares) => squares.split(' ').map((sq) => ({ sq, kind }));

export const LEVELS = [
  { id: 1, name: 'Comece aqui', desc: 'Mates que decidem quase toda partida.' },
  { id: 2, name: 'Padrões de ataque', desc: 'Desenhos famosos. Viu uma vez, acha sempre.' },
  { id: 3, name: 'Finais difíceis', desc: 'Raros, mas treinam o time de peças.' },
];

export const MATES = [
  {
    id: 'torres', name: 'Escada de duas torres', kind: 'final', level: 1,
    idea: 'Uma torre fecha a fila. A outra dá xeque na fila seguinte.',
    when: 'Você tem duas torres, ou dama e torre, contra o rei. Não precisa do seu rei.',
    pattern: { fen: '1R4k1/R7/8/8/8/8/8/6K1 b - - 0 1', arrows: [...A('bad', 'b8g8'), ...A('hint', 'a7h7')], marks: M('hint', 'f7 g7 h7'), note: 'A torre de b8 dá o xeque. A de a7 fecha a fila de baixo. O rei não tem saída.' },
    steps: { fen: '8/8/8/4k3/8/8/8/RR4K1 w - - 0 1', list: [
      { moves: 'Ra4', text: 'Torre em a4. O rei não passa mais da fila 4.', arrows: A('hint', 'a4h4') },
      { moves: 'Kd5 Rb5+', text: 'A outra torre dá xeque na fila 5. O rei tem que subir.', arrows: A('ok', 'b5d5') },
      { moves: 'Kc6 Rh5', text: 'O rei atacou a torre. Leve ela para longe, na mesma fila. Nada de graça.', arrows: A('hint', 'h5a5') },
      { moves: 'Kd6 Ra6+', text: 'Suba a escada: xeque na fila 6.', arrows: A('ok', 'a6d6') },
      { moves: 'Kc7 Rh7+', text: 'Xeque na fila 7. O rei cai na última.', arrows: A('ok', 'h7c7') },
      { moves: 'Kb8 Rg6', text: 'O rei ia atacar a torre de a6. Ela foge para longe.', arrows: A('hint', 'g6g8') },
      { moves: 'Kc8 Rg8#', text: 'Último degrau. Mate.', arrows: A('bad', 'g8c8') },
    ] },
    train: { limit: 15, tip: 'Rei chegou perto da torre? Leve ela para o outro lado do tabuleiro.', starts: ['8/8/8/4k3/8/8/8/RR4K1 w - - 0 1', '8/8/3k4/8/8/8/8/R5KR w - - 0 1', '8/8/8/3k4/8/8/6K1/Q6R w - - 0 1'] },
  },
  {
    id: 'dama', name: 'Dama e rei', kind: 'final', level: 1,
    idea: 'A dama prende o rei na borda. Seu rei chega e protege o mate.',
    when: 'Você coroou um peão e o rival só tem o rei. É o final mais comum de todos.',
    pattern: { fen: '6k1/6Q1/6K1/8/8/8/8/8 b - - 0 1', arrows: [...A('bad', 'g7g8'), ...A('ok', 'g6g7')], marks: M('hint', 'f8 h8 f7 h7'), note: 'A dama cola no rei e tira todas as casas. Seu rei protege a dama.' },
    steps: { fen: '8/8/4k3/8/8/5K2/8/2Q5 w - - 0 1', list: [
      { moves: 'Qc5', text: 'Dama a um pulo de cavalo do rei. Ela não dá xeque: ela aperta a caixa.', arrows: A('hint', 'c5e6') },
      { moves: 'Kf6 Qd5', text: 'O rei andou. A dama copia o passo dele e a caixa diminui.', arrows: A('hint', 'd5f6') },
      { moves: 'Kg6 Qe5', text: 'Copie de novo. Sempre a um pulo de cavalo.', arrows: A('hint', 'e5g6') },
      { moves: 'Kf7 Qd6 Kg7 Qe6 Kh7 Qf6 Kg8', text: 'O rei chegou na borda. Pare de copiar agora.', marks: M('bad', 'g8') },
      { moves: 'Qe7', text: 'Dama na fila 7. O rei fica preso na última, com duas casas. Assim não afoga.', arrows: A('hint', 'e7h7'), marks: M('ok', 'g8 h8') },
      { moves: 'Kh8 Kg4 Kg8 Kg5 Kh8 Kg6', text: 'Agora traga o seu rei. O rival só anda de um lado para o outro.', arrows: A('hint', 'f3g6') },
      { moves: 'Kg8 Qg7#', text: 'Dama colada no rei, protegida pelo seu rei. Mate.', arrows: A('ok', 'g6g7') },
    ] },
    train: { limit: 20, tip: 'Antes de mover a dama, veja se o rei rival ainda tem casa. Sem casa e sem xeque é empate.', starts: ['7k/4Q3/8/8/5K2/8/8/8 w - - 0 1', '8/8/4k3/8/8/8/8/2Q1K3 w - - 0 1', '8/8/8/4k3/8/8/8/2K4Q w - - 0 1'] },
  },
  {
    id: 'torre', name: 'Torre e rei', kind: 'final', level: 1,
    idea: 'Reis de frente, torre dá xeque do lado. O rei rival recua uma fila.',
    when: 'Sobrou uma torre contra o rei. Precisa do seu rei junto o tempo todo.',
    pattern: { fen: '4k2R/8/4K3/8/8/8/8/8 b - - 0 1', arrows: A('bad', 'h8e8'), marks: M('hint', 'd7 e7 f7'), note: 'Seu rei, de frente, tira as três casas de baixo. A torre fecha a fila.' },
    steps: { fen: '8/8/4k3/8/4K3/8/8/7R w - - 0 1', list: [
      { moves: 'Rh6+', text: 'Os reis estão de frente. É a hora do xeque. O rei recua.', arrows: A('ok', 'h6e6') },
      { moves: 'Kd7 Ke5', text: 'Traga seu rei para perto. A torre já segura a fila 6.', arrows: A('hint', 'h6a6') },
      { moves: 'Kc7 Kd5 Kb7 Kc5 Ka7 Kb5', text: 'Siga o rei até a borda. Fique um passo atrás dele.', arrows: A('hint', 'e5b5') },
      { moves: 'Kb7 Rh7+', text: 'Ele voltou e ficou de frente. Xeque. Caiu na última fila.', arrows: A('ok', 'h7b7') },
      { moves: 'Kc8 Kb6 Kd8 Kc6 Ke8 Kd6 Kf8 Ke6', text: 'Siga de novo, um passo atrás.', arrows: A('hint', 'b6e6') },
      { moves: 'Kg8 Ra7', text: 'O rei atacou a torre. Ela corre para longe, na mesma fila.', arrows: A('hint', 'a7h7') },
      { moves: 'Kh8 Kf6 Kg8 Kg6', text: 'O rei bateu no canto e teve que voltar. Reis de frente outra vez.', marks: M('hint', 'f7 g7 h7') },
      { moves: 'Kh8 Ra8#', text: 'Torre na última fila. Mate.', arrows: A('bad', 'a8h8') },
    ] },
    train: { limit: 35, tip: 'Reis de frente: xeque. Reis fora de frente: ande com o rei ou espere com a torre.', starts: ['3k4/7R/8/3K4/8/8/8/8 w - - 0 1', '8/8/4k3/8/4K3/8/8/7R w - - 0 1', '8/8/8/4k3/8/8/8/4K2R w - - 0 1'] },
  },
  {
    id: 'corredor', name: 'Mate do corredor', kind: 'padrao', level: 1, real: 'corredor',
    idea: 'O rei fica preso atrás dos próprios peões. Torre ou dama entra na última fila.',
    when: 'O rival rocou, não abriu janela e a última fila ficou sem defesa. Cuide da sua também.',
    pattern: { fen: '4R1k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1', arrows: A('bad', 'e8g8'), marks: M('threat', 'f7 g7 h7'), note: 'Os peões de f7, g7 e h7 prendem o próprio rei.' },
    steps: { fen: 'r2r2k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1', list: [
      { text: 'Conte quem defende d8: as torres de d8 e a8. Quem ataca: dama e torre. Dois contra dois?', arrows: [...A('ok', 'd2d8'), ...A('threat', 'a8d8')], marks: M('threat', 'f7 g7 h7') },
      { moves: 'Qxd8+', text: 'A dama entra com xeque. O rei não tem casa. O rival tem que capturar.', arrows: A('ok', 'd8g8') },
      { moves: 'Rxd8 Rxd8#', text: 'A torre captura de volta. Ninguém mais defende. Mate.', arrows: A('bad', 'd8g8') },
    ] },
    train: [
      { fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', moves: ['d1d8'], hint: 'A última fila está vazia.', why: 'O rei não passa pelos próprios peões.' },
      { fen: '3r2k1/5ppp/8/8/8/8/3R1PPP/3R2K1 w - - 0 1', moves: ['d2d8'], hint: 'Quantos defendem d8?', why: 'A torre de d1 protege a de d8.' },
      { fen: 'r2r2k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1', moves: ['d2d8', 'a8d8', 'd1d8'], hint: 'Vale dar a dama se vem mate.', why: 'Dois atacantes, um defensor de verdade. A última fila cai.' },
    ],
  },
  {
    id: 'apoio', name: 'Mate de apoio', kind: 'padrao', level: 1, real: 'apoio',
    idea: 'A dama cola no rei rocado. Outra peça protege a dama.',
    when: 'Você tem peão em f6 ou h6, ou bispo mirando g7 ou h7. A dama só precisa chegar.',
    pattern: { fen: '5rk1/5pQp/5P2/8/8/8/5PPP/6K1 b - - 0 1', arrows: [...A('bad', 'g7g8'), ...A('ok', 'f6g7')], marks: M('hint', 'h8 h7'), note: 'A dama em g7 tira tudo. O peão de f6 é o apoio: o rei não pode capturar.' },
    steps: { fen: 'r4rk1/pp3p1p/2p2Pp1/8/8/8/PP1Q1PPP/6K1 w - - 0 1', list: [
      { text: 'O peão de f6 mira g7. Falta a dama chegar lá.', arrows: A('ok', 'f6g7'), marks: M('hint', 'g7') },
      { moves: 'Qh6', text: 'Dama em h6. A ameaça é mate em g7. E g7 não tem defesa.', arrows: A('threat', 'h6g7') },
      { moves: 'Kh8 Qg7#', text: 'Dama em g7, com apoio do peão. Mate.', arrows: A('ok', 'f6g7') },
    ] },
    train: [
      { fen: '5rk1/5p1p/5P1Q/8/8/8/5PPP/6K1 w - - 0 1', moves: ['h6g7'], hint: 'Que casa o peão de f6 protege?', why: 'Peão apoia, dama dá o mate.' },
      { fen: 'r4rk1/ppp2ppp/8/8/3Q4/2B5/PPP2PPP/6K1 w - - 0 1', moves: ['d4g7'], hint: 'Dama e bispo na mesma diagonal.', why: 'O bispo de c3 protege a dama em g7.' },
      { fen: 'r4rk1/pp3ppp/8/7Q/8/3B4/PP3PPP/6K1 w - - 0 1', moves: ['h5h7'], hint: 'O bispo mira h7.', why: 'O bispo de d3 protege a dama em h7.' },
    ],
  },
  {
    id: 'beijo', name: 'Beijo da dama', kind: 'padrao', level: 1, real: 'beijo',
    idea: 'A dama fica cara a cara com o rei na borda, com proteção.',
    when: 'O rei rival ficou na última fila e uma peça sua protege a casa bem na frente dele.',
    pattern: { fen: '3rk3/3pQp2/8/8/7B/8/8/6K1 b - - 0 1', arrows: [...A('bad', 'e7e8'), ...A('ok', 'h4e7')], marks: M('hint', 'f8'), note: 'Dama em frente ao rei tira todas as casas do lado. O bispo de h4 protege ela.' },
    steps: { fen: '3rk3/3p1p2/8/8/1Q5B/8/8/6K1 w - - 0 1', list: [
      { text: 'O rei está na borda. A casa da frente é e7. Quem protege e7? O bispo de h4.', arrows: A('ok', 'h4e7'), marks: M('hint', 'e7') },
      { moves: 'Qe7#', text: 'Dama em e7. O rei não captura, não foge. Mate.', arrows: A('bad', 'e7e8') },
    ] },
    train: [
      { fen: '3rk3/3p1p2/8/8/1Q5B/8/8/6K1 w - - 0 1', moves: ['b4e7'], hint: 'Olhe a casa na frente do rei.', why: 'O bispo protege a dama. O rei não tem casa.' },
      { fen: '3k4/8/3K4/5Q2/8/8/8/8 w - - 0 1', moves: ['f5d7'], hint: 'Seu rei protege a casa da frente.', why: 'Seu rei protege a dama na frente do rei rival.' },
    ],
  },
  {
    id: 'pastor', name: 'Mate pastor, e como parar', kind: 'padrao', level: 1, real: 'pastor',
    idea: 'Dama e bispo miram f7, a casa que só o rei defende.',
    when: 'Aparece muito até 600 de Elo. Mais útil saber parar do que tentar: se o rival defende, sua dama vira alvo.',
    pattern: { fen: 'r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4', arrows: [...A('bad', 'f7e8'), ...A('ok', 'c4f7')], marks: M('hint', 'e7'), note: 'A dama capturou em f7 com apoio do bispo de c4. O rei não pode capturar.' },
    steps: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', orientation: 'b', list: [
      { moves: 'e4 e5 Bc4 Nc6', text: 'Você é das pretas. O bispo saiu para c4. O que ele mira? A casa f7.', arrows: A('threat', 'c4f7') },
      { moves: 'Qh5', text: 'A dama também mira f7. A ameaça é mate no próximo lance.', arrows: A('threat', 'h5f7', 'c4f7') },
      { moves: 'g6', text: 'Peão em g6. Fecha o caminho e ataca a dama. Não jogue cavalo f6 aqui: leva mate.', arrows: A('ok', 'g6h5') },
      { moves: 'Qf3', text: 'A dama tenta de novo, agora pela coluna f.', arrows: A('threat', 'f3f7') },
      { moves: 'Nf6', text: 'Agora sim, cavalo em f6. Tapa a coluna e põe peça no jogo. Você está melhor desenvolvido.', arrows: A('ok', 'f6f3') },
    ] },
    train: [
      { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', moves: ['h5f7'], hint: 'Quem defende f7?', why: 'Só o rei defende f7, e o bispo protege a dama.' },
      { fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', moves: ['g7g6', 'h5f3', 'g8f6'], defend: true, hint: 'Um peão fecha o caminho da dama e ainda ataca ela.', why: 'Ameaça parada, e a dama do rival perdeu tempo.' },
      { fen: 'r1bqkbnr/pppp1p1p/2n3p1/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 1 4', moves: ['g8f6'], defend: true, hint: 'Tape a coluna f com uma peça.', why: 'O cavalo tapa f7 e sai para o jogo.' },
    ],
  },
  {
    id: 'anastacia', name: 'Mate de Anastácia', kind: 'padrao', level: 2, real: 'anastacia',
    idea: 'O cavalo em e7 tira g8 e g6. A torre dá xeque na coluna h.',
    when: 'Seu cavalo chega em e7 e o rei rival está no canto. Dê algo em h7 para abrir a coluna.',
    pattern: { fen: '5r2/4Nppk/8/7R/8/8/5PPP/6K1 b - - 0 1', arrows: [...A('bad', 'h5h7'), ...A('ok', 'e7g8', 'e7g6')], marks: M('hint', 'g8 g6 h8 h6'), note: 'O cavalo fecha g8 e g6. O peão de g7 é do próprio rival. A torre fecha a coluna.' },
    steps: { fen: '5rk1/5ppp/8/3N3Q/8/4R3/5PPP/6K1 w - - 0 1', list: [
      { moves: 'Ne7+', text: 'Cavalo em e7 com xeque. O rei vai para o canto.', arrows: A('ok', 'e7g8', 'e7g6') },
      { moves: 'Kh8 Qxh7+', text: 'Dama em h7. Parece loucura. Abre a coluna h.', arrows: A('ok', 'h7h8') },
      { moves: 'Kxh7 Rh3#', text: 'Torre na coluna h. O cavalo segura g8 e g6. Mate.', arrows: [...A('bad', 'h3h7'), ...A('ok', 'e7g8', 'e7g6')] },
    ] },
    train: [
      { fen: '5r2/4Nppk/8/8/8/4R3/5PPP/6K1 w - - 0 1', moves: ['e3h3'], hint: 'O cavalo já fez a parte dele.', why: 'Torre na coluna h, cavalo em e7.' },
      { fen: '5r1k/4Nppp/8/7Q/8/4R3/5PPP/6K1 w - - 0 1', moves: ['h5h7', 'h8h7', 'e3h3'], hint: 'Abra a coluna h.', why: 'Dar a dama abre a coluna para a torre.' },
      { fen: '5rk1/5ppp/8/3N3Q/8/4R3/5PPP/6K1 w - - 0 1', moves: ['d5e7', 'g8h8', 'h5h7', 'h8h7', 'e3h3'], hint: 'Comece com o cavalo.', why: 'Cavalo, dama, torre. O desenho completo.' },
    ],
  },
  {
    id: 'boden', name: 'Mate de Boden', kind: 'padrao', level: 2, real: 'boden',
    idea: 'Dois bispos cruzam as diagonais no rei que rocou para o lado da dama.',
    when: 'O rival rocou grande e seus bispos têm diagonais abertas. Um sacrifício em c6 costuma abrir a porta.',
    pattern: { fen: '2kr4/p2n4/B1p5/8/5B2/8/5PPP/6K1 b - - 0 1', arrows: [...A('bad', 'a6c8'), ...A('ok', 'f4b8')], marks: M('hint', 'b8 c7 b7'), note: 'Um bispo dá o xeque. O outro tira b8 e c7. As peças do rival tapam o resto.' },
    steps: { fen: '2kr4/pp1n4/2p5/8/5B2/3B1Q2/5PPP/6K1 w - - 0 1', list: [
      { text: 'O bispo de f4 já corta b8 e c7. O outro quer a6, mas o peão de b7 defende.', arrows: [...A('ok', 'f4b8'), ...A('hint', 'd3a6')], marks: M('threat', 'b7') },
      { moves: 'Qxc6+', text: 'Dama em c6. O peão de b7 é obrigado a capturar.', arrows: A('ok', 'c6c8') },
      { moves: 'bxc6 Ba6#', text: 'A diagonal abriu. Os bispos se cruzam. Mate.', arrows: [...A('bad', 'a6c8'), ...A('ok', 'f4b8')] },
    ] },
    train: [
      { fen: '2kr4/p2n4/2p5/8/5B2/3B4/5PPP/6K1 w - - 0 1', moves: ['d3a6'], hint: 'Cruze os bispos.', why: 'Um bispo em cada diagonal.' },
      { fen: '2kr4/pp1n4/2p5/8/5B2/3B1Q2/5PPP/6K1 w - - 0 1', moves: ['f3c6', 'b7c6', 'd3a6'], hint: 'Tire o peão de b7 do caminho.', why: 'A dama puxa o peão de b7. O bispo entra em a6.' },
    ],
  },
  {
    id: 'arabe', name: 'Mate árabe', kind: 'padrao', level: 2, real: 'arabe',
    idea: 'A torre cola no rei no canto. O cavalo em f6 protege a torre e tira g8.',
    when: 'Seu cavalo chega em f6 e sua torre está na sétima fila.',
    pattern: { fen: 'r6k/7R/5N2/8/8/8/5PPP/6K1 b - - 0 1', arrows: [...A('bad', 'h7h8'), ...A('ok', 'f6h7', 'f6g8')], marks: M('hint', 'g8 g7'), note: 'O cavalo faz dois trabalhos: protege h7 e tira g8.' },
    steps: { fen: 'r5k1/1R5p/8/3N4/8/8/5PPP/6K1 w - - 0 1', list: [
      { text: 'A torre já está na sétima fila. O cavalo quer f6.', arrows: A('hint', 'd5f6') },
      { moves: 'Nf6+', text: 'Cavalo em f6 com xeque. Se o rei for para f8, ele escapa.', arrows: A('ok', 'f6g8', 'f6h7') },
      { moves: 'Kh8 Rxh7#', text: 'O rei foi para o canto. Torre em h7, protegida pelo cavalo. Mate.', arrows: [...A('bad', 'h7h8'), ...A('ok', 'f6h7')] },
    ] },
    train: [
      { fen: '7k/1R6/5N2/8/8/8/5PPP/6K1 w - - 0 1', moves: ['b7h7'], hint: 'Que casa o cavalo protege perto do rei?', why: 'O cavalo protege a torre e tira g8.' },
      { fen: 'r6k/1R5p/5N2/8/8/8/5PPP/6K1 w - - 0 1', moves: ['b7h7'], hint: 'O peão de h7 não tem defesa boa.', why: 'Torre em h7 com apoio do cavalo.' },
    ],
  },
  {
    id: 'sufocado', name: 'Mate sufocado', kind: 'padrao', level: 2, real: 'sufocado',
    idea: 'O rei está cercado pelas próprias peças. Só o cavalo alcança ele.',
    when: 'Rei no canto, peões em g7 e h7, e seu cavalo perto de f7.',
    pattern: { fen: 'r5rk/5Npp/8/8/8/8/5PPP/6K1 b - - 0 1', arrows: A('bad', 'f7h8'), marks: M('threat', 'g8 g7 h7'), note: 'Torre e peões tomam todas as casas do próprio rei. O cavalo pula por cima.' },
    steps: { fen: 'r3r2k/pp4pp/8/6N1/2Q5/8/5PPP/6K1 w - - 0 1', list: [
      { moves: 'Nf7+', text: 'Cavalo em f7 com xeque. O rei vai para g8.', arrows: A('ok', 'f7h8') },
      { moves: 'Kg8 Nh6+', text: 'O cavalo sai e abre a dama: xeque duplo. O rei tem que andar.', arrows: A('ok', 'c4g8', 'h6g8') },
      { moves: 'Kh8 Qg8+', text: 'Dama em g8! O rei não captura, porque o cavalo protege. A torre é obrigada.', arrows: A('ok', 'h6g8') },
      { moves: 'Rxg8 Nf7#', text: 'A torre tapou a última casa. O cavalo volta. Mate.', arrows: A('bad', 'f7h8'), marks: M('threat', 'g8 g7 h7') },
    ] },
    train: [
      { fen: 'r5rk/6pp/8/6N1/8/8/5PPP/6K1 w - - 0 1', moves: ['g5f7'], hint: 'O rei não tem nenhuma casa.', why: 'Só cavalo dá xeque pulando peças.' },
      { fen: 'r3r2k/6pp/7N/8/2Q5/8/5PPP/6K1 w - - 0 1', moves: ['c4g8', 'e8g8', 'h6f7'], hint: 'Force a torre a tapar g8.', why: 'A dama puxa a torre. O cavalo fecha.' },
      { fen: 'r3r2k/pp4pp/8/6N1/2Q5/8/5PPP/6K1 w - - 0 1', moves: ['g5f7', 'h8g8', 'f7h6', 'g8h8', 'c4g8', 'e8g8', 'h6f7'], hint: 'Cavalo primeiro. Depois xeque duplo.', why: 'A sequência inteira, do começo ao fim.' },
    ],
  },
  {
    id: 'legal', name: 'Mate de Légal', kind: 'padrao', level: 2,
    idea: 'O cavalo sai da cravada e entrega a dama. Três peças leves dão mate.',
    when: 'Na abertura: bispo rival em g4, seu bispo em c4, cavalo em c3 e o rei dele ainda no meio.',
    pattern: { fen: 'rn1q1bnr/ppp1kB1p/3p2p1/3NN3/4P3/8/PPPP1PPP/R1BbK2R b KQ - 2 7', arrows: [...A('bad', 'd5e7'), ...A('ok', 'e5f7', 'e5d7')], marks: M('hint', 'e6 d7 f6'), note: 'Dois cavalos e um bispo cobrem tudo. A dama já foi, e nem faz falta.' },
    steps: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', list: [
      { moves: 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6', text: 'O bispo de g4 crava o cavalo na dama. Parece que ele não pode sair.', arrows: A('threat', 'g4d1') },
      { moves: 'Nxe5', text: 'Ele sai! Se o rival só pegar o cavalo, você captura o bispo de g4 e ganha um peão.', arrows: A('ok', 'd1g4') },
      { moves: 'Bxd1', text: 'O rival viu a dama e não pensou no que você queria. Aí vem o mate.', marks: M('bad', 'd1') },
      { moves: 'Bxf7+ Ke7', text: 'Bispo em f7 com xeque. Só sobra e7 para o rei.', arrows: A('ok', 'f7e8') },
      { moves: 'Nd5#', text: 'O outro cavalo entra. Mate, sem dama.', arrows: A('bad', 'd5e7') },
    ] },
    train: [
      { fen: 'rn1q1bnr/ppp1kB1p/3p2p1/4N3/4P3/2N5/PPPP1PPP/R1BbK2R w KQ - 1 7', moves: ['c3d5'], hint: 'Que peça ainda não entrou no ataque?', why: 'Os cavalos e o bispo cobrem tudo.' },
      { fen: 'rn1qkbnr/ppp2p1p/3p2p1/4N3/2B1P3/2N5/PPPP1PPP/R1BbK2R w KQkq - 0 6', moves: ['c4f7', 'e8e7', 'c3d5'], hint: 'Esqueça a dama. Comece com xeque.', why: 'O rei só tinha e7. Lá o cavalo pega ele.' },
    ],
  },
  {
    id: 'bispos', name: 'Dois bispos e rei', kind: 'final', level: 3,
    idea: 'Bispos lado a lado fazem um muro. Seu rei empurra o rival até o canto.',
    when: 'Raro. Vale como treino: as três peças precisam andar juntas.',
    pattern: { fen: '7k/8/4B1K1/4B3/8/8/8/8 b - - 0 1', arrows: [...A('bad', 'e5h8'), ...A('ok', 'e6g8')], marks: M('hint', 'g8 g7 h7'), note: 'Um bispo dá o xeque. O outro tira g8. Seu rei tira g7 e h7.' },
    steps: { fen: '8/4k3/8/4K3/3BB3/8/8/8 w - - 0 1', list: [
      { moves: 'Bf5', text: 'Os bispos lado a lado já cortaram o tabuleiro. Agora tire a casa d7.', arrows: A('hint', 'f5d7', 'd4a7') },
      { moves: 'Kf8 Kf6', text: 'Rei na borda. Seu rei fica de frente e segura ele lá.', marks: M('hint', 'e7 f7 g7') },
      { moves: 'Ke8 Bb6', text: 'Este bispo tira d8. O rei não foge para o outro lado.', arrows: A('hint', 'b6d8') },
      { moves: 'Kf8 Bd7', text: 'O outro tira e8. Só resta o caminho do canto.', arrows: A('hint', 'd7e8') },
      { moves: 'Kg8 Kg6', text: 'Seu rei fecha f7, g7 e h7.', marks: M('hint', 'f7 g7 h7') },
      { moves: 'Kh8 Bc5', text: 'Lance de espera. Tira f8. O rei ainda tem g8, então não afoga.', arrows: A('hint', 'c5f8'), marks: M('ok', 'g8') },
      { moves: 'Kg8 Be6+ Kh8 Bd4#', text: 'Xeque numa cor, xeque na outra. Mate no canto.', arrows: [...A('bad', 'd4h8'), ...A('ok', 'e6g8')] },
    ] },
    train: { limit: 40, tip: 'Mantenha os bispos lado a lado. Perto do canto, conte as casas do rei antes de cada lance.', starts: ['5k2/8/5K2/5B2/3B4/8/8/8 w - - 0 1', '8/4k3/8/4K3/3BB3/8/8/8 w - - 0 1', '8/8/8/3k4/8/8/2B1KB2/8 w - - 0 1'] },
  },
  {
    id: 'bispocavalo', name: 'Bispo, cavalo e rei', kind: 'final', level: 3,
    idea: 'O mate só sai no canto da cor do seu bispo. Leve o rei até lá.',
    when: 'O mais difícil dos finais básicos. Muito jogador forte erra. Faça por último.',
    pattern: { fen: 'k7/8/NK6/3B4/8/8/8/8 b - - 0 1', arrows: [...A('bad', 'd5a8'), ...A('ok', 'a6b8')], marks: M('hint', 'a7 b7 b8'), note: 'Bispo de casa clara, canto de casa clara. O cavalo tira b8. Seu rei tira a7 e b7.' },
    steps: { fen: '6k1/5N2/5K2/5B2/8/8/8/8 b - - 0 1', list: [
      { text: 'O bispo é de casa clara. O canto h8 é escuro: ali não tem mate. Vamos levar o rei até a8.', marks: [...M('bad', 'h8'), ...M('ok', 'a8')] },
      { moves: 'Kf8 Bh7', text: 'O bispo tira g8. O rei não volta para o canto errado.', arrows: A('hint', 'h7g8') },
      { moves: 'Ke8 Ne5', text: 'O cavalo pula para e5. Daqui ele segura d7 e f7.', arrows: A('hint', 'e5d7', 'e5f7') },
      { moves: 'Kd8 Ke6', text: 'Seu rei acompanha na fila 6.', marks: M('hint', 'd7 e7 f7') },
      { moves: 'Kc7 Nd7', text: 'Parece que ele fugiu. O cavalo em d7 fecha b6 e b8.', arrows: A('hint', 'd7b6', 'd7b8') },
      { moves: 'Kb7 Bd3', text: 'O bispo tira a6. A caixa fechou.', arrows: A('hint', 'd3a6') },
      { moves: 'Kc6 Bc4 Kc7 Bb5', text: 'O bispo chega em b5 e tira c6 e a6.', arrows: A('hint', 'b5a6', 'b5c6') },
      { moves: 'Kd8 Ne5 Kc7 Nc4 Kd8 Kd6', text: 'Cavalo e rei se arrumam. O rei rival está preso na borda.', marks: M('hint', 'c7 d7 e7') },
      { moves: 'Kc8 Na5 Kd8 Nb7+ Kc8 Kc6', text: 'O cavalo tira d8. Agora só dá para ir ao canto certo.', arrows: A('hint', 'b7d8') },
      { moves: 'Kb8 Nd6 Ka7 Kc7 Ka8 Bc4', text: 'Seu rei fecha b8 e b7. O bispo espera sem afogar: o rei ainda tem a7.', marks: M('ok', 'a7') },
      { moves: 'Ka7 Nc8+ Ka8 Bd5#', text: 'Cavalo tira a7 com xeque. Bispo dá mate no canto claro.', arrows: [...A('bad', 'd5a8'), ...A('ok', 'c8a7')] },
    ] },
    train: { limit: 50, tip: 'Leve o rei ao canto da cor do bispo. Aqui o limite é a regra real: 50 lances sem captura é empate.', starts: ['3k4/8/3K4/1B1N4/8/8/8/8 w - - 0 1', '5k2/5N2/5K2/5B2/8/8/8/8 w - - 0 1', '7k/8/5K2/6N1/4B3/8/8/8 w - - 0 1'] },
  },
];

export const mateById = (id) => MATES.find((m) => m.id === id) || null;
