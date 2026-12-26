// Contas sobre linhas. Sem tela.
import { Chess } from '../../../vendor/chess.js';

// Posição sem contadores. Serve para achar a mesma posição por outra ordem.
export const chave = (fen) => fen.split(' ').slice(0, 4).join(' ');

// Joga 'e4 e5 Nf3' e volta a partida.
export function joga(seq) {
  const c = new Chess();
  seq.split(/\s+/).forEach((san) => c.move(san));
  return c;
}

// Todos os lances conhecidos em cada posição da abertura.
export function livro(a) {
  const mapa = new Map();
  for (const l of a.linhas) {
    const c = new Chess();
    for (const m of l.lances) {
      const k = chave(c.fen());
      const lista = mapa.get(k) || [];
      if (!lista.some((x) => x.san === m.san)) lista.push(m);
      mapa.set(k, lista);
      c.move(m.san);
    }
  }
  return mapa;
}

const NOMES = { N: 'Cavalo', B: 'Bispo', R: 'Torre', Q: 'Dama', K: 'Rei' };
// 'Nxe5+' vira 'Cavalo pega em e5, xeque'
export function porExtenso(san) {
  const fim = san.endsWith('#') ? ', mate' : san.endsWith('+') ? ', xeque' : '';
  if (san.startsWith('O-O-O')) return `Roque grande${fim}`;
  if (san.startsWith('O-O')) return `Roque${fim}`;
  const casa = san.match(/[a-h][1-8](?=[^a-h1-8]*$|=)/)[0];
  const promo = san.match(/=([NBRQ])/);
  return `${NOMES[san[0]] || 'Peão'} ${san.includes('x') ? 'pega' : 'vai'} em ${casa}${promo ? ` e vira ${NOMES[promo[1]].toLowerCase()}` : ''}${fim}`.replace('vai em', 'para');
}
