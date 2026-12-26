// Placa em losango. Encosta na vizinha pela borda: 95% da casa. Peças e cenas em core/cenario.js.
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
