// Desenho das peças. Feito do zero para o ChessIO.
// Jogo novo = uma entrada em SETS. Cores saem das variáveis --w e --b.
import { svg } from './ui.js';

const BASE = '<rect x="23" y="79" width="54" height="12" rx="6"/>';
const STEM = '<rect x="35" y="47" width="30" height="8" rx="4"/><path d="M42 54C42 67 35 71 32 80H68C65 71 58 67 58 54Z"/>';

export const SHAPES = {
  p: `<circle cx="50" cy="34" r="15"/>${STEM}${BASE}`,
  r: `<path d="M29 19q0-3 3-3h6q3 0 3 3v7h5v-7q0-3 3-3h2q3 0 3 3v7h5v-7q0-3 3-3h6q3 0 3 3v20l-7 8H36l-7-8Z"/><path d="M38 46H62L66 80H34Z"/>${BASE}`,
  n: `<path d="M33 80C33 65 47 60 50 48C45 53 39 55 33 59C27 63 19 58 20 51C21 44 30 39 33 31C35 24 41 20 46 19L47 10Q48 8 50 9L57 18C72 23 79 40 77 58C76 68 72 74 71 80Z"/>${BASE}`,
  b: `<circle cx="50" cy="14" r="6"/><path d="M50 18C66 29 69 42 61 51H39C31 42 34 29 50 18Z"/>${STEM}${BASE}`,
  q: `<circle cx="20" cy="29" r="5.5"/><circle cx="38" cy="19" r="5.5"/><circle cx="62" cy="19" r="5.5"/><circle cx="80" cy="29" r="5.5"/><path d="M20 30L35 47L38 20L50 45L62 20L65 47L80 30L71 63H29Z"/><path d="M31 61H69L73 80H27Z"/>${BASE}`,
  k: `<path d="M46 9q0-2 2-2h4q2 0 2 2v5h5q2 0 2 2v3q0 2-2 2h-5v13h-8V21h-5q-2 0-2-2v-3q0-2 2-2h5Z"/><path d="M50 38C57 24 82 27 80 45C79 55 71 60 68 68H32C29 60 21 55 20 45C18 27 43 24 50 38Z"/><path d="M32 66H68L71 80H29Z"/>${BASE}`,
};

// Detalhe por cima: olho, corte do bispo, faixas.
const MARKS = {
  p: '',
  r: '<path d="M37 53H63"/>',
  n: '<circle class="dot" cx="42" cy="34" r="3.2"/><path d="M59 26C68 34 69 48 66 62"/>',
  b: '<path d="M55 28L47 39"/>',
  q: '<path d="M33 64H67"/>',
  k: '<path d="M34 68H66"/><path d="M50 40V56"/>',
};

const wrap = (inner, cls) => `<svg class="pc ${cls}" viewBox="0 0 100 100" aria-hidden="true">${inner}</svg>`;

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
  </defs></svg>`));
}
