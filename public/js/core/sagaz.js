// Sagaz, a raposa treinadora. Olha para a direita, para o balão. Humor: normal | feliz | pensa | triste
// Cada <g class="s-..."> mexe sozinho. Movimento em css/anim.css.
import { svg } from './ui.js';

const [PELO, SOMBRA, CREME, ESCURO, MEIA] = ['#F07E2D', '#CE5C15', '#FFF0DC', '#35211A', '#5E3625'];

const OLHOS = {
  normal: `<ellipse cx="60" cy="54" rx="4.8" ry="7.2"/><ellipse cx="87.5" cy="51.5" rx="3.7" ry="6.3"/><g fill="#fff"><circle cx="62" cy="50.5" r="1.9"/><circle cx="89" cy="48.5" r="1.5"/></g>`,
  pensa: `<ellipse cx="61.5" cy="52" rx="4.8" ry="6.8"/><ellipse cx="89" cy="49" rx="3.7" ry="6"/><g fill="#fff"><circle cx="64" cy="48" r="2.2"/><circle cx="91" cy="45.5" r="1.7"/></g>`,
  feliz: `<g fill="none" stroke="${ESCURO}" stroke-width="4.6" stroke-linecap="round"><path d="M52 56Q59 45 67.5 53"/><path d="M83 52Q88 43.5 94 50"/></g>`,
  triste: `<path d="M54.5 53Q61 48 66 51C66 59 63 62 60 62S54.5 59 54.5 53Z"/><path d="M83.5 50Q87 47.5 92 51.5C91.5 57 90 59 87.5 59S83.5 56 83.5 50Z"/><g fill="#fff"><circle cx="62" cy="54.5" r="1.7"/><circle cx="88.5" cy="52.5" r="1.3"/></g>`,
};
const TESTA = {
  normal: '<path d="M50 42.5Q57 37 65.5 40.5"/><path d="M83.5 39.5Q88 36.5 93 40"/>',
  pensa: '<path d="M52 43.5Q59 42 66 44"/><path d="M83 35.5Q89 31 94.5 36"/>',
  feliz: '<path d="M49 40Q57 33 66 38"/><path d="M83 36.5Q88 32.5 93.5 36.5"/>',
  triste: '<path d="M48.5 48Q55 41 64 41"/><path d="M83 40Q90 40 94.5 46"/>',
};
const BOCA = {
  normal: '<path d="M109 71.5C102 79 92 82 82 78.5Q79.5 77 79.5 74"/>',
  pensa: '<path d="M108 72.5C103 76.5 98 77.5 93 76.5"/>',
  feliz: '<path d="M109 71C101 75 90 77 77 73.5C79 84 86 89 93 87C101 85 107 79 109 71Z" fill="#8E2B2B"/><path d="M83 83.5C87 79.5 94 80 98 84C92 89 86 88 83 83.5Z" fill="#F28B7A" stroke="none"/>',
  triste: '<path d="M108 73.5C101 73 94 75.5 88 81"/>',
};
// Pose: cada humor tem a sua pata.
const PATA = {
  normal: '',
  pensa: `<path d="M75 131C80 121 78 113 76 106L93 100C100 108 102 120 99 131Z" fill="${PELO}"/><path d="M76.5 109C73 102 72 95 77 91C82 87.5 91 89 93.5 95C95 99 95.5 102 95.5 105Q86 111 76.5 109Z" fill="${MEIA}"/><path d="M81.5 98Q80 94 83 92M87.5 98.5Q86.5 95 88.5 93" fill="none" stroke="#936450" stroke-width="2.2" stroke-linecap="round"/>`,
  feliz: `<path d="M80 131C91 124 99 116 101 106L114 109C113 118 109 125 103 131Z" fill="${PELO}"/><path d="M100 111C97 104 98 95 104 92.5C111 90.5 118 96 117.5 104C117 109 115 112 113 114Q106 115 100 111Z" fill="${MEIA}"/><path d="M104.5 99.5l-.5-3M109.5 98.5l.3-3M113.8 101l1.4-2.4" stroke="#A87A66" stroke-width="2.4" stroke-linecap="round"/>`,
  triste: '',
};

export function sagaz(mood = 'normal') {
  const m = Object.hasOwn(OLHOS, mood) ? mood : 'normal';
  return svg(`<svg class="galope sagaz m-${m}" viewBox="0 0 120 130" aria-hidden="true">
    <g class="s-tail"><path d="M44 130C20 134 0 126 0 110C0 99 5 93 6 82C18 87 29 95 32 104C35 112 40 115 48 116Z" fill="${SOMBRA}"/><path d="M1.6 101C3 94 5.6 89 6 82C15 85.5 22 90 26.5 95C22.5 94 21 98 17.5 94.5C15 99.5 11.5 95 9 97.5C6.5 100 4 98 1.6 101Z" fill="${CREME}" stroke="${CREME}" stroke-width="1.2" stroke-linejoin="round"/></g>
    <path d="M44 84C33 94 27 112 27 131H93C95 114 91 96 81 84Z" fill="${PELO}"/><path d="M44 84C33 94 27 112 27 131H43C40 114 44 100 54 92Z" fill="${SOMBRA}"/>
    <path d="M58 96C54 108 56 121 62 131H84C89 118 88 104 80 94Z" fill="${CREME}"/>
    <path d="M47 99C45 108 41 115 36 121L49 127C56 119 59 110 59 101Z" fill="#205640"/><path d="M36 82C50 95 74 97 90 84C93 87 94 93 92 97C76 110 48 108 34 96C32 91 33 85 36 82Z" fill="#2F7A59"/>
    <g class="s-head">
      <g class="s-ear r"><path d="M65 30C66 18 71 8 79 3C82 1.5 85.5 3 86 7C87.5 18 87 30 84 40Z" fill="${SOMBRA}"/><path d="M72.5 9.5C74.5 6.8 76.7 4.5 79 3C82 1.5 85.5 3 86 7L86.7 15C82 16.5 76 14.5 72.5 9.5Z" fill="${MEIA}"/></g>
      <g class="s-ear l"><path d="M30 46C23 30 20 16 23 6C24.5 1.5 29 1 32.5 4C43 12 54 20 60 30Z" fill="${PELO}"/><path d="M36 38C31 29 29.5 21 30.5 14.5C38 18 45 24 49.5 30Z" fill="#8A3D14"/><path d="M21.9 17C21.4 13 21.8 9 23 6C24.5 1.5 29 1 32.5 4L41 10.8C36 16 29 19 21.9 17Z" fill="${MEIA}"/></g>
      <path d="M34 34C45 23 67 21 80 29C88.5 34 92 43 98 49C104 54.5 111 58 115 62.5C118.5 66.5 117 72 111 74C101 78 93 84 83 88.5C69 94 52 93 42 88C35 84.5 28 83 17 84C23 77 24.5 70 25 61C25.5 49 27 41 34 34Z" fill="${PELO}"/>
      <path d="M34 34C27 41 25.5 49 25 61C24.5 70 23 77 17 84C24 83.3 30 83.7 35 85.2C31 70 32 50 44 27.5C40 29.3 37 31.2 34 34Z" fill="${SOMBRA}"/>
      <path d="M17 84C22 78.5 24 73 24.7 67C33 62 45 63 53 69C60 74 66 74 72 69C82 61.5 99 63 116.8 66C117.6 70 115.5 72.5 111 74C101 78 93 84 83 88.5C69 94 52 93 42 88C35 84.5 28 83 17 84Z" fill="${CREME}" stroke="${CREME}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M105 58.5C109 55.5 117 58.5 118.5 63.5C119.5 68 113.5 70.5 109.5 67.5C106 65 103 61 105 58.5Z" fill="${ESCURO}"/>
      <g class="s-eyes" fill="${ESCURO}">${OLHOS[m]}</g>
      <g class="s-brow" fill="none" stroke="#8A3D14" stroke-width="4.2" stroke-linecap="round">${TESTA[m]}</g>
      <g fill="none" stroke="${ESCURO}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${BOCA[m]}</g>
    </g><g class="s-paw">${PATA[m]}</g></svg>`);
}
// Nome antigo. Ramos abertos ainda usam.
export const galope = sagaz;
