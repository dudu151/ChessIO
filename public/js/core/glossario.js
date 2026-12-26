// Palavras do xadrez. Marca o termo num texto e abre uma janelinha com frase e desenho.
// Uso: marca(elemento). Só mexe em texto fora de botão, link e título. Uma vez por termo.
import { h } from './ui.js';
import { icon } from './icons.js';
import { Board } from './board.js';

const S = (from, to, kind = 'ok') => ({ from, to, kind });
const M = (kind, casas) => casas.split(' ').map((sq) => ({ sq, kind }));

// falas: como a palavra aparece no texto (pedaço de regex). ver: o que o desenho mostra.
// ganha: linha que prova o ganho. O teste confere com o Stockfish.
const T = (id, nome, falas, frase, ver, fen, desenho = {}) => ({ id, nome, falas, frase, ver, fen, arrows: [], marks: [], ...desenho });

export const TERMOS = [
  T('captura', 'Captura', ['capturas?'], 'Captura é tomar uma peça do rival e ficar na casa dela.', 'O bispo toma o peão em f5.',
    '4k3/8/8/5p2/8/3B4/8/4K3 w - - 0 1', { arrows: [S('d3', 'f5')] }),
  T('solta', 'Peça solta', ['peças? soltas?', 'sem defesa', '(?:está|estão|estava|ficou|ficam?|ficaram|segue|continua) solt[oa]s?'],
    'Peça solta é peça sem defesa: quem toma não perde nada.', 'O cavalo em h5 está solto. O de a5 não, porque o peão guarda ele.',
    '4k3/2p5/1p6/n6n/8/8/8/3QK3 w - - 0 1', { arrows: [S('d1', 'h5'), S('b6', 'a5', 'hint')], ganha: ['d1h5'] }),
  T('ameaca', 'Ameaça', ['ameaças?'], 'Ameaça é o que o rival vai fazer no próximo lance se você não cuidar.', 'A torre preta quer tomar o cavalo em d2.',
    '6k1/5ppp/8/3r4/8/8/3N1PPP/6K1 w - - 0 1', { arrows: [S('d5', 'd2', 'threat')], marks: M('threat', 'd2') }),
  T('xeque', 'Xeque', ['xeques?'], 'Xeque é ataque ao rei: ele precisa se salvar na hora.', 'O bispo ataca o rei em e8.',
    '4k3/8/8/1B6/8/8/8/4K3 b - - 0 1', { arrows: [S('b5', 'e8', 'threat')] }),
  T('mate', 'Xeque-mate', ['xeque-mates?', 'mates?'], 'Xeque-mate, ou mate, é xeque sem saída: o jogo acaba.', 'A dama dá xeque, protegida pelo rei. O rei preto não tem casa.',
    '7k/6Q1/5K2/8/8/8/8/8 b - - 0 1', { arrows: [S('g7', 'h8', 'threat'), S('f6', 'g7')] }),
  T('garfo', 'Garfo', ['garfos?', 'garfa'], 'Garfo é uma peça atacando duas ao mesmo tempo: o rival só salva uma.', 'O cavalo ataca o rei e a torre. O rei foge, a torre cai.',
    '4r1k1/5p2/5N2/8/8/8/5PPP/6K1 b - - 0 1', { arrows: [S('f6', 'g8'), S('f6', 'e8')], ganha: ['g8g7', 'f6e8'] }),
  T('troca', 'Troca', ['trocas?'], 'Troca é cada um tomar uma peça do outro.', 'O bispo toma o cavalo. O peão toma o bispo de volta.',
    '4k3/1p6/2n5/1B6/8/8/8/4K3 w - - 0 1', { arrows: [S('b5', 'c6'), S('b7', 'c6', 'threat')] }),
  T('fileira', 'Fileira', ['fileiras?', 'filas? \\d', 'última fila'], 'Fileira é a linha deitada do tabuleiro, de 1 a 8.', 'A quarta fileira, toda da torre.',
    '4k3/8/8/8/R7/8/8/4K3 w - - 0 1', { marks: M('hint', 'b4 c4 d4 e4 f4 g4 h4') }),
  T('coluna', 'Coluna', ['colunas?'], 'Coluna é a linha em pé do tabuleiro, de a até h.', 'A coluna c, toda da torre.',
    '4k3/8/8/8/8/8/8/2R1K3 w - - 0 1', { marks: M('hint', 'c2 c3 c4 c5 c6 c7 c8') }),
  T('diagonal', 'Diagonal', ['diagona(?:l|is)'], 'Diagonal é a linha inclinada, sempre da mesma cor.', 'O bispo anda na diagonal de a1 até h8.',
    '4k3/8/8/8/8/8/8/B3K3 w - - 0 1', { marks: M('hint', 'b2 c3 d4 e5 f6 g7 h8') }),
  T('roque', 'Roque', ['roques?(?: grande| pequeno)?', 'roc(?:ar|ou|aram|am|ado)'], 'No roque o rei anda duas casas para o lado e a torre pula para o outro lado dele.', 'Roque pequeno: o rei para no verde e a torre no azul.',
    '4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1', { arrows: [S('e1', 'g1')], marks: [...M('ok', 'g1'), ...M('hint', 'f1')], joga: 'e1g1' }),
  T('afogado', 'Rei afogado', ['rei afogado', 'afog\\p{L}+'], 'Rei afogado é quem está sem xeque e sem lance: a partida empata.', 'O rei preto não está em xeque, mas não tem para onde ir.',
    '7k/8/6Q1/8/8/8/8/6K1 b - - 0 1', { marks: M('threat', 'g8 g7 h7') }),
  T('mate-em', 'Mate em 1, 2, 3', ['mate em \\d+'], 'O número diz quantos lances seus faltam para o mate.', 'Mate em 1: a torre chega em b8 e acabou.',
    '7k/R7/8/8/8/8/8/1R4K1 w - - 0 1', { arrows: [S('b1', 'b8')], joga: 'b1b8' }),
  T('promocao', 'Promoção', ['promoç(?:ão|ões)', 'vir(?:a|ar|ou) dama', 'coro(?:ou|ar)'], 'Promoção é o peão chegar na última fileira e virar outra peça, quase sempre dama.', 'O peão chega em e8 e vira dama.',
    '8/4P3/8/1k6/8/8/8/4K3 w - - 0 1', { arrows: [S('e7', 'e8')], joga: 'e7e8q' }),
  T('leve', 'Peça leve', ['peças? leves?', 'peças? pesadas?'], 'Peças leves são cavalo e bispo; torre e dama são as pesadas.', 'Em verde, as leves. Em azul, as pesadas.',
    '4k3/8/8/8/8/8/8/R1BQK1N1 w - - 0 1', { marks: [...M('ok', 'c1 g1'), ...M('hint', 'a1 d1')] }),
  T('corredor', 'Mate do corredor', ['mates? do corredor', 'corredor'], 'Mate do corredor é xeque no fundo com o rei preso pelos próprios peões.', 'A torre dá xeque em d1. Os peões fecham a saída.',
    '6k1/5ppp/8/8/8/8/5PPP/3r2K1 w - - 0 1', { arrows: [S('d1', 'g1', 'threat')], marks: M('threat', 'f2 g2 h2') }),
  T('respiro', 'Respiro', ['respiros?'], 'Respiro é uma casa de fuga para o rei, aberta por um peão.', 'O peão foi para h6. Agora o rei foge para h7.',
    '4R1k1/5pp1/7p/8/8/8/5PPP/6K1 b - - 0 1', { arrows: [S('g8', 'h7')], joga: 'g8h7' }),
  T('abertura', 'Abertura', ['aberturas?'], 'Abertura é o começo da partida, quando as peças saem de casa.', 'Dois lances de cada lado: peão no meio e cavalo para fora.',
    'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3'),
  T('centro', 'Centro', ['centro'], 'Centro são as quatro casas do meio: e4, d4, e5 e d5.', 'Quem manda aqui move melhor as peças.',
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', { marks: M('ok', 'd4 e4 d5 e5') }),
  T('desenvolvimento', 'Desenvolvimento', ['desenvolv\\p{L}+'], 'Desenvolver é tirar as peças de casa para elas jogarem.', 'O cavalo e o bispo saem primeiro.',
    'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2', { arrows: [S('g1', 'f3'), S('c1', 'f4')] }),
  T('coluna-aberta', 'Coluna aberta', ['colunas? abertas?'], 'Coluna aberta é coluna sem peão nenhum: a torre anda livre.', 'A coluna d está aberta e a torre manda nela.',
    '5rk1/pp2pppp/8/8/8/8/PP2PPPP/3R2K1 w - - 0 1', { marks: M('ok', 'd2 d3 d4 d5 d6 d7 d8') }),
  T('pastor', 'Mate pastor', ['mate (?:do )?pastor'], 'Mate pastor é o mate de dama e bispo em f7, logo nos primeiros lances.', 'A dama tomou em f7, guardada pelo bispo. O rei não pode tomar.',
    'r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4', { arrows: [S('c4', 'f7')], marks: M('threat', 'f7') }),
  T('abafado', 'Mate abafado', ['mates? abafados?'], 'Mate abafado é mate de cavalo com o rei cercado pelas próprias peças.', 'O cavalo dá xeque. Torre e peões tapam o rei.',
    '6rk/5Npp/8/8/8/8/8/6K1 b - - 0 1', { arrows: [S('f7', 'h8', 'threat')], marks: M('threat', 'g8 g7 h7') }),
  T('cravada', 'Cravada', ['crav(?:ad[oa]s?|a|ar|e|am)'], 'Cravada é prender uma peça que tem o rei, ou outra maior, atrás dela.', 'O cavalo não sai: atrás dele está o rei.',
    '4k3/8/2n5/1B6/8/8/8/4K3 b - - 0 1', { arrows: [S('b5', 'e8', 'threat')], marks: M('hint', 'c6') }),
  T('espeto', 'Espeto', ['espet(?:os?|a|ar|e)'], 'Espeto é atacar a peça maior para tomar a que está atrás dela.', 'O rei leva xeque e sai. A torre em e8 cai.',
    '4r3/8/8/4k3/8/8/8/3KR3 b - - 0 1', { arrows: [S('e1', 'e5'), S('e5', 'e8', 'threat')], ganha: ['e5d6', 'e1e8'] }),
  T('raio-x', 'Raio-x', ['raios?[- ]x'], 'Raio-x é mirar uma peça que está atrás de outra.', 'A torre branca mira a torre em d8, atrás do cavalo.',
    '3r2k1/5ppp/8/3n4/8/8/5PPP/3R2K1 b - - 0 1', { arrows: [S('d1', 'd8', 'threat')], marks: M('hint', 'd5') }),
  T('descoberto', 'Ataque descoberto', ['ataques? descobertos?', 'xeques? descobertos?', 'descobertos?'], 'Ataque descoberto é tirar a peça da frente para a de trás atacar.', 'O bispo sai com xeque. A torre passa a atacar a dama.',
    '3q2k1/5pp1/7p/8/8/3B4/5PPP/3R2K1 w - - 0 1', { arrows: [S('d3', 'h7'), S('d1', 'd8', 'threat')], ganha: ['d3h7', 'g8h7', 'd1d8'] }),
  T('duplo', 'Xeque duplo', ['xeques? duplos?'], 'Xeque duplo são duas peças dando xeque ao mesmo tempo: só o rei pode resolver.', 'O cavalo e a torre atacam o rei juntos.',
    '4k3/8/5N2/8/8/8/8/4R1K1 b - - 0 1', { arrows: [S('f6', 'e8', 'threat'), S('e1', 'e8', 'threat')] }),
  T('desvio', 'Desvio', ['desvi(?:os?|a|ar|e)'], 'Desvio é obrigar uma peça a largar o que ela guardava.', 'A dama toma em a7. Se a dama preta toma de volta, larga e8 e leva mate.',
    '6k1/r2q1ppp/8/8/8/Q7/5PPP/4R1K1 w - - 0 1', { arrows: [S('a3', 'a7'), S('e1', 'e8', 'hint')], ganha: ['a3a7', 'd7a7', 'e1e8'] }),
  T('sacrificio', 'Sacrifício', ['sacrif[ií]c\\p{L}+'], 'Sacrifício é dar uma peça de propósito para ganhar algo maior.', 'A dama toma em d8. A torre toma de volta, e a sua dá mate.',
    'r2r2k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1', { arrows: [S('d2', 'd8')], ganha: ['d2d8', 'a8d8', 'd1d8'] }),
  T('gambito', 'Gambito', ['(?:contra)?gambitos?'], 'Gambito é dar um peão no começo para ganhar tempo, centro ou ataque.', 'As brancas oferecem o peão em f4.',
    'rnbqkbnr/pppp1ppp/8/4p3/4PP2/8/PPPP2PP/RNBQKBNR b KQkq - 0 2', { arrows: [S('e5', 'f4', 'threat')], marks: M('ok', 'f4') }),
  T('tempo', 'Ganhar tempo', ['(?:ganh|perd|gast)\\p{L}* (?:um )?tempo'], 'Tempo aqui é um lance: você ganha tempo quando faz o rival gastar o dele.', 'O cavalo sai e ataca a dama. Ela gasta um lance para fugir.',
    'rnb1kbnr/ppp1pppp/8/3q4/8/2N5/PPPP1PPP/R1BQKBNR b KQkq - 1 3', { arrows: [S('c3', 'd5')] }),
  T('ala', 'Ala do rei, ala da dama', ['alas? (?:do rei|da dama)'], 'Ala do rei são as colunas de e até h; ala da dama, de a até d.', 'Em verde, a ala do rei. Em azul, a ala da dama.',
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', { marks: [...M('ok', 'e1 f1 g1 h1 e2 f2 g2 h2'), ...M('hint', 'a1 b1 c1 d1 a2 b2 c2 d2')] }),
  T('en-passant', 'En passant', ['en passant'], 'En passant é tomar o peão que andou duas casas e parou ao lado do seu.', 'O peão preto passou de d7 para d5. O branco toma em d6.',
    '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', { arrows: [S('e5', 'd6')], marks: M('threat', 'd5'), joga: 'e5d6' }),
  T('calmo', 'Lance calmo', ['lances? calmos?'], 'Lance calmo não toma nem dá xeque, mas prepara algo forte.', 'O rei chega perto. No próximo lance a torre dá mate em h1.',
    '7k/p7/5K2/8/8/8/8/R7 w - - 0 1', { arrows: [S('f6', 'f7')], ganha: ['f6f7', 'h8h7', 'a1h1'] }),
  T('final', 'Final', ['final', 'finais'], 'Final é a parte da partida em que sobram poucas peças.', 'Só reis e peões: é um final.',
    '8/5k2/5p2/8/4P3/4K3/8/8 w - - 0 1'),
  T('passado', 'Peão passado', ['pe(?:ão|ões) passados?'], 'Peão passado não tem peão rival na frente nem nas colunas do lado.', 'Nenhum peão preto para o peão em d5.',
    '4k3/7p/8/3P4/8/8/7P/4K3 w - - 0 1', { marks: M('ok', 'd6 d7 d8') }),
  T('isolado', 'Peão isolado', ['pe(?:ão|ões) isolados?', 'isolados?'], 'Peão isolado não tem peão amigo nas colunas do lado para guardar ele.', 'O peão em d4 está sozinho.',
    '4k3/pp3ppp/4p3/8/3P4/8/PP3PPP/4K3 w - - 0 1', { marks: M('threat', 'd4') }),
];

export const termoDe = (id) => TERMOS.find((t) => t.id === id);

// Maior primeiro: "mate do corredor" ganha de "mate".
const FALAS = TERMOS.flatMap((t) => t.falas.map((f) => ({ t, f }))).sort((a, b) => b.f.length - a.f.length);
const UM = FALAS.map(({ t, f }) => ({ t, re: new RegExp(`^(?:${f})$`, 'iu') }));
const JUNTO = `(^|[^\\p{L}\\d-])(${FALAS.map((x) => x.f).join('|')})(?![\\p{L}\\d])`;

// Todo termo do texto, na ordem: [{ termo, i, fim }]. menos: ids que não contam. Cada id sai uma vez.
export function acha(texto, menos = []) {
  const fora = new Set(menos);
  const re = new RegExp(JUNTO, 'giu');
  const out = [];
  for (let m = re.exec(texto); m; m = re.exec(texto)) {
    const { t } = UM.find((x) => x.re.test(m[2]));
    const i = m.index + m[1].length;
    re.lastIndex = i + m[2].length;
    if (!fora.has(t.id)) { fora.add(t.id); out.push({ termo: t, i, fim: re.lastIndex }); }
  }
  return out;
}

const PULA = 'button, a, input, select, textarea, h1, h2, h3, .sr, .board, .say-title, .tag, .ab-tag, .badge';

// Troca cada termo do texto por um botão sublinhado. Volta o próprio elemento.
export function marca(el, { menos = [] } = {}) {
  if (menos === true) return el; // nada pode marcar
  const fora = new Set([...menos, ...[...el.querySelectorAll('.termo')].map((x) => x.dataset.termo)]);
  const nos = [];
  const olha = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (olha.nextNode()) if (!olha.currentNode.parentElement.closest(PULA)) nos.push(olha.currentNode);
  for (const no of nos) {
    const achados = acha(no.data, fora);
    if (!achados.length) continue;
    const kids = [];
    let p = 0;
    for (const { termo, i, fim } of achados) {
      fora.add(termo.id);
      kids.push(no.data.slice(p, i), botao(termo, no.data.slice(i, fim)));
      p = fim;
    }
    no.replaceWith(...kids, no.data.slice(p));
  }
  return el;
}

const botao = (t, fala) => h('button.termo', { type: 'button', 'aria-haspopup': 'dialog', 'data-termo': t.id, onclick: (e) => abre(t, e.currentTarget) }, fala);

// ---- janelinha ----

let janela = null;
export const termoAberto = () => !!janela;
// Avisa a página: a partida para o relógio do aluno enquanto ele lê.
const avisa = (aberto) => dispatchEvent(new CustomEvent('chessio:termo', { detail: { aberto } }));

function abre(t, de) {
  if (janela) return;
  const casa = h('div.termo-board', { inert: true, 'aria-hidden': 'true' });
  const d = h('dialog.termo-box', { 'aria-labelledby': 'termo-nome', 'aria-describedby': 'termo-frase' },
    h('div.termo-topo', {}, h('b', { id: 'termo-nome' }, t.nome), h('button.termo-x', { type: 'button', 'aria-label': 'Fechar', onclick: () => fecha() }, icon('fechar'))),
    h('p', { id: 'termo-frase' }, t.frase),
    casa,
    h('p.muted', {}, t.ver));
  document.body.append(d);
  const board = new Board(casa, { fen: t.fen });
  board.arrows(t.arrows);
  board.mark(t.marks);
  janela = d;
  avisa(true);
  d.showModal();
  if (innerWidth > 620) perto(d, de);

  const fecha = () => {
    if (janela !== d) return;
    janela = null;
    removeEventListener('hashchange', fecha);
    d.close();
    board.destroy();
    d.remove();
    // A tela pode ter sido refeita: volta para a mesma palavra.
    const volta = de.isConnected ? de : document.querySelector(`.termo[data-termo="${t.id}"]`);
    volta?.focus({ preventScroll: true });
    avisa(false);
  };
  d.addEventListener('cancel', (e) => { e.preventDefault(); fecha(); });
  d.addEventListener('close', fecha);
  // Fora da caixa: o toque cai no próprio dialog, fora do retângulo dele.
  // É no click: fechar antes deixaria o mesmo toque cair no tabuleiro de trás.
  d.addEventListener('click', (e) => {
    const r = d.getBoundingClientRect();
    if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) fecha();
  });
  addEventListener('hashchange', fecha);
}

// Embaixo da palavra. Sem espaço, em cima. Nunca fora da tela.
function perto(d, de) {
  const r = de.getBoundingClientRect();
  const { offsetWidth: w, offsetHeight: a } = d;
  const y = r.bottom + 10 + a <= innerHeight - 12 ? r.bottom + 10 : r.top - 10 - a;
  d.classList.add('perto');
  d.style.left = `${Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2))}px`;
  d.style.top = `${Math.max(12, Math.min(innerHeight - a - 12, y))}px`;
}
