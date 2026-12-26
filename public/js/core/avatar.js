// Avatar montável. Tudo SVG daqui. Só valor da lista entra no desenho.
import { SHAPES } from './pieces.js';
import { svg } from './ui.js';

export const COLORS = {
  '#00C795': 'Menta', '#1CB0F6': 'Azul', '#8B5CF6': 'Roxo', '#F472B6': 'Rosa', '#FF5A5A': 'Vermelho',
  '#FF9600': 'Laranja', '#E5B000': 'Amarelo', '#58A700': 'Verde', '#4B5F80': 'Aço', '#33413E': 'Grafite',
};
// fill, linha
export const TINTS = {
  branco: { name: 'Branca', f: '#FFFFFF', o: '#22302D' },
  preto: { name: 'Preta', f: '#33413E', o: '#0E1514' },
  ouro: { name: 'Ouro', f: '#FFD43B', o: '#7A5200', need: { badge: 'vitorias-10' } },
  menta: { name: 'Menta', f: '#B6F2DF', o: '#0B5B49' },
  rosa: { name: 'Rosa', f: '#FFC2DD', o: '#8A2456' },
  ceu: { name: 'Céu', f: '#BFE8FF', o: '#0F4C70' },
};

const rays = Array.from({ length: 8 }, (_, i) => `<path d="M50 54L35 -30H65Z" transform="rotate(${i * 45} 50 54)"/>`).join('');
const grid = (n, fn) => Array.from({ length: n * n }, (_, i) => fn(i % n, Math.floor(i / n))).join('');
export const BACKS = {
  liso: { name: 'Liso', d: '' },
  xadrez: { name: 'Xadrez', d: grid(4, (x, y) => ((x + y) % 2 ? `<rect x="${x * 25}" y="${y * 25}" width="25" height="25"/>` : '')) },
  raios: { name: 'Raios', d: rays },
  bolas: { name: 'Bolinhas', d: grid(5, (x, y) => `<circle cx="${x * 22 + (y % 2 ? 17 : 6)}" cy="${y * 21 + 8}" r="4.5"/>`) },
  ondas: { name: 'Ondas', d: '<path d="M0 62Q12 52 25 62T50 62T75 62T100 62V100H0Z"/><path d="M0 80Q12 70 25 80T50 80T75 80T100 80V100H0Z"/>', need: { level: 3 } },
  noite: { name: 'Estrelas', d: [[14, 16, 1], [82, 14, 1.3], [90, 48, 0.8], [10, 52, 0.9], [66, 8, 0.6], [28, 7, 0.6], [88, 76, 1], [12, 82, 1.1]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -8L2 -2L8 0L2 2L0 8L-2 2L-8 0L-2 -2Z"/>`).join(''), need: { badge: 'dias-3' } },
};

const box = (w, c, extra = '') => `<rect x="${w / 2}" y="${w / 2}" width="${100 - w}" height="${100 - w}" rx="${28 - w / 2}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const leaf = (a) => `<ellipse cx="50" cy="5.5" rx="7" ry="3.4" transform="rotate(${a} 50 50)"/>`;
export const FRAMES = {
  nenhuma: { name: 'Sem', d: '' },
  simples: { name: 'Simples', d: box(5, '#fff', 'opacity=".9"') },
  pontos: { name: 'Pontos', d: box(5, '#fff', 'stroke-dasharray="0.1 9.5" stroke-linecap="round"') },
  madeira: { name: 'Madeira', d: `${box(8, '#6B4218')}${box(5, '#C58F5C')}`, need: { level: 3 } },
  ouro: { name: 'Ouro', d: `${box(9, '#9A6A00')}${box(6.5, '#FFD43B')}${box(2, '#FFF3B8')}`, need: { badge: 'elo-600' } },
  louro: { name: 'Louros', d: `${box(3, '#2F7A12')}<g fill="#8BE34A" stroke="#2F7A12" stroke-width="1">${[205, 222, 239, 256, 273, 290, 155, 138, 121, 104, 87, 70].map((a) => leaf(a)).join('')}</g>`, need: { badge: 'gigante' } },
};

// Onde fica a cabeça de cada peça. top: em cima. face: olhos. neck: pescoço.
const SPOT = {
  p: { top: [50, 21, 0.95, 0], face: [50, 33, 0.95], neck: [50, 51, 1] },
  n: { top: [53, 17, 0.95, 16], face: [40, 33, 0.8], neck: [60, 67, 1.35] },
  b: { top: [50, 14, 0.8, 0], face: [50, 37, 1], neck: [50, 52, 1.05] },
  r: { top: [50, 18, 1.1, 0], face: [50, 32, 1.1], neck: [50, 48, 1.1] },
  q: { top: [50, 15, 0.9, 0], face: [50, 52, 1.05], neck: [50, 69, 1.4] },
  k: { top: [50, 12, 0.85, 0], face: [50, 50, 1.15], neck: [50, 69, 1.3] },
};
const LINE = 'stroke="#22302D" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
export const EXTRAS = {
  nada: { name: 'Sem', at: 'top', d: '' },
  oculos: { name: 'Óculos', at: 'face', d: `<g ${LINE}><circle cx="-9" cy="0" r="7" fill="#fff"/><circle cx="9" cy="0" r="7" fill="#fff"/><path d="M-2 0H2" fill="none"/><circle cx="-8" cy="0" r="2" fill="#22302D"/><circle cx="10" cy="0" r="2" fill="#22302D"/></g>` },
  escuro: { name: 'Óculos escuros', at: 'face', d: `<path d="M-18 -5H18V0Q17 7 10 7Q4 7 2 -1H-2Q-4 7 -10 7Q-17 7 -18 0Z" fill="#22302D" ${LINE}/><path d="M-14 -1l3 -2M6 -1l3 -2" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`, need: { level: 2 } },
  bone: { name: 'Boné', at: 'top', d: `<g ${LINE}><path d="M-15 5Q-15 -11 0 -11Q15 -11 15 5Z" fill="#FF4B4B"/><path d="M-13 5Q-28 3 -29 8Q-20 11 15 5Z" fill="#D33131"/><circle cx="0" cy="-11" r="2" fill="#D33131"/></g>` },
  laco: { name: 'Laço', at: 'neck', d: `<g ${LINE} fill="#F472B6"><path d="M0 0L-14 -8V8ZM0 0L14 -8V8Z"/><circle r="4" fill="#D9428F"/></g>` },
  cachecol: { name: 'Cachecol', at: 'neck', d: `<g ${LINE}><path d="M7 1L15 20L7 23L1 4Z" fill="#D97A00"/><rect x="-16" y="-5" width="32" height="10" rx="5" fill="#FF9600"/><path d="M-6 -5V5M4 -5V5" fill="none"/></g>`, need: { badge: 'dias-7' } },
  mago: { name: 'Chapéu de mago', at: 'top', d: `<g ${LINE}><path d="M-13 4L2 -20Q8 -16 13 4Z" fill="#8B5CF6"/><ellipse cx="0" cy="5" rx="21" ry="5" fill="#6D3FD9"/><path d="M1 -9l1.5 3 3.5 .5-2.5 2.5 .5 3.5-3-1.5-3 1.5 .5-3.5-2.5-2.5 3.5-.5Z" fill="#FFD43B" stroke="none"/></g>`, need: { badge: 'mate1-10' } },
  coroa: { name: 'Coroa', at: 'top', d: `<g ${LINE} fill="#FFD43B"><path d="M-15 5L-17 -10L-8 -3L0 -13L8 -3L17 -10L15 5Z"/><circle cx="0" cy="0" r="2.4" fill="#FF4B4B"/></g>`, need: { level: 10 } },
};

export const PARTS = { tint: TINTS, back: BACKS, frame: FRAMES, extra: EXTRAS };
const has = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);

// Arruma avatar velho, torto ou vindo de fora.
export function cleanAvatar(a) {
  const x = a && typeof a === 'object' ? a : {};
  return {
    piece: has(SPOT, x.piece) ? x.piece : 'n',
    color: has(COLORS, x.color) ? x.color : '#00C795',
    tint: has(TINTS, x.tint) ? x.tint : 'branco',
    back: has(BACKS, x.back) ? x.back : 'liso',
    frame: has(FRAMES, x.frame) ? x.frame : 'nenhuma',
    extra: has(EXTRAS, x.extra) ? x.extra : 'nada',
  };
}

let n = 0;
// Texto SVG completo. Serve na tela e na imagem do cartão.
export function avatarMarkup(avatar) {
  const a = cleanAvatar(avatar);
  const id = `cio-av-${n += 1}`;
  const t = TINTS[a.tint];
  const e = EXTRAS[a.extra];
  const [x, y, s, turn = 0] = SPOT[a.piece][e.at];
  return `<svg xmlns="http://www.w3.org/2000/svg" class="ava" viewBox="0 0 100 100" width="100" height="100" aria-hidden="true">
    <clipPath id="${id}"><rect width="100" height="100" rx="28"/></clipPath>
    <g clip-path="url(#${id})"><rect width="100" height="100" fill="${a.color}"/><g fill="#fff" opacity=".2">${BACKS[a.back].d}</g>
    <g transform="translate(13 16) scale(.74)"><g fill="${t.o}" stroke="${t.o}" stroke-width="6" stroke-linejoin="round">${SHAPES[a.piece]}</g><g fill="${t.f}">${SHAPES[a.piece]}</g>
    ${a.piece === 'n' ? `<circle cx="42" cy="32" r="3.4" fill="${t.o}"/>` : ''}
    <g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${e.d}</g></g></g>${FRAMES[a.frame].d}</svg>`;
}
export const avatarSvg = (avatar) => svg(avatarMarkup(avatar));
