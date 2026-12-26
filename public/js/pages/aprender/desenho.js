// Placa em losango, pedestal e peças de enfeite. Tudo visto do mesmo ângulo do chão.
import { svg } from '../../core/ui.js';
import { desenhoTema } from './icones.js';

const n = (x) => +x.toFixed(1);
// Losango de cantos redondos. a, b: meia largura e meia altura. t: quanto arredonda.
function losango(a, b, t) {
  const P = [[0, b], [a, 0], [2 * a, b], [a, 2 * b]];
  const mix = ([x1, y1], [x2, y2], k) => `${n(x1 + (x2 - x1) * k)} ${n(y1 + (y2 - y1) * k)}`;
  return `${P.map((v, i) => `${i ? 'L' : 'M'}${mix(v, P[(i + 3) % 4], t)}Q${v.join(' ')} ${mix(v, P[(i + 1) % 4], t)}`).join('')}Z`;
}
const [A, B, D] = [76, 45, 13];
const TOPO = losango(A, B, 0.2);
const LADO = `M${n(A * 0.1)} ${B}V${B + D}Q${n(A * 0.1)} ${B + D + 3} ${n(A * 0.2)} ${n(B * 1.2 + D)}L${n(A * 0.8)} ${n(B * 1.8 + D)}Q${A} ${2 * B + D} ${n(A * 1.2)} ${n(B * 1.8 + D)}L${n(A * 1.8)} ${n(B * 1.2 + D)}Q${n(A * 1.9)} ${B + D + 3} ${n(A * 1.9)} ${B + D}V${B}Z`;
const LUZ = losango(A * 0.86, B * 0.86, 0.2);

export const placa = (id) => svg(`<svg class="placa" viewBox="-8 -5 ${2 * A + 16} ${2 * B + D + 10}" aria-hidden="true">
  <path class="pl-aura" d="${TOPO}"/><path class="pl-lado" d="${LADO}"/>
  <g class="pl-topo"><path class="pl-cara" d="${TOPO}"/><path class="pl-fio" d="${LUZ}" transform="translate(${n(A * 0.14)} ${n(B * 0.14)})"/>
  <g class="pl-tema" fill="currentColor" color="inherit" transform="translate(${A - 22} ${B - 22}) scale(.917)">${desenhoTema(id)}</g></g></svg>`);

// ---- peças com volume ---- torneadas: raio em cada altura. Luz da esquerda, uma sombra chapada.
const PERFIL = {
  p: [[0, 26], [15, 28], [22, 34], [22, 45], [15, 53], [10, 56], [21, 59], [21, 66], [12, 69], [13, 82], [19, 97], [28, 106]],
  b: [[0, 4], [6, 6], [6, 13], [4, 16], [17, 30], [21, 42], [16, 53], [10, 57], [23, 60], [23, 67], [13, 70], [14, 85], [20, 98], [28, 106]],
  r: [[27, 24], [27, 44], [19, 51], [18, 60], [18, 78], [22, 96], [29, 106]],
  q: [[0, 1], [7, 3], [7, 11], [4, 14], [18, 22], [28, 18], [20, 42], [14, 49], [24, 53], [24, 60], [14, 63], [15, 82], [21, 98], [29, 106]],
  k: [[14, 24], [29, 20], [22, 45], [15, 50], [25, 54], [25, 61], [15, 64], [16, 82], [22, 98], [29, 106]],
};
const CAVALO = 'M22 108C24 88 38 80 45 68C38 72 31 72 25 76C18 80 10 76 9 68C8 61 12 56 17 51C23 45 25 38 32 32L35 18Q41 20 46 27C64 30 76 46 80 66C81 84 78 94 80 108Z';
const lado = (pts, s) => pts.map(([r, y], i) => {
  const [r0, y0] = pts[i - 1] || [r, y];
  return i ? `Q${n(50 + s * r0)} ${n((y0 + y) / 2)} ${n(50 + s * r)} ${y}` : `M${50 + s * r} ${y}`;
}).join('');
const volta = (pts) => {
  const dir = pts.map(([r, y]) => [50 + r, y]).reverse();
  return dir.map(([x, y]) => `L${n(x)} ${y}`).join('');
};
export function enfeite(t) {
  const pe = '<path d="M14 107V117C14 127 31 134 50 134S86 127 86 117V107Z"/><ellipse cx="50" cy="107" rx="36" ry="14"/>';
  const corpo = t === 'n' ? CAVALO : `${lado(PERFIL[t], -1)}${volta(PERFIL[t])}Z`;
  const topo = t === 'r' ? '<path d="M21 13Q26 17 32 18V25H40V20H60V25H68V18Q74 17 79 13V32Q50 42 21 32Z"/>' : t === 'k' ? '<path d="M46 2h8v7h7v7h-7v10h-8V16h-7V9h7Z"/>' : '';
  const id = `ef-${t}`;
  return svg(`<svg class="enfeite" viewBox="0 -2 100 142" aria-hidden="true"><clipPath id="${id}"><path d="${corpo}"/>${topo}${pe}</clipPath>
    <path class="ef-chao" d="M50 100L112 128L70 146L4 120Z"/>
    <g class="ef-corpo">${pe}<path d="${corpo}"/>${topo}</g>
    <g clip-path="url(#${id})"><path class="ef-sombra" d="${t === 'n' ? 'M46 27C62 40 66 62 58 82C52 94 50 100 50 134H90V20Z' : 'M57 0C60 40 56 60 58 80C59 96 64 110 60 134H90V0Z'}"/><path class="ef-sombra" d="M14 110C18 125 82 125 86 110V136H14Z"/>
    ${t === 'n' ? '<circle class="ef-olho" cx="36" cy="47" r="3.2"/><path class="ef-fio" d="M50 34C60 40 66 52 66 66M14 68Q20 70 24 65"/>' : t === 'b' ? '<path class="ef-fio" d="M57 26L49 42"/>' : ''}</g></svg>`);
}

// Pedestal redondo com a peça da seção em cima.
export const pedestal = (t) => {
  const el = enfeite(t);
  return svg(`<svg class="pedestal" viewBox="0 0 160 190" aria-hidden="true"><path class="pd-lado" d="M8 128V146C8 170 40 186 80 186S152 170 152 146V128Z"/><ellipse class="pd-topo" cx="80" cy="128" rx="72" ry="42"/><ellipse class="pd-fio" cx="80" cy="128" rx="60" ry="34"/>
    <svg x="30" y="2" width="100" height="142" viewBox="0 -2 100 142">${el.innerHTML.replaceAll('ef-' + t + '"', `pd-${t}"`).replaceAll(`url(#ef-${t})`, `url(#pd-${t})`)}</svg></svg>`);
};
