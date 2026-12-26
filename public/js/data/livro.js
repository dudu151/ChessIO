// Livro curto de aberturas. Só o começo, para o bot abrir como gente.
// [Elo mínimo, Elo máximo, peso, nome, lances]
import { Chess } from '../../vendor/chess.js';

export const LINHAS = [
  [0, 3200, 5, 'Italiana', 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O'],
  [0, 1600, 4, 'Italiana calma', 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 O-O d6 c3 O-O'],
  [0, 1300, 4, 'Quatro cavalos', 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O d3 d6'],
  [0, 900, 2, 'Pastor', 'e4 e5 Bc4 Nc6 Qh5 g6 Qf3 Nf6'],
  [0, 900, 1, 'Dama cedo', 'e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6'],
  [0, 1400, 2, 'Bispo', 'e4 e5 Bc4 Nf6 d3 Bc5 Nf3 d6 O-O O-O'],
  [300, 1600, 2, 'Philidor', 'e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7'],
  [500, 3200, 3, 'Escocesa', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6'],
  [500, 3200, 2, 'Escocesa', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7'],
  [500, 3200, 3, 'Espanhola', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6'],
  [800, 3200, 2, 'Espanhola', 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6'],
  [600, 3200, 2, 'Petrov', 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Be7'],
  [600, 3200, 2, 'Vienense', 'e4 e5 Nc3 Nf6 Bc4 Nc6 d3 Bb4'],
  [600, 1800, 1, 'Gambito do rei', 'e4 e5 f4 exf4 Nf3 d6 d4 g5 h4 g4'],
  [0, 3200, 2, 'Escandinava', 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6'],
  [0, 3200, 2, 'Francesa', 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6'],
  [400, 3200, 2, 'Francesa', 'e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7'],
  [0, 1500, 2, 'Francesa trocas', 'e4 e6 d4 d5 exd5 exd5 Nf3 Nf6 Bd3 Bd6 O-O O-O'],
  [400, 3200, 2, 'Caro-Kann', 'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5'],
  [400, 3200, 1, 'Caro-Kann', 'e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6'],
  [400, 3200, 3, 'Siciliana', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5'],
  [400, 3200, 2, 'Siciliana', 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5'],
  [400, 1800, 2, 'Siciliana com Bc4', 'e4 c5 Nf3 Nc6 Bc4 e6 O-O Nf6 d3 d5'],
  [800, 3200, 1, 'Pirc', 'e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O O-O'],
  [0, 3200, 3, 'Londres', 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 c5'],
  [0, 1600, 2, 'Londres', 'd4 d5 Nf3 Nf6 Bf4 e6 e3 c5 c3 Nc6'],
  [400, 3200, 3, 'Gambito da dama recusado', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6'],
  [0, 3200, 2, 'Gambito da dama aceito', 'd4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6'],
  [600, 3200, 2, 'Eslava', 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6'],
  [700, 3200, 2, 'Índia do rei', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5'],
  [900, 3200, 2, 'Nimzo-índia', 'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5'],
  [0, 1500, 2, 'Londres', 'd4 Nf6 Bf4 d5 e3 e6 Nf3 Bd6 Bg3 O-O'],
  [900, 3200, 1, 'Holandesa', 'd4 f5 g3 Nf6 Bg2 e6 Nf3 Be7 O-O O-O'],
  [900, 3200, 1, 'Inglesa', 'c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5 Bg2 Nb6'],
  [900, 3200, 1, 'Réti', 'Nf3 d5 g3 Nf6 Bg2 e6 O-O Be7 d3 O-O'],
];

const key = (fen) => fen.split(' ').slice(0, 3).join(' ');
let tree = null;

function build() {
  tree = new Map();
  for (const [min, max, peso, , txt] of LINHAS) {
    const c = new Chess();
    txt.split(' ').forEach((san, i) => {
      const k = key(c.fen());
      const m = c.move(san);
      if (!tree.has(k)) tree.set(k, []);
      tree.get(k).push({ uci: m.lan, min, max, peso, ply: i });
    });
  }
}

// Até que lance o bot lembra. Meio lance = um lance de um lado.
export const memoria = (elo) => (elo < 400 ? 4 : elo < 700 ? 6 : elo < 1000 ? 8 : elo < 1500 ? 10 : 14);

// Lance do livro, ou null. rnd só para teste.
export function lanceDoLivro(fen, elo, rnd = Math.random) {
  if (!tree) build();
  const list = (tree.get(key(fen)) || []).filter((m) => elo >= m.min && elo <= m.max && m.ply < memoria(elo));
  if (!list.length) return null;
  let r = rnd() * list.reduce((a, m) => a + m.peso, 0);
  for (const m of list) if ((r -= m.peso) <= 0) return m.uci;
  return list.at(-1).uci;
}

// O lance está no livro nesta posição? Sem limite de Elo.
export function noLivro(fen, uci) {
  if (!tree) build();
  return !!tree.get(key(fen))?.some((m) => m.uci === uci);
}
