// O básico: lições curtas em que o aluno mexe a peça. Dados em cima, regras puras embaixo.
import { Chess } from '../../vendor/chess.js';
import { VALUE, takeValue } from '../core/engine.js';

// ---- três jeitos de nível ----
// alvos: junte as casas. O rival não joga, mas toma quem parar em casa atacada.
const A = (fala, pos, alvos, meta, mais) => ({ modo: 'alvos', fala, fen: `${pos} w - - 0 1`, alvos: alvos.split(' '), meta, ...mais });
// casas: cada peça na sua casa. Rd1 = torre em d1. sol prova a meta.
const C = (fala, pos, casas, sol, mais) => ({ modo: 'casas', fala, fen: `${pos} w - - 0 1`, casas: casas.split(' '), sol: sol.split(' '), meta: sol.split(' ').length, ...mais });
// lance: posição de partida. 'a|b c d': lances certos, resposta do rival, lances certos.
// antes: lance do rival que abre o nível. erro: o que dizer quando a regra não acha motivo.
const L = (fala, fen, linha, erro, mais) => {
  const lances = linha.split(' ').map((x, i) => (i % 2 ? x : x.split('|')));
  return { modo: 'lance', fala, fen: `${fen} 0 1`, lances, meta: (lances.length + 1) / 2, erro, ...mais };
};

export const SECOES = [
  { nome: 'Peças', texto: 'Como cada uma anda.', licoes: [
    { id: 'torre', nome: 'Torre', linha: 'Anda reto, quanto quiser', niveis: [
      A('A torre anda reto: para o lado, para cima e para baixo. Leve ela até a estrela.', '8/8/8/8/3R4/8/8/8', 'd7', 1),
      A('Coluna é a linha em pé. Fileira é a linha deitada. Use as duas.', '8/8/8/8/8/8/1R6/8', 'b6 f6', 2),
      A('Três estrelas. Olhe bem qual pegar primeiro.', '8/8/3R4/8/8/8/8/8', 'a7 a8 e8', 4),
      A('A torre não pula peça. Dê a volta nos peões.', '8/8/8/7P/3P3P/7R/8/8', 'a1 h8', 4),
      A('O bispo preto anda inclinado. Não pare onde ele alcança.', '8/8/8/8/8/2b5/8/R7', 'c1 h8', 4),
      A('Peão no caminho e dois pretos de olho. Pense antes de parar.', '8/6R1/8/8/8/2P4P/b7/2n5', 'g6 e8 h2', 6),
    ] },
    { id: 'bispo', nome: 'Bispo', linha: 'Anda na diagonal', niveis: [
      A('Diagonal é a linha inclinada. O bispo só anda nela.', '8/8/8/8/8/8/8/2B5', 'g5', 1),
      A('O bispo nunca muda de cor de casa. Pegue as duas.', '8/8/8/7B/8/8/8/8', 'b1 f7', 3),
      A('Agora três. Uma parada pode abrir o caminho da próxima.', '8/8/8/8/B7/8/8/8', 'd7 a2 e8', 4),
      A('Os seus peões tapam a diagonal. Ache outra.', '8/8/2P5/5P2/2P5/7B/8/8', 'g6 f7', 4),
      A('A torre preta anda reto. Fuja das linhas dela.', '8/8/7B/2r5/8/8/8/8', 'e3 h8 b8', 6),
      A('Peões no caminho e dois pretos vigiando. Vá com calma.', '5n2/4P3/8/4B3/8/3P4/8/1r6', 'h4 f2 d8', 6),
    ] },
    { id: 'dama', nome: 'Dama', linha: 'Torre e bispo juntos', niveis: [
      A('A dama anda reto e inclinado, quanto quiser. É a peça mais forte.', '8/8/8/8/8/2Q5/8/8', 'g7', 1),
      A('Um lance reto, outro inclinado. Pegue as duas estrelas.', '8/8/8/8/8/8/8/3Q4', 'd6 g3', 2),
      A('Três estrelas. A ordem faz diferença.', '8/8/8/8/8/8/8/6Q1', 'f2 c6 h4', 4),
      A('Nem a dama pula peça. Procure um caminho livre.', '8/8/5P2/P7/4P3/5Q2/8/8', 'g7 d5', 4),
      A('Dois pretos de olho na dama. Só pare em casa segura.', '8/8/5n2/8/2b5/8/8/Q7', 'f1 a7', 4),
      A('Um cavalo preto no meio protege muitas casas. Fuja de todas.', '8/8/8/8/3n4/8/8/Q7', 'c1 f3', 5),
    ] },
    { id: 'rei', nome: 'Rei', linha: 'A peça mais importante', niveis: [
      A('O rei anda uma casa por vez, para qualquer lado.', '8/8/8/8/3K4/8/8/8', 'e5', 1),
      A('Ele é lento. Vá pelo caminho mais curto.', '8/8/8/4K3/8/8/8/8', 'b2', 3),
      A('Duas estrelas. Qual vem primeiro?', '8/8/8/8/8/6K1/8/8', 'c3 f2', 4),
      A('Peão seu também fecha o caminho do rei.', '8/8/8/PK6/4P3/3PP3/8/8', 'e2', 4),
      A('O rei nunca entra em casa atacada. Peão preto ataca inclinado, para baixo.', '8/8/2pp4/8/3K4/8/8/8', 'c7', 5),
      A('A torre preta fecha a coluna inteira. Chegue perto e tire ela dali.', '8/8/8/5r2/8/8/8/3K4', 'g3', 6),
    ] },
    { id: 'cavalo', nome: 'Cavalo', linha: 'Anda em L e pula peças', niveis: [
      A('O cavalo anda em L: duas casas retas e uma para o lado.', '8/8/8/8/4N3/8/8/8', 'f6', 1),
      A('Dois saltos, duas estrelas.', '8/8/8/8/5N2/8/8/8', 'd5 e7', 2),
      A('Às vezes ele vai longe para chegar perto.', '8/8/8/8/8/8/2N5/8', 'h8 d3 g6', 5),
      A('Só o cavalo pula peça. Salte os peões.', '8/8/8/8/8/3PPP2/3PNP2/3PPP2', 'd4 b3', 2),
      A('A torre preta fecha duas linhas. Dê a volta.', '8/8/8/N7/7r/8/8/8', 'g2 e1', 5),
      A('Torre e bispo pretos vigiam. Conte os saltos antes.', '2r5/8/8/8/8/3N4/8/2b5', 'd4 g1 e6', 6),
    ] },
    { id: 'peao', nome: 'Peão', linha: 'Só anda para a frente', peao: true, niveis: [
      A('O peão anda para a frente. No primeiro lance ele pode andar duas casas.', '8/8/8/8/8/8/3P4/8', 'd4', 1),
      A('Depois do primeiro lance, é uma casa por vez.', '8/8/8/8/8/8/4P3/8', 'e3 e4 e6', 4),
      A('Dois peões, cada um no seu caminho.', '8/8/8/8/8/6P1/1P6/8', 'b4 g5', 3),
      A('O peão anda reto, mas toma inclinado. Tome o cavalo e siga.', '8/8/8/3n4/2P5/8/8/8', 'd5 d7', 3),
      A('Tome uma peça de cada vez, sempre inclinado.', '8/8/5n2/4n3/3p4/2P5/8/8', 'd4 e5 f6', 3),
      A('Peça na frente trava o peão. Use o outro.', '8/8/8/4n3/4P3/8/3P4/8', 'e5 e6', 3),
      A('O bispo preto ataca uma casa do caminho. Passe por cima dela.', '8/8/b7/8/8/8/3P4/8', 'd5', 2),
    ] },
  ] },
  { nome: 'Fundamentos', texto: 'Tomar, defender e atacar o rei.', licoes: [
    { id: 'captura', nome: 'Captura', linha: 'Tome as peças do rival', tipo: 'toma', niveis: [
      A('Captura é parar na casa de uma peça do rival. Ela sai do jogo. Tome os dois peões.', '8/2p1p2R/8/8/8/8/8/8', 'c7 e7', 2),
      A('Uma peça defende a outra. Tome primeiro a que ninguém defende.', '8/8/2p5/3n4/B1n5/8/8/8', 'c4 d5 c6', 3),
      A('Quatro peças. Só uma ordem dá certo.', '8/8/8/2p5/8/2n1R3/2p1b3/8', 'e2 c3 c5 c2', 4),
      L('Agora em partida. Peça solta é peça sem defesa. Ache uma.', '6k1/4Qp1p/1p4p1/8/1b6/7P/PPBn1PP1/6K1 w - -', 'e7b4', 'Procure uma peça preta que ninguém defende.', { bom: 'O bispo estava solto. Peça de graça.' }),
      L('Tem uma peça preta solta perto do seu rei. Quem toma?', '6k1/5p1p/1p4pQ/8/q7/P7/1PN2PPP/4b2K w - -', 'c2e1', 'Olhe para o bispo preto lá embaixo.', { bom: 'O cavalo tomou o bispo solto.' }),
      L('Três capturas possíveis. Só uma é de graça.', '6k1/1p3ppp/4p2Q/n6b/4PR2/8/PP3PPP/6K1 w - -', 'h6h5', 'Procure a peça preta que ninguém defende.', { bom: 'O bispo da ponta estava solto.' }),
      L('A última: tome a torre sem perder nada.', '6k1/5ppp/2pN4/5r2/6n1/P1B5/1P3PPP/7K w - -', 'd6f5', 'A torre preta está solta. Procure ela.', { bom: 'Torre de graça.' }),
    ] },
    { id: 'protecao', nome: 'Proteção', linha: 'Defenda o que é seu', tipo: 'protege', niveis: [
      L('O bispo preto ataca o seu cavalo. Defenda ele com um peão.', '6k1/pp3ppp/1b6/8/3N4/8/PPP2PPP/6K1 w - -', 'c2c3', 'O cavalo em d4 ainda está sem defesa.', { alvo: 'd4', bom: 'Se o bispo tomar, o peão toma de volta.' }),
      L('A torre preta ataca o seu bispo. O rei também defende.', '7k/5ppp/8/8/8/8/r2B1PPP/5K2 w - -', 'f1e1|f1e2', 'O bispo em d2 ainda está sem defesa.', { alvo: 'd2', bom: 'Rei perto também é defesa.' }),
      L('O seu cavalo da ponta está em perigo. Uma torre defende de longe.', '6Nk/p4ppp/6n1/8/3R4/1P2P3/2B2PPP/6K1 w - -', 'd4d8', 'O cavalo em g8 ainda está sem defesa.', { alvo: 'g8', bom: 'A torre defende pela fileira.' }),
      L('A torre preta ataca o cavalo em d4. Defenda sem tirar ele dali.', '6k1/p4ppp/3r4/8/3N4/8/PP3PPP/R5K1 w - -', 'a1d1', 'O cavalo em d4 ainda está sem defesa.', { alvo: 'd4', bom: 'Agora tomar o cavalo custa caro.' }),
      L('A torre preta olha para o cavalo e para o seu rei. Defenda.', '7k/5ppp/2p4n/8/8/5RP1/1P3P1P/1r1N2K1 w - -', 'f3d3', 'O cavalo em d1 ainda está sem defesa.', { alvo: 'd1', bom: 'O cavalo ficou, e o rei também.' }),
      L('Defesa escondida: o bispo do canto quer ajudar o cavalo. Abra caminho.', '7k/4rp1p/1p4p1/4N3/8/6P1/1P5P/B5K1 w - -', 'b2b3|b2b4', 'O cavalo em e5 ainda está sem defesa.', { alvo: 'e5', bom: 'O peão saiu da frente e o bispo defende.' }),
    ] },
    { id: 'combate', nome: 'Combate', linha: 'Capturar e defender', tipo: 'toma', niveis: [
      L('As damas se olham. É a sua vez: tome primeiro, com segurança.', '3b2k1/B4p1p/1p4p1/1q6/N7/1QP5/5PPP/6Kn w - -', 'b3b5', 'A sua dama continua em perigo, e a preta escapa.', { bom: 'Quem toma primeiro leva a dama.' }),
      L('O seu bispo está atacado, mas ele também ataca.', '2B4k/b2q1p1p/1p4p1/8/3n4/2PR4/5PPP/6K1 w - -', 'c8d7', 'Dá para salvar o bispo e ganhar a dama no mesmo lance.', { bom: 'Fugiu e ganhou a dama.' }),
      L('Tem peça preta mirando a sua dama. Resolva tomando.', '6k1/pp2bpp1/7p/8/4Q3/R4qP1/1P3P1P/6K1 w - -', 'a3f3', 'Compare as capturas: uma ganha a dama.', { bom: 'A torre levou a dama e acabou o perigo.' }),
      L('O seu cavalo está atacado. Ache a captura que também defende ele.', '5qk1/1p3ppp/p5b1/2N5/Q1n5/P7/BP3PPP/6K1 w - -', 'a4c4', 'Procure a captura que também defende o seu cavalo.', { bom: 'Tomou o cavalo e defendeu o seu.' }),
      L('Dama contra dama, e um cavalo de olho. Quem toma sem perder?', '7k/pp3ppp/8/1Nn1p2r/Qq6/8/P4PPP/7K w - -', 'a4b4', 'A sua dama continua em perigo.', { bom: 'A dama preta caiu primeiro.' }),
      L('Duas peças suas em perigo. Um lance salva as duas.', '6k1/1p2bppp/N3p3/3Q4/8/1n4r1/P4PPP/6K1 w - -', 'd5b7', 'Só um lance tira a dama do perigo e cuida do cavalo.', { bom: 'Tomou o peão que atacava o cavalo e saiu do perigo.' }),
    ] },
    { id: 'xeque', nome: 'Xeque em 1', linha: 'Ataque o rei', tipo: 'xeque', niveis: [
      L('Xeque é ataque ao rei. Ataque o rei preto com a torre.', '6k1/5pp1/7p/8/8/8/5PPP/3R2K1 w - -', 'd1d8', 'Esse lance não ataca o rei.', { bom: 'O rei preto precisa sair do ataque agora.' }),
      L('A dama ataca de longe. Dê xeque com ela.', '7k/5p1p/1p4p1/8/Q7/6P1/1P3P1P/5NK1 w - -', 'a4d4|a4a8|a4e8', 'Esse lance não ataca o rei.', { bom: 'De longe, a dama ataca sem perigo.' }),
      L('O cavalo também dá xeque. Cuidado com o peão da frente do rei.', '6k1/pp3pp1/7p/3N4/8/1P1bP3/5PPP/6K1 w - -', 'd5e7', 'Esse lance não ataca o rei.', { bom: 'Em e7 ninguém toma o cavalo.' }),
      L('Aqui três peças dão xeque. Só uma fica em segurança.', '6k1/1b3p1p/1p4p1/8/4P3/Q2R4/PP3PPP/1n5K w - -', 'd3d8', 'Esse lance não ataca o rei.', { bom: 'A torre deu xeque com a dama defendendo.' }),
      L('O rei preto está no canto. Ache a linha até ele.', '7k/1b2rp1p/1p4pN/8/8/P7/1P3PPP/2Q4K w - -', 'c1c3', 'Esse lance não ataca o rei.', { bom: 'Xeque pela diagonal comprida.' }),
      L('Muitos xeques, uma casa boa. Olhe quem pode tomar.', '6k1/n4p1p/bp4p1/8/4N1Q1/2P5/5PPP/6K1 w - -', 'e4f6', 'Esse lance não ataca o rei.', { bom: 'Xeque seguro com o cavalo.' }),
    ] },
    { id: 'sair', nome: 'Sair do xeque', linha: 'Fugir, tapar ou tomar', tipo: 'sair', niveis: [
      L('Você está em xeque. Primeiro jeito de sair: fugir com o rei.', '6k1/5ppp/8/r7/8/8/5PP1/6K1 b - -', 'g1h2', 'O rei precisa de uma casa livre.', { antes: 'a5a1', bom: 'O rei saiu da linha da torre.' }),
      L('Segundo jeito: tapar. Ponha uma peça no meio do caminho.', '6k1/5ppp/B7/3r4/8/8/5PPP/6K1 b - -', 'a6f1', 'O rei não tem casa. Tape com o bispo.', { antes: 'd5d1', bom: 'O bispo entrou na frente, com o rei defendendo.' }),
      L('Terceiro jeito: tomar quem deu o xeque.', '6k1/p2r1ppp/8/8/6R1/1P2P1q1/4QPPP/6K1 b - -', 'e2d1', 'Tapar perde a dama. Dá para tomar a torre.', { antes: 'd7d1', bom: 'Sem a torre, acabou o xeque.' }),
      L('O cavalo deu xeque. Cavalo pula, então tapar não serve.', '6k1/p4ppp/5r2/8/8/P1B5/bP1n1PPP/4RNK1 b - -', 'g2f3', 'Fugir salva o rei, mas tomar o cavalo é melhor.', { antes: 'd2f3', bom: 'O peão tomou o cavalo.' }),
      L('Tape com cuidado: a peça que entra precisa de defesa.', '4b2k/Rp3ppp/p7/4q3/8/1P2P3/4QPPP/6K1 b - -', 'e2f1', 'Ali a sua dama fica sem defesa.', { antes: 'e5a1', bom: 'O rei defende a dama em f1.' }),
      L('Fugir ou tapar? Escolha o que não perde peça.', '4b1k1/5ppp/q1p5/8/4Q3/6PR/1P3P1P/7K b - -', 'h1g2', 'Tapar assim custa a dama.', { antes: 'a6a1', bom: 'O rei fugiu e a dama ficou.' }),
    ] },
    { id: 'mate', nome: 'Mate em 1', linha: 'Xeque sem saída', tipo: 'mate', niveis: [
      L('Xeque-mate é xeque sem saída. Mate em 1 é dar mate com um lance só. Use a torre.', '6k1/1R3ppp/2p3B1/8/r7/5NP1/1P3P1P/1b5K w - -', 'b7b8', 'Olhe a última fileira.', { bom: 'Os peões pretos prendem o próprio rei.' }),
      L('Dama no fundo, rei preso. Ache a casa.', '6k1/pp3ppp/r7/4pQ2/4P3/1B6/PP3PPP/6K1 w - -', 'f5c8', 'Olhe a última fileira.', { bom: 'Ninguém tapa e o rei não foge.' }),
      L('Agora a dama encosta no rei, com uma peça defendendo ela.', '6k1/1p3ppp/p7/5N2/3Q4/1P1rP3/5PPP/3b3K w - -', 'd4g7', 'Olhe a casa g7. O cavalo já defende ela.', { bom: 'O rei não toma a dama: o cavalo defende.' }),
      L('O bispo ajuda de longe. Onde a dama encosta?', '7k/pp3pp1/1b4Qp/8/4B3/1Pn1P3/5PPP/N5K1 w - -', 'g6h7', 'Siga a diagonal do bispo.', { bom: 'O bispo defende a dama em h7.' }),
      L('A torre está atrás. A dama vai na frente.', '7k/pp3pp1/6Qp/8/1b4R1/8/P4PPP/4n2K w - -', 'g6g7', 'A torre defende uma casa ao lado do rei.', { bom: 'Dama e torre na mesma coluna.' }),
      L('Desta vez quem dá mate é o cavalo.', '1Q2N1k1/4bppp/2p5/7q/4P3/8/PP3PPP/7K w - -', 'e8f6', 'O cavalo pode dar xeque e abrir a linha da dama.', { bom: 'O cavalo e a dama atacam o rei juntos.' }),
      L('O último: muitos xeques, um só é mate.', '7k/1p2rppp/p6Q/8/3BP3/8/PP3PPP/6nK w - -', 'h6g7', 'Bispo e dama miram a mesma casa.', { bom: 'O bispo defende a dama. Acabou.' }),
    ] },
  ] },
  { nome: 'Lances especiais', texto: 'As regras que todo mundo esquece.', licoes: [
    { id: 'arrumar', nome: 'Arrumar o tabuleiro', linha: 'Cada peça na sua casa', niveis: [
      C('As torres ficam nos cantos. Leve cada uma para casa.', '8/8/8/R6R/8/8/8/8', 'Ra1 Rh1', 'a5a1 h5h1'),
      C('Os cavalos ficam ao lado das torres.', '8/8/8/8/8/2N2N2/8/R6R', 'Ra1 Nb1 Ng1 Rh1', 'c3b1 f3g1'),
      C('Os bispos ficam ao lado dos cavalos, um em cada cor.', '8/8/8/8/2B2B2/8/8/RN4NR', 'Ra1 Nb1 Bc1 Bf1 Ng1 Rh1', 'f4c1 c4f1'),
      C('A dama branca fica na casa branca. O rei fica ao lado dela.', '8/8/8/8/3Q4/8/4K3/RNB2BNR', 'Ra1 Nb1 Bc1 Qd1 Ke1 Bf1 Ng1 Rh1', 'd4d1 e2e1'),
      C('Os peões ficam na frente. Só o cavalo volta por cima deles.', '8/8/8/8/8/2N2N2/PPPPPPPP/R1BQKBR1', 'Ra1 Nb1 Bc1 Qd1 Ke1 Bf1 Ng1 Rh1', 'g1h1 f3g1 c3b1'),
      C('Agora quase tudo fora do lugar. A ordem importa.', '8/8/8/8/2BQ1B2/2N2N2/PPP1KPPP/R6R', 'Ra1 Nb1 Bc1 Qd1 Ke1 Bf1 Ng1 Rh1', 'e2e1 c4f1 d4d1 f4c1 c3b1 f3g1'),
    ] },
    { id: 'roque', nome: 'Roque', linha: 'Rei seguro, torre no jogo', niveis: [
      L('No roque o rei anda duas casas e a torre pula ele. Mova o rei de e1 para g1.', 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq -', 'e1g1', 'Mova o rei duas casas para o lado da torre.', { bom: 'Este é o roque pequeno.' }),
      L('Do outro lado também dá: é o roque grande. O rei vai para c1.', 'rnbq1rk1/ppp1bppp/4pn2/3p4/3P1B2/2N1P3/PPPQ1PPP/R3KBNR w KQ -', 'e1c1', 'Mova o rei duas casas para o lado da dama.', { bom: 'O rei foi para c1 e a torre para d1.' }),
      L('Não pode haver peça no meio. Tire o bispo e depois faça o roque.', 'rnbqk2r/ppppbppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -', 'f1e2|f1d3|f1c4|f1b5 e8g8 e1g1', 'O caminho entre o rei e a torre precisa ficar livre.', { bom: 'Caminho livre, rei guardado.' }),
      L('O rei não passa por casa atacada. O bispo preto mira f1. Faça o roque que pode.', 'r2q1rk1/p1p2ppp/bpn2n2/8/3P4/2N1PN2/PPQB1PPP/R3K2R w KQ -', 'e1c1', 'Hoje o treino é o roque. Para que lado dá?', { nao: { g1: 'O bispo preto ataca f1. O rei não pode passar por ali.' }, bom: 'Do lado da dama o caminho era seguro.' }),
      L('Em xeque não dá para fazer o roque. Tape o xeque primeiro.', 'rnbqk2r/1ppp1ppp/4pn2/p7/1bPP4/5N2/PP2BPPP/RNBQK2R w KQkq -', 'c1d2|b1c3|b1d2|f3d2 e8g8 e1g1', 'Rei que anda perde o roque. Tape com uma peça de menor valor.', { nao: { g1: 'Você está em xeque. Tape primeiro.' }, bom: 'Primeiro tapou, depois rocou.' }),
      L('A torre do rei já andou e voltou. Com ela não vale mais. Use a outra.', 'r4rk1/pppq1ppp/2npbn2/2b1p3/4P3/2NPB3/PPPQBPPP/R3K2R w Q -', 'e1c1', 'Hoje o treino é o roque. Qual torre ainda pode?', { nao: { g1: 'Esta torre já andou. O roque deste lado acabou.' }, bom: 'Rei e torre que nunca andaram: aí vale.' }),
    ] },
    { id: 'en-passant', nome: 'En passant', linha: 'O peão que toma de lado', niveis: [
      L('En passant: o peão preto andou duas casas e parou ao lado do seu. Tome ele por trás, em d6.', '4k3/3p4/8/4P3/8/8/5PPP/6K1 b - -', 'e5d6', 'Tome inclinado, na casa que o peão preto pulou.', { antes: 'd7d5', bom: 'O peão preto sai como se tivesse andado uma casa só.' }),
      L('Vale para os dois lados. Tome de novo.', '6k1/5p1p/8/6P1/8/8/PP5P/6K1 b - -', 'g5f6', 'Tome inclinado, na casa que o peão preto pulou.', { antes: 'f7f5', bom: 'O seu peão foi parar em f6.' }),
      L('Só vale na hora, contra o peão que acabou de pular.', '1n4k1/3p1ppp/8/1pP5/8/8/5PPP/6K1 b - -', 'c5d6', 'Só o peão que acabou de andar pode ser tomado.', { antes: 'd7d5', nao: { b6: 'O peão em b5 andou antes. Só vale logo depois do pulo.' }, bom: 'Um lance depois já não valia.' }),
      L('Tome e olhe quem o seu peão ataca. Depois tome de novo.', '6k1/2npnppp/8/4P3/8/8/5PPP/3R2K1 b - -', 'e5d6 e7c6 d6c7', 'Tome o peão que pulou, na casa d6.', { antes: 'd7d5', bom: 'O peão atacou dois cavalos. Um caiu.' }),
      L('Aqui o en passant abre a coluna da dama. Veja o que acontece com o rei.', '7k/2p2Kp1/8/7P/8/N6Q/8/8 b - -', 'h5g6', 'Tome o peão que pulou, na casa g6.', { antes: 'g7g5', bom: 'O peão saiu da frente da dama: xeque-mate!' }),
    ] },
    { id: 'promocao', nome: 'Promoção', linha: 'O peão vira outra peça', niveis: [
      L('Promoção: o peão que chega na última fileira vira outra peça. Quase sempre dama.', '8/5P2/1k6/8/8/8/6PP/6K1 w - -', 'f7f8q', 'Leve o peão até o fim e escolha a dama, a mais forte.', { bom: 'O peão virou dama.' }),
      L('Corrida! O rei preto quer pegar o seu peão. Não perca nenhum lance.', '8/8/2k5/6P1/8/8/8/K7 w - -', 'g5g6 c6d7 g6g7 d7e7 g7g8q', 'O rei preto chega a tempo. Corra com o peão.', { bom: 'Chegou uma casa na frente.' }),
      L('O peão pode chegar tomando. Procure o melhor caminho.', '3r3k/4P1pp/8/8/8/8/5PPP/6K1 w - -', 'e7d8q|e7d8r', 'Tome a torre e vire dama no mesmo lance.', { bom: 'Tomou, virou e deu mate.' }),
      L('Nem sempre dama! Uma peça que pula ataca o rei e a dama juntos.', '8/2q1P1k1/6pp/8/8/8/5PPP/6K1 w - -', 'e7e8n g7f7 e8c7', 'Escolha o cavalo: ele dá xeque e ataca a dama.', { bom: 'O peão virou cavalo e ganhou a dama.' }),
      L('Se virar dama, o rei preto fica sem lance e empata. Escolha outra peça.', '8/k1P5/2K5/8/8/8/8/8 w - -', 'c7c8r a7a6 c8a8', 'Vire torre. Depois dê o xeque pela coluna a.', { bom: 'Com a torre o rei teve um lance, e levou mate.' }),
    ] },
    { id: 'afogado', nome: 'Rei afogado', linha: 'Cuidado: isso é empate', tipo: 'mate', niveis: [
      L('Rei afogado é rei sem xeque e sem lance: a partida empata. Dê mate, sem afogar.', '5K1k/8/8/3R4/8/8/8/8 w - -', 'd5h5', 'Dê xeque pela coluna do rei.', { bom: 'Com xeque é mate. Sem xeque era empate.' }),
      L('Dama e bispo contra o rei sozinho. Termine agora.', '8/8/8/8/3B1Q2/2K5/8/3k4 w - -', 'f4f1|f4d2', 'Procure um xeque que o rei não resolve.', { bom: 'Mate limpo.' }),
      L('O cavalo ajuda. Uma casa errada e vira empate.', 'k7/8/N7/4Q3/8/8/8/2K5 w - -', 'e5b8', 'O cavalo defende uma casa ao lado do rei.', { bom: 'O cavalo defendeu a dama.' }),
      L('Muito cuidado: quatro lances daqui afogam o rei.', '7k/8/5K2/8/2B5/Q7/8/8 w - -', 'a3h3', 'Dê xeque de longe.', { bom: 'De longe, com xeque: mate.' }),
      L('Antes de cada lance, pergunte: o rei preto ainda tem lance?', '8/7k/4K3/8/8/2B5/6Q1/8 w - -', 'g2g7', 'O bispo defende uma casa ao lado do rei.', { bom: 'Você não afogou o rei. Vitória!' }),
    ] },
  ] },
  { nome: 'Um passo além', texto: 'Pensar antes de jogar.', licoes: [
    { id: 'valor', nome: 'Valor das peças', linha: 'O que vale mais?', tipo: 'toma', niveis: [
      L('Peão vale 1. Cavalo e bispo, 3. Torre, 5. Dama, 9. Tome a que vale mais.', '4Nbk1/1p3ppp/p2B4/4q3/1R6/1P2P3/5PPP/6K1 w - -', 'd6e5', 'Dá para tomar uma peça de mais valor.', { bom: 'Uma dama vale 9. Um peão, 1.' }),
      L('Torre ou peão? Conte antes de tomar.', '6k1/5ppp/2p5/4r3/4PB2/8/PP2qPPP/2R3K1 w - -', 'f4e5', 'Dá para tomar uma peça de mais valor.', { bom: 'Torre vale 5.' }),
      L('Três capturas boas. Uma é a melhor.', '7k/pp1Rqpp1/1B5p/b7/8/7P/PP3PP1/7K w - -', 'd7e7', 'Dá para tomar uma peça de mais valor.', { bom: 'A dama valia mais que o bispo.' }),
      L('O seu cavalo está longe, mas alcança algo grande.', '1N5k/pp3ppp/2q4r/2B1p3/8/P6R/1P3PPP/7K w - -', 'b8c6', 'Dá para tomar uma peça de mais valor.', { bom: 'Cavalo por dama: ótimo negócio.' }),
      L('A dama preta parece defendida. Mesmo assim, vale a pena?', '7k/1p3ppp/p4R2/3rN1B1/2q5/7P/PP1n1PP1/7K w - -', 'e5c4', 'Dá para tomar uma peça de mais valor.', { bom: 'Você dá 3 e ganha 9.' }),
      L('Tudo parece bom. Conte cada captura até o fim.', '6nk/1p1N1ppp/p7/6q1/2R1PB2/6r1/PP3PPP/6K1 w - -', 'f4g5', 'Dá para tomar uma peça de mais valor.', { bom: 'Primeiro a maior.' }),
    ] },
    { id: 'ganhar', nome: 'Ganhar em 2 lances', linha: 'Ataque duas coisas juntas', niveis: [
      L('Garfo é uma peça atacando duas ao mesmo tempo. Ataque o rei e a torre com o cavalo.', '2r3k1/5ppp/8/3N4/8/8/5PPP/6K1 w - -', 'd5e7 g8f8 e7c8', 'Procure a casa de onde o cavalo ataca o rei e a torre.', { bom: 'O rei fugiu e a torre caiu.' }),
      L('Peão também faz garfo. Avance e ataque duas peças.', '6k1/pp3ppp/3b1n2/8/3PP3/8/PP3PPP/3R2K1 w - -', 'e4e5 d6f8 e5f6', 'Procure um peão que ataque o bispo e o cavalo.', { bom: 'Uma foge, a outra é sua.' }),
      L('A dama ataca longe. Dê xeque e olhe o cavalo sem defesa.', '6k1/5pp1/1n2b2p/r7/8/7P/5PP1/3Q2K1 w - -', 'd1d8 g8h7 d8b6', 'Comece com um xeque.', { bom: 'Xeque primeiro, cavalo depois.' }),
      L('Atrás do rei preto tem uma torre. Ataque o rei e espere ele sair.', '6r1/p7/8/3k4/7p/1P6/5PPP/5BK1 w - -', 'f1c4 d5d6 c4g8', 'O rei e a torre estão na mesma diagonal.', { bom: 'O rei saiu da frente e a torre caiu.' }),
      L('Sem xeque agora: a torre ataca o bispo e defende o seu cavalo.', '6k1/rp3ppp/4p3/8/6R1/P7/1Pb2PPP/2N3K1 w - -', 'g4c4 a7a8 c4c2', 'Ponha a torre na coluna do bispo preto.', { bom: 'O bispo não tinha para onde ir.' }),
      L('A dama preta está perto do seu rei. Dê um xeque que também ataca ela.', '6k1/1p1n1ppp/p7/8/B7/6Pq/1P3P1P/2Q3K1 w - -', 'c1c8 d7f8 c8h3', 'Olhe a diagonal que vai de c8 até h3.', { bom: 'Xeque e dama no mesmo lance.' }),
    ] },
    { id: 'rival', nome: 'O que o rival quer?', linha: 'A pergunta de todo lance', tipo: 'rival', niveis: [
      L('Ameaça é o que o rival vai fazer se você não cuidar. O peão andou. O que ele quer?', 'b3r1k1/1p1R1ppp/4p3/6B1/8/2P5/5PPP/7K b - -', 'g5e3|g5f4|g5c1|g5d2|g5h4', 'O peão quer o seu bispo.', { antes: 'f7f6', bom: 'Você viu a ameaça e salvou o bispo.' }),
      L('A dama preta chegou perto. Para onde ela olha?', '6k1/pp3ppp/2b5/4p2R/q7/2P5/5PPP/2Q3K1 b - -', 'h5g5|c1f1|f2f3', 'Ela quer dar mate em g2.', { antes: 'a4e4', bom: 'A ameaça era mate em g2.' }),
      L('A dama foi para o meio. Qual é a próxima casa dela?', '6k1/R4p1p/1p4p1/8/7q/P7/1P3PPP/6KB b - -', 'g2g3|a7a8', 'Ela quer dar mate em d1.', { antes: 'h4d4', bom: 'A ameaça era mate na primeira fileira.' }),
      L('A torre entrou na sua casa. Conte quem ela ataca.', '7k/1p3ppp/4p1b1/8/8/1P2P3/2r1RPPP/N2B2K1 b - -', 'e2d2|e2e1', 'Ela quer o seu bispo ou o seu cavalo.', { antes: 'c2c1', bom: 'Um lance cuidou das duas peças.' }),
      L('A dama ataca duas peças. Salve uma sem perder a outra.', '6k1/p4ppp/3q4/7R/8/P7/1PN2PPP/6K1 b - -', 'h5b5|h5d5|h5e5|h5c5', 'A dama mira a torre e o cavalo.', { antes: 'd6g6', bom: 'A torre saiu ameaçando mate. Sem tempo para o rival.' }),
      L('Última. Antes de jogar, diga: o que ele quer? Tem duas ameaças.', '6k1/2q2ppp/2p5/8/7B/8/P4PPP/R1N3K1 b - -', 'c1b3', 'A dama quer a torre no canto e o mate em e1.', { antes: 'c7e5', bom: 'O cavalo tapou as duas. Leve essa pergunta para toda partida.' }),
    ] },
  ] },
];

export const LICOES = SECOES.flatMap((s) => s.licoes);
export const licaoDe = (id) => LICOES.find((l) => l.id === id);
export const XP = 15; // só na primeira vez

// ---- progresso: s.basico[id] = { niveis: [estrelas], stars, doneAt } ----

export const estrelas = (usados, meta) => (usados <= meta ? 3 : usados <= meta + 2 ? 2 : 1);
export const media = (niveis) => Math.max(1, Math.round(niveis.reduce((a, b) => a + b, 0) / niveis.length));
export function estado(licao, salvo) {
  const feitos = licao.niveis.filter((_, i) => salvo?.niveis?.[i]).length;
  return { feitos, stars: salvo?.doneAt ? salvo.stars : 0, nome: salvo?.doneAt ? 'feita' : feitos ? 'andamento' : 'nova' };
}
export const proxima = (salvos = {}) => LICOES.find((l) => !salvos[l.id]?.doneAt);

// ---- regras ----

const novo = (fen) => new Chess(fen, { skipValidation: true });
const doRival = (c) => c.moves({ verbose: true });
const FEM = 'rq';
const NOME = { p: 'peão', n: 'cavalo', b: 'bispo', r: 'torre', q: 'dama', k: 'rei' };
const sua = (t) => `${FEM.includes(t) ? 'a sua' : 'o seu'} ${NOME[t]}`;
const a = (t) => `${FEM.includes(t) ? 'a' : 'o'} ${NOME[t]}`;
const A1 = (t) => a(t).replace(/^./, (x) => x.toUpperCase());

// Mesma posição, brancas jogam de novo.
export function denovo(fen) {
  const p = fen.split(' ');
  return `${p[0]} w - - 0 1`;
}

// Quem toma a peça que parou em sq. O mais barato primeiro.
export function toma(fen, sq) {
  return doRival(novo(fen)).filter((m) => m.to === sq && m.captured).sort((x, y) => VALUE[x.piece] - VALUE[y.piece])[0] || null;
}

// Peão branco só anda na lição do peão. Nas outras ele é parede.
export const podeMover = (licao, peca) => peca !== 'p' || !!licao.peao;

const casaDe = (x) => ({ sq: x.slice(1), t: x[0].toLowerCase() });
export const faltam = (nivel, fen) => {
  const c = novo(fen);
  return nivel.casas.filter((x) => { const { sq, t } = casaDe(x); const p = c.get(sq); return p?.type !== t || p.color !== 'w'; });
};

// Melhor castigo do rival na posição: mate, ou tomar algo de graça. null se não tem.
export function castigo(fen) {
  const c = novo(fen);
  const all = doRival(c);
  const mate = all.find((m) => m.san.includes('#'));
  if (mate) return { m: mate, mate: true };
  const best = all.filter((m) => m.captured).map((m) => ({ m, v: takeValue(c, m) })).sort((x, y) => y.v - x.v)[0];
  return best?.v >= 100 ? best : null;
}

// Por que o lance errou, em uma frase. lance: resposta do rival para mostrar no tabuleiro.
export function motivo(licao, nivel, m, passo = 0) {
  const c = novo(m.after);
  const xeque = c.inCheck();
  if (c.isStalemate()) return { texto: 'O rei preto ficou sem lance e sem xeque. É empate.' };
  if (licao.tipo === 'protege' && m.from === nivel.alvo) return { texto: 'Hoje o treino é defender: deixe a peça no lugar e proteja ela.' };
  if (['xeque', 'mate'].includes(licao.tipo) && !xeque) return { texto: licao.tipo === 'mate' ? `Esse lance nem dá xeque. ${nivel.erro}` : 'Esse lance não ataca o rei.' };
  if (licao.tipo === 'mate') {
    const r = toma(m.after, m.to) || doRival(c).sort((x, y) => (y.piece === 'k') - (x.piece === 'k'))[0];
    if (r.to === m.to) return { texto: `É xeque, mas ${a(r.piece)} toma ${sua(novo(m.after).get(m.to).type)}.`, lance: r.lan };
    return { texto: r.piece === 'k' ? `É xeque, mas o rei foge para ${r.to}.` : `É xeque, mas ${a(r.piece)} tapa.`, lance: r.lan };
  }
  const x = castigo(m.after);
  if (x?.mate) return { texto: 'Assim o rival dá mate.', lance: x.m.lan };
  if (x && !(licao.tipo === 'toma' && m.captured && x.v < VALUE[m.captured])) {
    return { texto: `${A1(x.m.piece)} toma ${sua(x.m.captured)} em ${x.m.to}.`, lance: x.m.lan };
  }
  if (licao.tipo === 'toma' && !m.captured) return { texto: `Você não tomou nada. ${nivel.erro}` };
  return { texto: passo && nivel.lances.length > 1 ? `Quase. ${nivel.meta - passo > 1 ? 'Siga o plano.' : 'Agora tome ou termine o plano.'}` : nivel.erro };
}

const ANDA = {
  r: 'A torre só anda reto e não pula peça.', b: 'O bispo só anda na diagonal e não pula peça.', q: 'A dama anda reto ou inclinado, mas não pula peça.',
  k: 'O rei anda só uma casa.', n: 'O cavalo anda em L: duas casas e uma para o lado.', p: 'O peão anda para a frente e toma inclinado.',
};
// Lance que a regra não deixa: diz qual regra.
export function proibido(nivel, fen, from, to) {
  const c = novo(fen);
  const p = c.get(from);
  if (!p) return '';
  if (p.type === 'k' && nivel.nao?.[to]) return nivel.nao[to];
  if (p.type === 'p' && nivel.nao?.[to]) return nivel.nao[to];
  const alcanca = c.attackers(to, 'w').includes(from);
  if (p.type === 'k' && alcanca) return 'Casa atacada. O rei não pode entrar.';
  if (c.inCheck()) return 'O seu rei está em xeque. Primeiro salve ele.';
  if (alcanca && p.type !== 'p') return 'Se essa peça sair, o seu rei fica em xeque.';
  return ANDA[p.type];
}
