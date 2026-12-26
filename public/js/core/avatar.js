// Avatar montável. Tudo SVG daqui. Só valor da lista entra no desenho.
import { svg } from './ui.js';

export const COLORS = {
  '#00C795': 'Mata', '#1CB0F6': 'Azul', '#8B5CF6': 'Roxo', '#F472B6': 'Rosa', '#FF5A5A': 'Vermelho',
  '#FF9600': 'Laranja', '#E5B000': 'Amarelo', '#58A700': 'Verde', '#4B5F80': 'Aço', '#33413E': 'Grafite',
};
// A chave fica no salvo. A tinta de hoje é outra, mais assentada.
const TONS = { '#00C795': '#3F9A70', '#1CB0F6': '#4A97C4', '#8B5CF6': '#7C62B0', '#F472B6': '#D98CA8', '#FF5A5A': '#CC5542', '#FF9600': '#EC8B34', '#E5B000': '#E3B33C', '#58A700': '#6F9A3B', '#4B5F80': '#54687F', '#33413E': '#3A463F' };
export const colorOf = (c) => TONS[c] || c;
// f: pele, o: linha, e: olho e boca
export const TINTS = {
  branco: { name: 'Branca', f: '#FBF7EC', o: '#2A2A22', v: '#D9A24B' },
  preto: { name: 'Preta', f: '#3B463F', o: '#141A16', e: '#F2EEDF', v: '#717D73' },
  ouro: { name: 'Ouro', f: '#F5C443', o: '#6B4300', v: '#FFF1BE', need: { badge: 'vitorias-10' } },
  menta: { name: 'Menta', f: '#BFE3CB', o: '#1F4D39', v: '#4E9A74' },
  rosa: { name: 'Rosa', f: '#F3C3CB', o: '#74283F', v: '#C2566F' },
  ceu: { name: 'Céu', f: '#BFDDEC', o: '#1D4A66', v: '#4F8FB5' },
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

const box = (w, c, extra = '') => `<rect x="${w / 2}" y="${w / 2}" width="${100 - w}" height="${100 - w}" rx="${18 - w / 2}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const leaf = (a) => `<ellipse cx="50" cy="5.5" rx="7" ry="3.4" transform="rotate(${a} 50 50)"/>`;
export const FRAMES = {
  nenhuma: { name: 'Sem', d: '' },
  simples: { name: 'Simples', d: box(5, '#fff', 'opacity=".9"') },
  pontos: { name: 'Pontos', d: box(5, '#fff', 'stroke-dasharray="0.1 9.5" stroke-linecap="round"') },
  madeira: { name: 'Madeira', d: `${box(8, '#6B4218')}${box(5, '#C58F5C')}`, need: { level: 3 } },
  ouro: { name: 'Ouro', d: `${box(9, '#9A6A00')}${box(6.5, '#FFD43B')}${box(2, '#FFF3B8')}`, need: { badge: 'elo-600' } },
  louro: { name: 'Louros', d: `${box(3, '#2F7A12')}<g fill="#8BE34A" stroke="#2F7A12" stroke-width="1">${[205, 222, 239, 256, 273, 290, 155, 138, 121, 104, 87, 70].map((a) => leaf(a)).join('')}</g>`, need: { badge: 'gigante' } },
};

// Cada peça é uma pessoa: corpo, sombra, detalhe por cima e rosto. v: cor que muda (cabelo, barba).
const FIGS = {
  // Peão: criança curiosa, topete, sardas.
  p: {
    body: '<path d="M49 15C46 9 49 3 58 2C55 7 58 10 57 15C69 17 77 26 76 38C75 48 70 55 63 58C66 72 76 78 79 96H23C26 80 36 74 39 60C30 57 25 49 25 39C25 26 35 16 49 15Z"/>',
    sh: '<path d="M57 15C69 17 77 26 76 38C75 48 70 55 63 58C66 72 76 78 79 96H60C62 78 56 68 54 60C66 54 70 34 57 15Z"/>',
    v: '<path d="M33 60Q51 68 68 57L71 64Q52 76 31 68Z"/>',
    face: '<ellipse cx="38" cy="37" rx="3.6" ry="5"/><ellipse cx="57" cy="36" rx="3.6" ry="5"/><path class="l" d="M33 28Q37 25 41 27M54 25Q59 22 62 26M43 47Q49 51 55 45"/><g opacity=".45"><circle cx="31" cy="44" r="1.3"/><circle cx="34.5" cy="46.5" r="1.3"/><circle cx="63" cy="43.5" r="1.3"/><circle cx="66" cy="41" r="1.3"/></g>',
  },
  // Cavalo: franja no olho, meio sorriso.
  n: {
    body: '<path d="M30 96C29 78 43 69 48 57C42 61 37 62 32 66C25 71 14 68 11 59C9 52 13 46 18 41C24 35 27 27 34 21L36 4C44 6 50 10 54 15C73 20 84 38 83 62C82 76 82 86 85 96Z"/>',
    sh: '<path d="M48 57C54 52 57 46 56 40C64 54 58 76 52 96H85C82 86 82 76 83 62C84 38 73 20 54 15C66 26 68 44 62 60C58 68 50 74 44 78C46 70 47 63 48 57Z"/>',
    v: '<path d="M46 10C62 8 80 20 88 38C84 38 82 39 81 41C87 47 91 57 90 66C86 64 84 65 82 67C86 75 88 86 88 96H72C78 70 74 38 54 24C50 31 44 35 36 36C38 26 40 16 46 10Z"/>',
    face: '<path d="M37 41C41 38 46 39 48 43C45 47 39 47 37 41Z"/><path class="l" d="M15 53q2-3 5-2M15 62Q23 65 30 58"/>',
  },
  // Bispo: comprido, narigudo, sereno.
  b: {
    body: '<path d="M55 11C71 20 78 34 73 47C71 53 68 56 64 58C66 74 74 80 76 96H25C28 80 38 74 40 59C33 56 29 51 28 44C26 30 37 17 48 11C45 7 47 2 52 2C57 2 59 7 55 11Z"/>',
    sh: '<path d="M55 11C71 20 78 34 73 47C71 53 68 56 64 58C66 74 74 80 76 96H58C60 78 56 70 55 59C66 52 68 28 55 11Z"/>',
    v: '<path d="M35 58Q50 65 68 57L70 64Q51 72 33 65ZM66 18L55 31L59 34L71 24Z"/>',
    face: '<path class="l" d="M33 41Q37 45 42 41M53 41Q58 45 63 40M47 38C47 45 41 48 44 51Q46 53 50 52M46 56.5Q50 58 54 56"/>',
  },
  // Torre: parruda, bigodão, cara fechada.
  r: {
    body: '<path d="M21 17L35 13L37 23L44 22L43 11L57 11L58 21L66 21L66 12L80 15L78 37L71 44C70 62 74 78 79 96H21C27 78 30 62 29 45L22 38Z"/>',
    sh: '<path d="M66 12L80 15L78 37L71 44C70 62 74 78 79 96H59C62 74 60 58 60 44L64 36Z"/>',
    v: '<path d="M50 62C43 57 34 60 27 71C36 74 45 73 50 67C56 73 66 72 74 67C67 57 57 57 50 62Z"/>',
    face: '<circle cx="40" cy="51" r="3.2"/><circle cx="60" cy="50" r="3.2"/><path class="l g" d="M32 43L45 46.500M55 45.500L68 41"/><path class="l" d="M28 37Q50 41 72 36" opacity=".35"/>',
  },
  // Dama: queixo erguido, olho de quem já viu o seu lance.
  q: {
    body: '<path d="M22 22C17 22 16 15 21 14C26 13 28 19 25 22L35 32L37 14C32 12 33 5 38 5C44 5 44 12 40 14L50 30L59 11C55 8 57 2 62 3C68 4 66 11 62 12L66 32L78 21C75 17 79 13 83 15C87 18 84 24 80 23L73 45C76 60 69 72 59 76C61 84 71 86 76 96H27C30 87 42 85 44 76C32 72 26 60 29 45Z"/>',
    sh: '<path d="M80 23L73 45C76 60 69 72 59 76C61 84 71 86 76 96H56C56 88 50 82 52 76C64 70 66 56 62 40Z"/>',
    v: '<path d="M28 35Q50 43 75 32L73.5 42Q50 51 29 45Z"/><circle cx="29" cy="67" r="3.4"/><circle cx="74" cy="65" r="3.4"/>',
    face: '<path d="M35 58Q40 54 46 57Q44 63 40 63Q36 62 35 58ZM55 57Q60 53 66 55Q65 61 61 61.5Q57 61 55 57Z"/><path class="l" d="M34 58L31 56M66 55L69 52M55 50Q61 46 66 49M46 69Q51 71 56 67"/>',
  },
  // Rei: barba enorme, coroa torta, sono.
  k: {
    body: '<path d="M49 12L48 8L43 9L42 4L47 3L46-2L52-3L53 2L58 1L59 6L54 7L55 12L66 21L80 15L75 37C80 60 72 76 82 96H20C28 78 22 60 27 38L20 18L35 23Z"/>',
    sh: '<path d="M80 15L75 37C80 60 72 76 82 96H64C68 72 70 56 65 38L66 21Z"/>',
    v: '<path d="M26 47C22 70 32 88 52 91C72 88 81 68 76 45C70 54 62 57 57 55Q51 52 45 56C38 57 30 54 26 47Z"/>',
    face: '<path class="l" d="M34 47Q39 50 44 46M57 46Q62 49 67 45M35 52Q39 54 42 52.500M60 52Q64 53 67 50.5"/><path class="l g" d="M32 40Q38 36 44 40M57 39Q63 35 69 38"/><path class="l" d="M45 64Q51 68 58 63"/>',
  },
};
// Onde vai o acessório. top: em cima. face: olhos. neck: pescoço. [x, y, escala, giro]
const SPOT = {
  p: { top: [50, 18, 1.15, 4], face: [47.500, 37, 1.05, -2], neck: [51, 66, 1.15] },
  n: { top: [47, 14, 1, 14], face: [40, 42, 0.85, -4], neck: [60, 74, 1.4, -8] },
  b: { top: [51, 9, 0.85, 4], face: [48, 41, 1.05], neck: [51, 64, 1.15] },
  r: { top: [50, 13, 1.35, -2], face: [50, 50, 1.1, -2], neck: [50, 79, 1.3] },
  q: { top: [51, 10, 1, 5], face: [50.500, 58, 1.1, -4], neck: [52, 80, 1.1] },
  k: { top: [51, 4, 1, -6], face: [51, 47, 1.2, -2], neck: [52, 88, 1.3] },
};
const LINE = 'stroke="#22302D" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
export const EXTRAS = {
  nada: { name: 'Sem', at: 'top', d: '' },
  oculos: { name: 'Óculos', at: 'face', d: `<g ${LINE}><circle cx="-9" cy="0" r="7" fill="#fff"/><circle cx="9" cy="0" r="7" fill="#fff"/><path d="M-2 0H2" fill="none"/><circle cx="-8" cy="0" r="2" fill="#22302D"/><circle cx="10" cy="0" r="2" fill="#22302D"/></g>` },
  escuro: { name: 'Óculos escuros', at: 'face', d: `<path d="M-18 -5H18V0Q17 7 10 7Q4 7 2 -1H-2Q-4 7 -10 7Q-17 7 -18 0Z" fill="#22302D" ${LINE}/><path d="M-14 -1l3 -2M6 -1l3 -2" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`, need: { level: 2 } },
  bone: { name: 'Boné', at: 'top', d: `<g ${LINE}><path d="M-15 5Q-15 -11 0 -11Q15 -11 15 5Z" fill="#D64A36"/><path d="M-13 5Q-28 3 -29 8Q-20 11 15 5Z" fill="#9F2D1D"/><circle cx="0" cy="-11" r="2" fill="#9F2D1D"/></g>` },
  laco: { name: 'Laço', at: 'neck', d: `<g ${LINE} fill="#D9667F"><path d="M0 0L-14 -8V8ZM0 0L14 -8V8Z"/><circle r="4" fill="#B3425B"/></g>` },
  cachecol: { name: 'Cachecol', at: 'neck', d: `<g ${LINE}><path d="M7 1L15 20L7 23L1 4Z" fill="#B9610F"/><rect x="-16" y="-5" width="32" height="10" rx="5" fill="#EE8A2E"/><path d="M-6 -5V5M4 -5V5" fill="none"/></g>`, need: { badge: 'dias-7' } },
  mago: { name: 'Chapéu de mago', at: 'top', d: `<g ${LINE}><path d="M-13 4L2 -20Q8 -16 13 4Z" fill="#6E58A6"/><ellipse cx="0" cy="5" rx="21" ry="5" fill="#554287"/><path d="M1 -9l1.5 3 3.5 .5-2.5 2.5 .5 3.5-3-1.5-3 1.5 .5-3.5-2.5-2.5 3.5-.5Z" fill="#FFD43B" stroke="none"/></g>`, need: { badge: 'mate1-10' } },
  coroa: { name: 'Coroa', at: 'top', d: `<g ${LINE} fill="#FFD43B"><path d="M-15 5L-17 -10L-8 -3L0 -13L8 -3L17 -10L15 5Z"/><circle cx="0" cy="0" r="2.4" fill="#D64A36"/></g>`, need: { level: 10 } },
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
  const fig = FIGS[a.piece];
  const eye = t.e || t.o;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="ava" viewBox="0 0 100 100" width="100" height="100" aria-hidden="true">
    <clipPath id="${id}"><rect width="100" height="100" rx="18"/></clipPath>
    <g clip-path="url(#${id})"><rect width="100" height="100" fill="${colorOf(a.color)}"/><g fill="#fff" opacity=".16">${BACKS[a.back].d}</g>
    <g transform="translate(8 17) scale(.86)"><g fill="${t.o}" stroke="${t.o}" stroke-width="5" stroke-linejoin="round">${fig.body}</g><g fill="${t.f}">${fig.body}</g>
    <g fill="${t.o}" opacity=".16">${fig.sh}</g><g fill="${t.v}">${fig.v}</g>
    <g fill="${eye}">${fig.face.replaceAll('class="l g"', `fill="none" stroke="${eye}" stroke-width="4.6" stroke-linecap="round"`).replaceAll('class="l"', `fill="none" stroke="${eye}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"`)}</g>
    <g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${e.d}</g></g></g>${FRAMES[a.frame].d}</svg>`;
}
export const avatarSvg = (avatar) => svg(avatarMarkup(avatar));
