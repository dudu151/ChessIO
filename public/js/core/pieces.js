// Desenho das peças. Feito do zero para o ChessIO.
// Jogo novo = uma entrada em SETS. Cores saem das variáveis --w e --b.
import { svg } from './ui.js';

const BASE = '<rect x="23" y="79" width="54" height="12" rx="6"/>';
const STEM = '<rect x="35" y="47" width="30" height="8" rx="4"/><path d="M42 54C42 67 35 71 32 80H68C65 71 58 67 58 54Z"/>';

export const SHAPES = {
  p: `<circle cx="50" cy="34" r="15"/>${STEM}${BASE}`,
  r: `<path d="M29 19q0-3 3-3h6q3 0 3 3v7h5v-7q0-3 3-3h2q3 0 3 3v7h5v-7q0-3 3-3h6q3 0 3 3v20l-7 8H36l-7-8Z"/><path d="M38 46H62L66 80H34Z"/>${BASE}`,
  n: `<path d="M31 80C31 66 45 62 49 50C45 54 40 55 36 58C31 62 26 65 21 62C16 59 15 53 18 48C22 41 27 37 30 30C32 25 36 21 41 18L40 8Q40 5 43 7L54 15C62 13 69 18 70 25C77 27 81 34 79 41C85 46 86 54 82 60C84 68 78 74 76 80Z"/>${BASE}`,
  b: `<circle cx="50" cy="14" r="6"/><path d="M50 18C66 29 69 42 61 51H39C31 42 34 29 50 18Z"/>${STEM}${BASE}`,
  q: `<circle cx="17" cy="31" r="5.5"/><circle cx="33" cy="20" r="5.5"/><circle cx="50" cy="15" r="6"/><circle cx="67" cy="20" r="5.5"/><circle cx="83" cy="31" r="5.5"/><path d="M16 32L30 46L32 22L43 42L50 17L57 42L68 22L70 46L84 32L73 62H27Z"/><path d="M27 60H73C70 67 70 73 74 80H26C30 73 30 67 27 60Z"/>${BASE}`,
  k: `<path d="M46 9q0-2 2-2h4q2 0 2 2v5h5q2 0 2 2v3q0 2-2 2h-5v13h-8V21h-5q-2 0-2-2v-3q0-2 2-2h5Z"/><path d="M50 38C57 24 82 27 80 45C79 55 71 60 68 68H32C29 60 21 55 20 45C18 27 43 24 50 38Z"/><path d="M32 66H68L71 80H29Z"/>${BASE}`,
};

// Detalhe por cima: olho, corte do bispo, faixas.
const MARKS = {
  p: '',
  r: '<path d="M37 53H63"/>',
  n: '<circle class="dot" cx="42" cy="32" r="3.4"/><circle class="dot" cx="23" cy="52" r="2"/><path d="M57 25C61 27 62 30 61 34M66 37C69 40 70 44 68 48M70 54C71 59 70 63 67 67"/>',
  b: '<path d="M55 28L47 39"/>',
  q: '<path d="M33 62Q50 66 67 62M33 73H67"/>',
  k: '<path d="M34 68H66"/><path d="M50 40V56"/>',
};

// ---- Pixel ---- # cor, s sombra, e detalhe. Metade esquerda; o cavalo vem inteiro.
const PIXELS = {
  p: '.......|.......|.......|.....##|....###|....###|.....##|...####|.....##|.....##|....###|....###|...####|..#####',
  r: '.......|.......|..##.##|..##.##|..#####|...####|...#eee|....###|....###|....###|....###|...####|..#eeee|..#####',
  b: '......#|......#|.....##|....###|...####|...####|...####|....###|...#eee|.....##|....###|....###|..#####|..#####',
  q: '......#|.#....#|.##.#.#|.######|.######|..#####|...####|....###|...#eee|....###|....###|...####|..#####|..#####',
  k: '......#|....###|......#|......#|....###|..#####|.######|.######|..#####|...####|...#eee|....###|...####|..#####',
  n: '.....#........|....###.......|...######.....|..########....|..#e#######s..|.#########s...|###########ss..|e###.######ss.|.##..######s..|....#######ss.|...#######ss..|...#######ss..|..#########ss.|..#########ss.',
};
function pixels(t) {
  const rows = PIXELS[t].split('|').map((r) => (r.length === 14 ? r : r + [...r].reverse().join('')));
  if (t !== 'n') rows.forEach((r, y) => { rows[y] = r.replace(/#(?=\.*$)/, 's'); });
  if (t === 'b') { rows[4] = '...#####e#s...'; rows[5] = '...####e##s...'; }
  const at = (x, y) => rows[y]?.[x] ?? '.';
  const out = { o: '', f: '', sh: '', e: '' };
  const cls = { '#': 'f', s: 'sh', e: 'e' };
  for (let y = -1; y <= 14; y += 1) {
    for (let x = -1; x <= 14; x += 1) {
      const c = at(x, y);
      const near = c !== '.' || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => at(x + i, y + j) !== '.');
      if (!near) continue;
      out[c === '.' ? 'o' : cls[c]] += `M${8 + x * 6} ${8 + y * 6 - 2}h6v6h-6z`;
    }
  }
  return Object.entries(out).map(([k, d]) => `<path class="px-${k}" d="${d}"/>`).join('');
}

// ---- Papel ---- dobras: pontos e tom, do claro (1) ao escuro (4).
const PAPER_BASE = [['22,91 78,91 70,79 30,79', 3], ['22,91 50,91 40,79 30,79', 2]];
const FOLDS = {
  p: [['50,17 67,33 50,50 33,33', 1], ['50,17 67,33 50,50', 3], ['50,46 66,79 34,79', 2], ['50,46 66,79 50,79', 4]],
  r: [['28,16 40,16 40,25 50,25 50,45 38,45 28,36', 1], ['72,16 60,16 60,25 50,25 50,45 62,45 72,36', 3], ['45,14 55,14 55,30 45,30', 2], ['38,45 50,45 50,79 33,79', 2], ['50,45 62,45 67,79 50,79', 4]],
  n: [['42,8 56,22 34,28', 3], ['34,24 56,20 50,48 30,34', 1], ['30,34 50,48 24,62 15,52', 2], ['56,20 82,44 50,48', 2], ['82,44 74,79 50,48', 4], ['50,48 74,79 32,79', 3]],
  b: [['50,6 56,13 50,20 44,13', 2], ['50,18 34,38 50,54', 1], ['50,18 66,38 50,54', 3], ['50,18 58,28 48,40', 4], ['50,50 34,79 50,79', 2], ['50,50 66,79 50,79', 4]],
  q: [['14,26 40,50 28,64', 1], ['86,26 60,50 72,64', 4], ['33,15 50,58 28,64', 2], ['67,15 50,58 72,64', 3], ['50,10 62,46 50,64', 3], ['50,10 38,46 50,64', 1], ['28,60 50,56 50,79 32,79', 2], ['72,60 50,56 50,79 68,79', 4]],
  k: [['46,5 54,5 54,28 46,28', 2], ['39,11 61,11 61,18 39,18', 1], ['50,24 50,68 32,68 18,42 30,28', 1], ['50,24 50,68 68,68 82,42 70,28', 3], ['50,24 50,68 34,42', 2], ['50,24 50,68 66,42', 4], ['32,66 50,66 50,79 30,79', 2], ['68,66 50,66 50,79 70,79', 4]],
};
const paper = (t) => {
  const all = [...FOLDS[t], ...PAPER_BASE];
  return `<g class="o">${all.map(([p]) => `<polygon points="${p}"/>`).join('')}</g>${all.map(([p, n]) => `<polygon class="t${n}" points="${p}"/>`).join('')}`;
};

// ---- Madeira ---- perfil de peça torneada.
const FOOT = '<path d="M23 91q-4 0-2-4l4-7h50l4 7q2 4-2 4Z"/><rect x="29" y="72" width="42" height="8" rx="4"/>';
const TURN = '<ellipse cx="50" cy="48" rx="16" ry="4.5"/><path d="M42 48C43 61 36 67 33 74H67C64 67 57 61 58 48Z"/>';
const WOOD = {
  p: `<circle cx="50" cy="33" r="13.5"/>${TURN}${FOOT}`,
  r: `<path d="M29 17h11v7h5v-7h10v7h5v-7h11v18l-6 6H35l-6-6Z"/><path d="M39 40H61C60 55 63 66 67 74H33C37 66 40 55 39 40Z"/>${FOOT}`,
  n: `<path d="M34 75C33 63 46 60 50 48C45 53 40 53 36 57C31 61 26 62 22 59C17 56 17 51 20 46C24 39 28 36 31 29C33 24 37 20 42 17L43 8L53 15C70 17 81 33 79 52C78 62 71 68 68 75Z"/>${FOOT}`,
  b: `<circle cx="50" cy="12" r="5"/><path d="M50 15C61 24 67 34 63 42Q60 48 50 48Q40 48 37 42C33 34 39 24 50 15Z"/>${TURN}${FOOT}`,
  q: `<circle cx="50" cy="13" r="5"/><path d="M27 20Q34 27 39 19Q45 26 50 18Q55 26 61 19Q66 27 73 20L62 46H38Z"/>${TURN}${FOOT}`,
  k: `<path d="M46.5 5h7v6h6v7h-6v8h-7v-8h-6v-7h6Z"/><path d="M31 29Q50 17 69 29L61 46H39Z"/>${TURN}${FOOT}`,
};
const WOOD_MARKS = {
  p: '', r: '<path d="M36 41H64"/>', n: '<circle class="dot" cx="43" cy="31" r="3"/><path d="M58 24C67 31 70 43 67 56"/>', b: '<path d="M56 26L48 37"/>', q: '<path d="M37 41H63"/>', k: '<path d="M37 41H63"/>',
};
const GRAIN = '<path d="M20 30Q45 22 62 34T95 28M15 44Q40 36 58 47T95 42M15 60Q38 52 55 62T95 57M15 86Q40 81 60 87T95 84M20 14Q45 8 62 17T90 12"/>';

const wrap = (inner, cls) => `<svg class="pc ${cls}" viewBox="0 0 100 100" aria-hidden="true">${inner}</svg>`;

// need: o que abre o item. Sem need, livre. { level: 3 } ou { badge: 'dias-7' }.
export const SETS = {
  chiclete: {
    name: 'Chiclete',
    draw: (t) => `<g class="o">${SHAPES[t]}</g><g class="f">${SHAPES[t]}</g><g class="sh" clip-path="url(#cio-half)">${SHAPES[t]}</g><g class="m">${MARKS[t]}</g>`,
  },
  classico: {
    name: 'Clássico',
    draw: (t) => `<g class="o">${SHAPES[t]}</g><g class="f">${SHAPES[t]}</g><g class="m">${MARKS[t]}</g>`,
  },
  relevo: {
    name: 'Relevo',
    draw: (t) => `<ellipse class="floor" cx="50" cy="91" rx="31" ry="6"/><g class="g">${SHAPES[t]}</g><g class="hl" clip-path="url(#cio-left)">${SHAPES[t]}</g><g class="m">${MARKS[t]}</g>`,
  },
  contorno: {
    name: 'Contorno',
    draw: (t) => `<g class="o">${SHAPES[t]}</g><g class="in">${SHAPES[t]}</g><g class="m">${MARKS[t]}</g>`,
  },
  ficha: {
    name: 'Ficha',
    draw: (t) => `<circle class="edge" cx="50" cy="54" r="40"/><circle class="disc" cx="50" cy="48" r="40"/><g class="glyph" transform="translate(21 17) scale(.58)">${SHAPES[t]}</g>`,
  },
  madeira: {
    name: 'Torneada',
    need: { level: 5 },
    draw: (t) => `<g class="o">${WOOD[t]}</g><g class="g">${WOOD[t]}</g><g class="grain" clip-path="url(#cio-wood-${t})">${GRAIN}</g><g class="m">${WOOD_MARKS[t]}</g>`,
  },
  pixel: { name: 'Pixel', need: { level: 3 }, draw: pixels },
  papel: { name: 'Dobradura', need: { badge: 'primeira-vitoria' }, draw: paper },
  neon: {
    name: 'Neon',
    need: { badge: 'dias-7' },
    draw: (t) => `<g class="glow">${SHAPES[t]}</g><g class="o">${SHAPES[t]}</g><g class="f">${SHAPES[t]}</g><g class="m">${MARKS[t]}</g>`,
  },
};

// Cores em css/board.css.
export const BOARDS = {
  menta: { name: 'Menta' },
  madeira: { name: 'Madeira' },
  oceano: { name: 'Oceano' },
  ameixa: { name: 'Ameixa' },
  grafite: { name: 'Grafite' },
  papel: { name: 'Papel' },
  bosque: { name: 'Bosque' },
  coral: { name: 'Coral', need: { level: 4 } },
  marmore: { name: 'Mármore', need: { level: 7 } },
  noite: { name: 'Noite', need: { badge: 'dias-3' } },
};

const NAMES = { p: 'peão', n: 'cavalo', b: 'bispo', r: 'torre', q: 'dama', k: 'rei' };
export const pieceName = (t) => NAMES[t];

// code: 'wp', 'bk'. Volta nó SVG.
export function pieceSvg(code, set = 'chiclete') {
  const id = SETS[set] ? set : 'chiclete';
  return svg(wrap(SETS[id].draw(code[1]), `set-${id} ${code[0] === 'w' ? 'white' : 'black'}`));
}

// Só a forma, uma cor. Para ícone e selo.
export const glyph = (t, cls = '') => svg(`<svg class="glyph-ico" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">${SHAPES[t]}</svg>`, cls);

// Recortes e degradês usados pelos jogos. Uma vez por página.
export function mountDefs() {
  if (document.getElementById('cio-defs')) return;
  document.body.prepend(svg(`<svg id="cio-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <clipPath id="cio-half"><rect x="50" y="0" width="50" height="100"/></clipPath>
    <clipPath id="cio-left"><rect x="0" y="0" width="44" height="78"/></clipPath>
    <linearGradient id="cio-gw" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#E4EAEA"/><stop offset="1" stop-color="#AEBBBD"/></linearGradient>
    <linearGradient id="cio-gb" x1="0" x2="1"><stop offset="0" stop-color="#7A8886"/><stop offset=".5" stop-color="#46524F"/><stop offset="1" stop-color="#232B2A"/></linearGradient>
    <linearGradient id="cio-ww" x1="0" x2="1"><stop offset="0" stop-color="#FFE9C4"/><stop offset=".5" stop-color="#F0CB92"/><stop offset="1" stop-color="#CF9E60"/></linearGradient>
    <linearGradient id="cio-wb" x1="0" x2="1"><stop offset="0" stop-color="#7A4A2E"/><stop offset=".5" stop-color="#532E1B"/><stop offset="1" stop-color="#321A0F"/></linearGradient>
    ${Object.entries(WOOD).map(([t, d]) => `<clipPath id="cio-wood-${t}">${d}</clipPath>`).join('')}
  </defs></svg>`));
}
