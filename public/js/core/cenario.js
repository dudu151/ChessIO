// Peças com volume e cenas do site. Tom chapado, luz da esquerda, nada de degradê.
// enfeite(peça), pedestal(peça), cena(nome). Cena pesada: chame com whenNear.
import { svg } from './ui.js';

// ---- peças ---- eixo em x=0, chão perto de y=120. dir: metade direita do contorno, de cima para baixo.
const PE = 'C10 88 21 92 25 103';
const DIR = {
  p: `M0 24C11 24 20 33 20 44C20 53 15 60 8 63L9 70${PE}L25 106H0Z`,
  b: `M0 15C14 26 23 39 21 50C20 57 14 61 9 62L10 70${PE}L25 106H0Z`,
  r: 'M0 30H25V46C25 51 17 53 16 57L16 70C17 88 25 94 28 103L28 106H0Z',
  q: 'M0 26H25C23 38 13 46 11 58L11 70C12 88 23 92 27 103L27 106H0Z',
  k: 'M0 22C10 14 28 18 26 32C24 44 13 48 12 58L12 70C13 88 24 92 28 103L28 106H0Z',
};
const CAVALO = 'M-25 104C-26 84 -8 78 -3 62C-9 67 -17 67 -23 70C-31 74 -39 69 -39 61C-39 53 -34 49 -29 43C-24 37 -23 30 -16 24C-13 21 -11 20 -10 19L-9 9C-9 6 -6 5 -4 7L3 15C20 17 31 34 31 54C31 72 25 82 27 104Z';
const TOPO = {
  p: '', n: '',
  b: '<ellipse cx="0" cy="13" rx="5.5" ry="5.5"/>',
  r: '<path d="M-26 16C-16 8 16 8 26 16V37C16 46 -16 46 -26 37Z"/>',
  q: '<path d="M-24 28L-29 8L-15 19L-10 2L0 17L10 2L15 19L29 8L24 28C12 35 -12 35 -24 28Z" stroke-width="2" stroke-linejoin="round"/><circle cx="-29" cy="8" r="4"/><circle cx="-10" cy="2" r="4"/><circle cx="10" cy="2" r="4"/><circle cx="29" cy="8" r="4"/>',
  k: '<path d="M-5 -9H5V-1H13V8H5V20H-5V8H-13V-1H-5Z" stroke-width="2" stroke-linejoin="round"/>',
};
const GOLA = { p: [17, 66], b: [17, 65], r: [21, 60], q: [18, 62], k: [19, 62], n: null };
const LUZ = {
  p: '<ellipse cx="-9" cy="36" rx="3.6" ry="6" transform="rotate(28 -9 36)"/>',
  b: '<path d="M-13 47C-13 40 -10 34 -6 29" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  r: '<path d="M-21 25V35" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  q: '<path d="M-17 33C-15 39 -12 43 -10 47" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>',
  k: '<path d="M-19 27C-19 34 -14 39 -11 43" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  n: '<path d="M-20 38C-17 33 -13 28 -8 25" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>',
};
const CORES = { branca: ['#F7F3E8', '#DBD6C5', '#B7B19D', '#6B6757'], verde: ['#8CC063', '#6BA046', '#4C7A30', '#2E4D1B'], preta: ['#5C625A', '#454A44', '#30342F', '#191B18'], laranja: ['#F5A255', '#E2823A', '#B75E1E', '#6B320A'] };

// Marcação da peça, para usar sozinha ou dentro de uma cena. x, y: meio do pé.
export function pecaG(t, x = 50, y = 106, s = 1, cor = 'branca', extra = '') {
  const [luz, meio, fundo, risco] = CORES[cor];
  const half = DIR[t];
  const corpo = t === 'n' ? `<path d="${CAVALO}"/>` : `<path d="${half}"/><path d="${half}" transform="scale(-1 1)"/><path d="M-3 40H3V106H-3Z"/>`;
  const forma = corpo + TOPO[t].replaceAll('stroke-width', 'stroke="currentColor" stroke-width');
  const id = `cn-${t}`;
  const camada = (dx, c) => `<g transform="translate(${dx})" fill="${c}" color="${c}">${forma}</g>`;
  const g = GOLA[t];
  return `<g transform="translate(${x} ${y}) scale(${s}) translate(0 -106)"><clipPath id="${id}">${forma}</clipPath>
    <path d="M-33 107V116C-33 125 -18 131 0 131S33 125 33 116V107Z" fill="${meio}"/><path d="M8 107H33V116C33 125 18 131 0 131C8 126 9 116 8 107Z" fill="${fundo}"/><ellipse cy="107" rx="33" ry="12" fill="${luz}"/>
    <ellipse cx="3" cy="106" rx="27" ry="8.5" fill="${meio}"/>
    ${camada(0, fundo)}<g clip-path="url(#${id})">${camada(-6, meio)}${camada(-14, luz)}<path d="M-30 99C-10 109 10 109 30 99V120H-30Z" fill="${meio}"/></g>
    ${g ? `<ellipse cy="${g[1] + 3}" rx="${g[0]}" ry="6" fill="${fundo}"/><ellipse cy="${g[1]}" rx="${g[0]}" ry="5.5" fill="${meio}"/><ellipse cx="-2" cy="${g[1] - 0.8}" rx="${g[0] - 3}" ry="4" fill="${luz}"/>` : ''}
    ${t === 'r' ? `<path d="M-26 17V30C-16 38 16 38 26 30V17C16 8 -16 8 -26 17Z" fill="${fundo}"/><path d="M-26 16C-23 19 -20 21 -16 22V31C-13 32 -10 32.5 -7 32.8V23.8C-2 24.3 2 24.3 7 23.8V32.8C10 32.5 13 32 16 31V22C20 21 23 19 26 16V37C16 46 -16 46 -26 37Z" fill="${luz}"/><path d="M4 24.1L7 23.8V32.8C10 32.5 13 32 16 31V22C20 21 23 19 26 16V37C21 41.5 13 43.8 4 43.9Z" fill="${meio}"/><path d="M18 21.3C21 20 24 18.3 26 16V37C23.7 39.2 21 40.8 18 41.9Z" fill="${fundo}"/>` : ''}
    ${t === 'n' ? `<path d="M3 15C20 17 31 34 31 54C31 72 25 82 27 104H14C16 84 21 72 19 54C17 36 10 24 -4 21Z" fill="${fundo}"/><path d="M11 25L22 25M18 38L29 38M19.5 52L31 54M18 67L29 70M15 82L26 85" stroke="${risco}" stroke-width="2.6" stroke-linecap="round" opacity=".45"/><ellipse cx="-13" cy="38" rx="3.2" ry="3.8" fill="${risco}"/><path d="M-33 60Q-30 57 -28 59M-36 66Q-28 69 -21 63" fill="none" stroke="${risco}" stroke-width="2.6" stroke-linecap="round"/>` : ''}
    ${t === 'b' ? `<path d="M9 27L1 43" stroke="${risco}" stroke-width="3.8" stroke-linecap="round"/>` : ''}
    <g fill="#fff">${cor === 'branca' ? LUZ[t] : ''}</g><path d="M-26 113C-21 119 -14 122 -7 123" fill="none" stroke="#fff" stroke-opacity="${cor === 'branca' ? 1 : 0.35}" stroke-width="3" stroke-linecap="round"/>${extra}</g>`;
}
const ALTO = { p: 20, n: 2, b: 5, r: 10, q: -4, k: -12 };
const sombra = (x, y, a) => `<path class="ef-chao" d="M${x - a} ${y}L${x} ${y - a * 0.55}L${x + a * 1.5} ${y + a * 0.15}L${x + a * 0.5} ${y + a * 0.62}Z"/>`;
export const enfeite = (t) => svg(`<svg class="enfeite" viewBox="0 ${ALTO[t] - 4} 100 ${140 - ALTO[t]}" aria-hidden="true">${sombra(50, 116, 34)}${pecaG(t)}</svg>`);

// Pedestal redondo com a peça da seção em cima.
export const pedestal = (t) => svg(`<svg class="pedestal" viewBox="0 0 160 190" aria-hidden="true"><path class="pd-lado" d="M8 132V148C8 171 40 187 80 187S152 171 152 148V132Z"/><ellipse class="pd-topo" cx="80" cy="132" rx="72" ry="41"/><ellipse class="pd-fio" cx="80" cy="132" rx="60" ry="33"/><ellipse class="pd-lado" cx="92" cy="138" rx="42" ry="17" opacity=".5"/>${pecaG(t, 80, 118, 1)}</svg>`);

// ---- cenas ---- cada seção é um lugar. [largura, altura, desenho]
const letra = (x, y, t, s, c, r = 0) => `<text x="${x}" y="${y}" transform="rotate(${r} ${x} ${y})" font-family="Rubik, sans-serif" font-weight="700" font-size="${s}" fill="${c}" text-anchor="middle">${t}</text>`;
const LISTRA = (cores) => Array.from({ length: 7 }, (_, i) => {
  const [a, b] = [62 + i * 28, 90 + i * 28];
  const [c, d] = [38 + i * 32, 70 + i * 32];
  return `<path d="M${a} 34H${b}L${d} 84V94Q${(c + d) / 2} 110 ${c} 94V84Z" fill="${cores[i % 2]}"/><path d="M${c} 84H${d}V94Q${(c + d) / 2} 110 ${c} 94Z" fill="${cores[2 + (i % 2)]}"/>`;
}).join('');

const CENAS = {
  // Peão: a feira.
  barraca: [300, 270, `<path class="ef-chao" d="M20 226L130 262L300 214L262 190Z"/>
    <path d="M54 88h8v130h-8ZM238 88h8v130h-8Z" fill="#8A5A34"/><path d="M70 90h160v92H70Z" fill="#3E4A3F"/>
    ${pecaG('n', 178, 172, 1.02, 'branca', '<path d="M-14 24C-14 8 0 0 14 8C24 14 27 24 26 32C14 24 0 22 -14 24Z" fill="#2F7A59"/><path d="M-14 24C-24 22 -32 25 -34 30C-24 31 -10 30 2 25Z" fill="#205640"/>')}
    <path d="M34 160H252L272 150H60Z" fill="#E0AC6C"/><path d="M34 160H252V228H34Z" fill="#C4854A"/><path d="M252 160L272 150V214L252 228Z" fill="#8F5A2C"/><path d="M34 183H252M34 206H252" stroke="#A66C38" stroke-width="4"/>
    <path d="M52 134h78l-6 28H58Z" fill="#A66C38"/><path d="M52 134h78l-1.5 8H53.5Z" fill="#D79C5C"/>${[66, 90, 114].map((x, i) => pecaG('p', x, 140, 0.4, ['branca', 'verde', 'laranja'][i])).join('')}<path d="M50 138h82l-6 26H56Z" fill="#B97B42"/><path d="M53 150h76" stroke="#8F5A2C" stroke-width="3"/>
    ${LISTRA(['#D8523D', '#FBF1DC', '#A93825', '#DCCFB2'])}
    <g transform="rotate(-4 90 196)"><rect x="52" y="172" width="86" height="42" rx="3" fill="#FBF1DC"/>${letra(95, 190, 'PEÃO', 14, '#3A2413')}${letra(95, 207, '3 por 1', 15, '#A93825')}</g>`],
  caramelo: [200, 130, `<path class="ef-chao" d="M10 104L110 124L200 98L150 76Z"/>
    <path d="M36 82C28 48 62 24 106 28C150 32 176 60 170 90C166 110 140 114 104 114C64 114 42 108 36 82Z" fill="#D5914B"/><path d="M106 28C150 32 176 60 170 90C166 110 140 114 104 114C140 104 150 66 106 28Z" fill="#AE6C2E"/>
    <path d="M168 78C186 82 186 104 166 112C140 122 108 118 92 112C94 104 102 100 112 102C132 106 152 100 168 78Z" fill="#D5914B"/><path d="M92 112C94 104 102 100 112 102C117 103 121 103.5 125 103.4C121 108 119 113 119 117C108 116.5 99 114.5 92 112Z" fill="#F6E3C2"/>
    <path d="M20 80C20 60 38 50 56 54C74 58 82 74 76 92C70 108 40 112 24 106C10 106 2 98 5 90C8 84 14 84 20 80Z" fill="#E3A35B"/><path d="M5 90C8 84 14 84 20 80C26 88 24 100 24 106C10 106 2 98 5 90Z" fill="#F6E3C2"/><ellipse cx="8" cy="89" rx="6" ry="4.6" fill="#2F1D12"/>
    <path d="M52 52C66 46 84 56 84 74C84 86 76 92 70 86C64 80 60 64 52 52Z" fill="#8A4E22"/><path d="M28 78Q35 84 42 77" fill="none" stroke="#2F1D12" stroke-width="3.6" stroke-linecap="round"/><path d="M14 99Q22 102 28 97" fill="none" stroke="#2F1D12" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M62 104C70 100 78 94 81 86L88 90C84 100 76 108 67 111Z" fill="#2F7A59"/><circle cx="68" cy="110" r="5" fill="#F2B624"/>
    <path d="M44 112C50 104 70 104 76 112C70 120 50 120 44 112Z" fill="#E3A35B"/>${letra(62, 30, 'z', 22, '#8C948A', -8)}${letra(84, 16, 'z', 15, '#8C948A', 8)}`],
  caixote: [170, 150, `<path class="ef-chao" d="M12 118L96 144L170 112L130 94Z"/><path d="M20 62L52 44H150L122 62Z" fill="#5E3A1C"/>
    ${pecaG('p', 52, 78, 0.62, 'verde')}${pecaG('p', 120, 70, 0.62, 'laranja')}${pecaG('p', 86, 74, 0.72)}
    <path d="M20 62H122V128H20Z" fill="#7B4C27"/><path d="M122 62L150 44V108L122 128Z" fill="#6B3F1E"/><path d="M16 60H126V80H16ZM16 85H126V105H16ZM16 110H126V130H16Z" fill="#D79C5C"/><path d="M126 60L154 42V60L126 80ZM126 85L154 65V83L126 105ZM126 110L154 88V106L126 130Z" fill="#A66C38"/>
    <g fill="#8F5A2C"><circle cx="23" cy="70" r="2"/><circle cx="119" cy="70" r="2"/><circle cx="23" cy="95" r="2"/><circle cx="119" cy="95" r="2"/></g>
    <g transform="rotate(5 70 98)"><path d="M36 82H100L108 96L100 110H36Z" fill="#FBF1DC"/><circle cx="101" cy="96" r="2.6" fill="#8F5A2C"/>${letra(69, 101, 'de graça?', 12, '#A93825')}</g>`],
  // Cavalo: a praia.
  praia: [300, 270, `<path d="M20 206L130 160L286 204L172 254Z" fill="#F0C452"/><path d="M20 206L172 254V260L20 212ZM172 254L286 204V210L172 260Z" fill="#C49526"/><path d="M50 215L160 169M88 227L198 180M126 239L236 191" stroke="#FBF1DC" stroke-width="7"/>
    <path class="ef-chao" d="M96 214L176 196L232 214L150 238Z"/>
    <path d="M214 214L176 58" stroke="#E9E0CB" stroke-width="8" stroke-linecap="round"/><path d="M216 214L200 146" stroke="#BDB293" stroke-width="3" stroke-linecap="round"/>
    <g transform="rotate(-14 172 62)"><path d="M56 88C60 24 118 4 172 4S284 24 288 88C270 76 250 76 230 88C212 76 192 76 172 88C152 76 132 76 114 88C94 76 74 76 56 88Z" fill="#E4674A"/><path d="M114 88C116 40 144 10 172 4C200 10 228 40 230 88C212 76 192 76 172 88C152 76 132 76 114 88Z" fill="#FBF1DC"/><path d="M172 4C228 8 284 24 288 88C270 76 250 76 230 88C228 40 200 10 172 4Z" fill="#B94A31"/><path d="M172 4C200 10 228 40 230 88C212 76 192 76 172 88C184 60 186 30 172 4Z" fill="#DCCFB2"/><circle cx="172" cy="3" r="5" fill="#C49526"/></g>
    ${pecaG('n', 128, 208, 1.12, 'branca', '<path d="M-26 32L-1 34C1 42 -5 47 -11 46C-17 45 -18 40 -17 38L-20 37C-21 41 -25 43 -28 41C-31 39 -29 35 -26 32Z" fill="#26332D"/><path d="M-2 35L14 33" stroke="#26332D" stroke-width="3" stroke-linecap="round"/><path d="M-10 37l5 0" stroke="#7F9C90" stroke-width="2.4" stroke-linecap="round"/>')}
    <path d="M76 198C76 176 180 176 180 198C180 224 76 224 76 198ZM100 194C100 204 156 204 156 194C156 187 100 187 100 194Z" fill="#E4674A" fill-rule="evenodd"/><path d="M78 190C76 202 82 210 96 214L106 201C101 199 99 197 100 193ZM150 214C166 212 178 206 180 196L156 193C156 197 152 199 148 201ZM116 182L118 189C128 188 134 188 140 189L142 182C132 181 124 181 116 182Z" fill="#FBF1DC"/>`],
  castelo: [220, 190, `<path d="M6 150C40 128 176 124 212 148C222 160 176 184 108 184S-4 164 6 150Z" fill="#E7C988"/><path d="M212 148C222 160 176 184 108 184C150 176 176 164 176 136C192 138 206 142 212 148Z" fill="#C9A562"/>
    ${[[46, 74, 34, 78], [140, 74, 34, 78], [86, 40, 48, 116]].map(([x, y, w, hh]) => `<path d="M${x} ${y}h${w}l4 ${hh}h-${w + 8}Z" fill="#EFD59A"/><path d="M${x + w * 0.62} ${y}H${x + w}l4 ${hh}h-${w * 0.42}Z" fill="#CFAB68"/><path d="M${x - 5} ${y - 18}h${w * 0.26}v8h${w * 0.18}v-8h${w * 0.26}v8h${w * 0.18}v-8h${w * 0.12 + 10}v22h-${w + 10}Z" fill="#F7E3B2"/><path d="M${x + w * 0.66} ${y - 10}V${y - 18}H${x + w + 5}v22H${x + w * 0.66}Z" fill="#DDBB7A"/>`).join('')}
    <path d="M100 156V128a10 10 0 0 1 20 0V156Z" fill="#8F6D34"/><path d="M56 100v12M156 100v12M110 70v14" stroke="#8F6D34" stroke-width="6" stroke-linecap="round"/>
    <path d="M110 24V-2" stroke="#8A5A34" stroke-width="4" stroke-linecap="round"/><path d="M112 -2L142 6L112 16Z" fill="#E4674A"/>
    <g transform="translate(184 116) rotate(8)"><path d="M-20 0H24L18 44H-14Z" fill="#3E9AA6"/><path d="M8 0H24L18 44H6Z" fill="#23707B"/><ellipse cx="2" cy="0" rx="22" ry="7" fill="#7CC9CF"/><ellipse cx="2" cy="1" rx="17" ry="4.5" fill="#C9A562"/></g>`],
  siri: [190, 130, `<path class="ef-chao" d="M20 100L100 122L186 98L140 80Z"/>
    <g fill="none" stroke="#A93825" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M56 84L34 92L28 108M64 94L48 104L46 116M130 84L152 90L160 106M122 94L138 104L142 116"/><path d="M52 66C36 62 30 50 32 40M136 64C152 58 156 46 152 34" stroke="#D8523D" stroke-width="9"/></g>
    ${pecaG('p', 28, 26, 0.42, 'branca')}<path d="M32 46C16 46 8 34 14 20C18 28 22 30 28 30C30 24 36 18 44 18C50 30 46 44 32 46Z" fill="#E4674A"/><path d="M152 38C138 34 134 20 142 8C146 16 150 19 156 19C160 13 166 9 172 10C176 24 168 38 152 38Z" fill="#E4674A"/>
    <path d="M44 78C44 56 66 48 94 48S144 56 144 78C144 98 120 106 94 106S44 98 44 78Z" fill="#E4674A"/><path d="M112 50C132 54 144 62 144 78C144 98 120 106 94 106C120 96 128 72 112 50Z" fill="#B94A31"/>
    <path d="M78 52V38M106 52V36" stroke="#D8523D" stroke-width="6"/><circle cx="78" cy="34" r="9" fill="#fff"/><circle cx="107" cy="32" r="8" fill="#fff"/><circle cx="75" cy="32" r="4" fill="#2A1712"/><circle cx="103" cy="30" r="4" fill="#2A1712"/>
    <path d="M76 82Q92 92 110 80" fill="none" stroke="#5E1D10" stroke-width="4" stroke-linecap="round"/><path d="M60 66Q66 60 74 60" stroke="#F6A088" stroke-width="5" fill="none" stroke-linecap="round"/>`],
  // Bispo: festa junina.
  junina: [300, 250, `<path class="ef-chao" d="M40 210L150 240L280 204L230 182Z"/><path d="M26 226V26M274 206V20" stroke="#8A5A34" stroke-width="8" stroke-linecap="round"/><path d="M26 32Q150 96 274 26" fill="none" stroke="#D8CFBB" stroke-width="3"/>
    ${[[48, 43, '#D8523D'], [84, 56, '#F2B624'], [120, 62, '#4E9BA8'], [156, 62, '#D8523D'], [192, 56, '#7DB46C'], [228, 45, '#F2B624']].map(([x, y, c]) => `<path d="M${x} ${y}h24v34l-12-10-12 10Z" fill="${c}"/><path d="M${x + 15} ${y}h9v34l-9-7.5Z" fill="#000" opacity=".16"/>`).join('')}
    ${pecaG('b', 92, 196, 1.05, 'branca', '<ellipse cx="0" cy="25" rx="30" ry="8" fill="#C99A46"/><ellipse cx="-2" cy="23" rx="28" ry="6.5" fill="#EBC777"/><path d="M-15 23C-15 6 -9 2 0 2S15 6 15 23C8 28 -8 28 -15 23Z" fill="#EBC777"/><path d="M4 2C11 4 15 8 15 23C12 25 8 26 4 26.5Z" fill="#C99A46"/><path d="M-15 18C-8 23 8 23 15 18V23C8 28 -8 28 -15 23Z" fill="#D8523D"/>')}
    <path d="M150 214L226 190L232 200L156 226ZM232 216L158 190L152 200L226 228Z" fill="#8A5A34"/><path d="M190 202L226 190L232 200L196 212ZM196 204L232 216L226 228L190 214Z" fill="#5E3A1C"/><circle cx="154" cy="220" r="6" fill="#D79C5C"/><circle cx="229" cy="222" r="6" fill="#D79C5C"/>
    <path d="M192 96C198 120 230 134 228 170C226 196 210 206 190 206S154 196 154 170C154 152 162 144 168 132C172 142 176 146 182 148C178 130 184 112 192 96Z" fill="#E4672A"/><path d="M194 128C198 146 214 154 212 176C210 194 202 202 190 202S170 194 170 178C170 166 176 160 180 154C184 160 186 162 190 162C188 150 190 138 194 128Z" fill="#F5A23C"/><path d="M192 164C194 174 202 178 200 188C198 196 194 200 189 200S178 196 178 188C178 180 186 176 192 164Z" fill="#FFE08A"/>`],
  // Torre: a obra.
  obra: [280, 260, `<path class="ef-chao" d="M30 214L140 248L276 206L220 182Z"/>
    <path d="M70 96H180V222C150 234 100 234 70 222Z" fill="#C4623D"/><path d="M140 92H180V222C168 227 154 230 140 231Z" fill="#8E3F22"/>
    <g stroke="#E9C7A8" stroke-width="3.4" fill="none"><path d="M70 118Q125 130 180 118M70 142Q125 154 180 142M70 166Q125 178 180 166M70 190Q125 202 180 190M70 212Q125 224 180 212"/><path d="M96 124v23M132 127v22M164 122v22M82 146v22M114 151v23M150 149v23M98 172v23M134 174v23M166 169v22M84 194v22M116 199v22M152 196v23"/></g>
    <path d="M70 96L78 74H104V90H126V66H150V86H180V96C150 108 100 108 70 96Z" fill="#D9774F"/><path d="M150 86H180V96C170 100 160 102.5 150 104Z" fill="#8E3F22"/><path d="M84 82h16M130 74h16" stroke="#E9C7A8" stroke-width="3"/>
    <path d="M196 232L214 58M232 226L236 54" stroke="#D79C5C" stroke-width="7" stroke-linecap="round"/><path d="M200 206L232 202M203 180L233 176M206 152L233.5 149M208 126L234 123M211 98L235 96M213 74L236 72" stroke="#A66C38" stroke-width="6" stroke-linecap="round"/>
    ${pecaG('p', 112, 92, 0.6, 'branca', '<path d="M-22 40C-22 22 -12 16 0 16S22 22 22 40Z" fill="#F2B624"/><path d="M6 16.5C16 19 22 26 22 40H8Z" fill="#C48A10"/><path d="M-28 40H28V45H-28Z" fill="#F2B624"/>')}
    <path d="M22 236L42 176H54L76 230C64 244 34 246 22 236Z" fill="#EB7A2A"/><path d="M50 176H54L76 230C70 237 62 240 54 241Z" fill="#B75E1E"/><path d="M34.5 198C42 202 54 202 62 196L66 208C56 214 40 214 31 210Z" fill="#FBF1DC"/><path d="M14 232L50 218L88 232L52 248Z" fill="#B75E1E" opacity=".0"/>`],
  // Dama: o peão no espelho.
  espelho: [240, 250, `<path class="ef-chao" d="M24 206L120 236L236 200L186 178Z"/><path d="M120 206L92 232M176 206L204 226" stroke="#7A5414" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="148" cy="112" rx="72" ry="104" fill="#C99A2C"/><path d="M148 8C188 8 220 54 220 112S188 216 148 216C180 206 200 164 200 112S180 18 148 8Z" fill="#946C14"/><ellipse cx="146" cy="112" rx="58" ry="90" fill="#8FBFCB"/><path d="M104 140L176 42M116 168L196 62" stroke="#B9DCE3" stroke-width="12" opacity=".7"/>
    ${pecaG('q', 150, 176, 1.12)}<path d="M128 6L132 -12L140 -2L148 -16L156 -2L164 -12L168 6Z" fill="#E9BE4A"/>
    ${pecaG('p', 58, 206, 0.9)}`],
  // Rei: de pijama.
  poltrona: [260, 250, `<path class="ef-chao" d="M20 206L120 240L250 200L200 180Z"/><path d="M62 212v20M190 212v18" stroke="#5E3A1C" stroke-width="12" stroke-linecap="round"/>
    <path d="M54 60C54 20 90 10 126 10S198 20 198 60V184H54Z" fill="#A23F4E"/><path d="M150 11C182 15 198 28 198 60V184H156C172 110 168 50 150 11Z" fill="#722735"/><g fill="#722735"><circle cx="92" cy="48" r="4"/><circle cx="126" cy="40" r="4"/><circle cx="108" cy="72" r="4"/></g>
    ${pecaG('k', 126, 168, 1.05, 'branca', '<path d="M-24 24C-22 2 6 -10 34 6C46 14 46 30 42 40C36 26 28 20 22 24C8 14 -10 16 -24 24Z" fill="#3E6FA8"/><circle cx="42" cy="43" r="7" fill="#FBF7EA"/><path d="M-26 22C-12 14 10 14 25 23V31C10 23 -12 23 -26 30Z" fill="#FBF7EA"/><path d="M-14 40Q-10 43 -6 40M4 40Q8 43 12 40" fill="none" stroke="#6B6757" stroke-width="2.6" stroke-linecap="round"/>')}
    <path d="M56 178H198V216C160 226 94 226 56 216Z" fill="#BC5060"/><path d="M150 178H198V216C184 220 168 222 150 223Z" fill="#8A3040"/><path d="M34 132C34 114 64 112 66 132V218C54 222 42 220 34 216Z" fill="#BC5060"/><path d="M188 132C190 112 220 114 220 132V214C210 220 198 222 188 218Z" fill="#8A3040"/><ellipse cx="50" cy="130" rx="15" ry="12" fill="#D06B78"/><ellipse cx="204" cy="130" rx="15" ry="12" fill="#A23F4E"/>
    <path d="M92 238C92 226 118 224 122 236C118 246 96 246 92 238ZM130 240C132 230 156 226 162 236C160 248 134 250 130 240Z" fill="#3E6FA8"/><circle cx="100" cy="232" r="5" fill="#FBF7EA"/><circle cx="139" cy="234" r="5" fill="#FBF7EA"/>`],
  // Cabeçalho das páginas.
  tv: [200, 180, `<path d="M92 44L60 8M100 44L136 4" stroke="#6B6757" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="8" r="6" fill="#D8523D"/><circle cx="136" cy="5" r="6" fill="#D8523D"/><path d="M52 158l-10 18M146 158l12 16" stroke="#5E3A1C" stroke-width="10" stroke-linecap="round"/>
    <path d="M16 50Q16 40 26 40H166Q176 40 176 50V152Q176 162 166 162H26Q16 162 16 152Z" fill="#C4854A"/><path d="M166 40H176L192 50V148L172 162Q176 160 176 152V50Q176 42 166 40Z" fill="#8F5A2C"/><path d="M28 62Q28 52 38 52H122Q132 52 132 62V140Q132 150 122 150H38Q28 150 28 140Z" fill="#35211A"/><path d="M36 66Q36 60 42 60H118Q124 60 124 66V136Q124 142 118 142H42Q36 142 36 136Z" fill="#6FB5BE"/><path d="M36 118H124V136Q124 142 118 142H42Q36 142 36 136Z" fill="#3E8089"/>
    ${pecaG('p', 80, 130, 0.7)}<path d="M46 98L74 66M52 108L88 66" stroke="#fff" stroke-width="5" opacity=".28"/><circle cx="154" cy="74" r="11" fill="#FBF1DC"/><path d="M154 74l5-7" stroke="#35211A" stroke-width="4" stroke-linecap="round"/><circle cx="154" cy="102" r="8" fill="#FBF1DC"/><path d="M143 122h22M143 131h22M143 140h22" stroke="#8F5A2C" stroke-width="4" stroke-linecap="round"/>`],
  escola: [230, 170, `<path d="M8 124L116 74L222 118L112 166Z" fill="#86BFA6"/><path d="M61 99L116 74L169 96L115 120ZM60 145L115 120L167 142L112 166Z" fill="#F2F6EC"/><path d="M8 124L112 166V176L8 133ZM112 166L222 118V127L112 176Z" fill="#4C7F6A"/>
    ${pecaG('r', 164, 110, 0.92)}${pecaG('p', 74, 128, 0.94, 'branca', '<path d="M-22 40C-24 22 -12 16 2 16S22 24 21 34Z" fill="#D8523D"/><path d="M6 16.5C16 18 22 25 21 34L12 35.5C13 28 11 21 6 16.5Z" fill="#A23222"/><path d="M-22 40C-32 38 -40 41 -42 46C-32 49 -18 47 -4 38Z" fill="#A23222"/><path d="M12 68C24 66 34 70 36 80L38 100C36 106 22 108 14 104Z" fill="#3E9AA6"/><path d="M28 70C32 72 35 75 36 80L38 100C37 104 32 106 26 106.5Z" fill="#23707B"/><path d="M16 88H30V99H17Z" fill="#7CC9CF"/>')}`],
  tombado: [204, 158, `<path d="M10 104L104 58L194 100L100 146Z" fill="#86BFA6"/><path d="M57 81L104 58L149 79L102 102ZM55 125L102 102L147 123L100 146Z" fill="#F2F6EC"/><path d="M10 104L100 146V156L10 113ZM100 146L194 100V109L100 156Z" fill="#4C7F6A"/>
    <g transform="translate(84 106) rotate(72)">${pecaG('k', 0, 0, 0.8, 'preta')}</g>${pecaG('q', 60, 80, 0.86)}`],
  quebra: [220, 190, `<path class="ef-chao" d="M30 140L120 176L216 136L160 110Z"/><g transform="translate(66 6) rotate(16 60 80)">${[18, 15, 12, 9, 6, 3].map((d) => `<path transform="translate(${d} ${d * 0.9})" d="M34 22a15 15 0 0 1 30 0V30H88A8 8 0 0 1 96 38V62H90a15 15 0 0 0 0 30h6V112A8 8 0 0 1 88 120H64V114a15 15 0 0 0-30 0V120H10A8 8 0 0 1 2 112V38A8 8 0 0 1 10 30H34Z" fill="#C2661A"/>`).join('')}<path d="M34 22a15 15 0 0 1 30 0V30H88A8 8 0 0 1 96 38V62H90a15 15 0 0 0 0 30h6V112A8 8 0 0 1 88 120H64V114a15 15 0 0 0-30 0V120H10A8 8 0 0 1 2 112V38A8 8 0 0 1 10 30H34Z" fill="#F5A255"/><path d="M8 104V40Q8 36 12 36H37" fill="none" stroke="#FFD3A3" stroke-width="5" stroke-linecap="round"/></g>${pecaG('p', 50, 140, 0.74)}`],
  presente: [180, 170, `<path class="ef-chao" d="M10 134L90 164L178 130L140 112Z"/><path d="M28 86L60 70H156L128 86Z" fill="#7A2418"/>${pecaG('p', 96, 88, 1.08)}
    <path d="M28 86H128V150H28Z" fill="#D8523D"/><path d="M128 86L156 70V130L128 150Z" fill="#A23222"/><path d="M66 86H88V150H66Z" fill="#FBE7A6"/><path d="M138 80L146 75.5V137L138 142.5Z" fill="#D9B95A"/>
    <g transform="translate(-14 -2) rotate(-52 28 74)"><path d="M10 62L36 46H132L112 62Z" fill="#F07C62"/><path d="M10 62H112V80H10Z" fill="#D8523D"/><path d="M112 62L132 46V64L112 80Z" fill="#A23222"/></g><path d="M78 86C60 74 40 84 46 96C52 104 70 98 78 88C86 98 106 104 110 94C114 82 94 74 78 86Z" fill="none" stroke="#F2C34A" stroke-width="7" stroke-linejoin="round"/>`],
};
export const temCena = (nome) => Object.hasOwn(CENAS, nome);
export function cena(nome) {
  const [w, alt, d] = CENAS[nome];
  return svg(`<svg class="cena c-${nome}" viewBox="0 -18 ${w} ${alt + 18}" aria-hidden="true">${d}</svg>`);
}
export const CENA_NOMES = Object.keys(CENAS);
