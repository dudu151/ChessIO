// Um ícone por tema de lição. Traço único, 48x48, cor do texto. .v = parte apagada.
import { svg } from '../../core/ui.js';
import { SHAPES } from '../../core/pieces.js';

const p = (t, x, y, s, cls = '') => `<g class="${cls}" transform="translate(${x} ${y}) scale(${s})">${SHAPES[t]}</g>`;
const l = (d, w = 4, cls = '') => `<path class="${cls}" d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const f = (d, cls = '') => `<path class="${cls}" fill-rule="evenodd" d="${d}"/>`;
const UM = 'M35 15l5-4v26';
const TRES = 'M32 13q9-3 9 4 0 5-6 6 7 1 7 7 0 8-11 5';
const JOGO = l('M8 40L10 10M18 40L20 10M4 19H24M3 31H23');
const chefe = (t) => `${p(t, 7, 13, 0.35)}${f('M12 15L10 3l7 5 7-7 7 7 7-5-2 12Z')}`;

const I = {
  letras: `${f('M6 6h36a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4H24L13 45v-9H6a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4ZM15.5 28 17 24h6l1.5 4H29L22.5 12h-5L11 28ZM18 20.5l2-5.5 2 5.5ZM36 16h3.5v12H36l-.3-1q-1.2 1.4-3.2 1.4c-2.8 0-4-1.9-4-3.9 0-2.8 2-4 4.5-4h2.5q-.3-2-2.3-2-1.6 0-2.7.9l-1.5-2.3q2-1.6 4.5-1.6 2 0 2.5.5ZM35.7 23h-1.9q-1.6 0-1.6 1.3 0 1.2 1.3 1.2 2.2 0 2.2-2.5Z')}`,
  roque: `${p('k', -4, 8, 0.36)}${p('r', 20, 10, 0.34)}${l('M12 7Q24-2 36 7M36 7l-7 .5M36 7l-.5-7', 3.4)}`,
  tres: `${l('M12 6v14M5 13h14', 5)}${l('M30 7l11 11M41 7L30 18', 5)}${l('M24 27v9', 6)}<circle cx="24" cy="44" r="3.2"/>`,
  olho: `${f('M2 25Q24-3 46 25 24 51 2 25ZM24 14a11 11 0 1 0 .1 0Z')}<circle cx="25" cy="24" r="6"/>`,
  escudo: f('M24 2 43 9v13C43 34 35 42 24 47 13 42 5 34 5 22V9ZM21 34 36 18l-4-4-11 12-5-5-4 4Z'),
  armadilha: `${l('M30 9V29q0 13-12 13T6 30V24', 6)}${f('M1 27 6 13 16 24Z')}<circle cx="30" cy="7" r="3.6" fill="none" stroke="currentColor" stroke-width="4"/>${p('p', 21, 14, 0.3)}`,
  relogio: `${f('M4 16h40a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3V19a3 3 0 0 1 3-3ZM14 21a8 8 0 1 0 .1 0ZM34 21a8 8 0 1 0 .1 0Z')}${l('M14 24v5l3 2M34 24v5h-4', 2.6)}${f('M9 7h10v6H9ZM29 10h10v3H29Z')}`,
  solta: `${p('n', 7, 7, 0.34)}<circle cx="24" cy="24" r="21.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="7 8"/>`,
  mira: `<rect x="17" y="17" width="14" height="14" rx="2"/>${l('M4 4l9 9M13 5v8H5M44 4l-9 9M35 5v8h8M24 46V36M18 40l6-5 6 5', 3.8)}`,
  balanca: `${l('M24 10v33M14 43h20M6 13l36-5', 3.8)}<circle cx="24" cy="8" r="4"/>${p('n', -1, 12, 0.2)}${p('r', 32, 5, 0.19)}${f('M1 32h18q-1 8-9 8t-9-8ZM29 25h18q-1 8-9 8t-9-8Z')}`,
  mao: `${p('p', 22, 17, 0.32)}${f('M2 2h15q9 0 14 5l9 10q2 3-1 5-2 1-4-1l-8-7 1 9q0 4-3 4t-4-3l-2-7-4 0 1 8q0 4-3 4-4 0-4-4l-1-9H2Z')}`,
  guarda: `${f('M24 2 43 9v13C43 34 35 42 24 47 13 42 5 34 5 22V9ZM24 7.5 10.5 12.5V22c0 9 5.5 15 13.5 19.3C32 37 37.5 31 37.5 22v-9.5Z')}${p('p', 9, 9, 0.3)}`,
  escada: `${f('M2 45V34h11V25h11V16h11V7h11v38Z', 'v')}${p('r', 1, 4, 0.24)}${p('r', 23, -11, 0.24)}`,
  casal: `${p('q', -6, 1, 0.42)}${p('k', 21, 13, 0.32)}`,
  corredor: `${p('k', 12, -3, 0.24)}${p('p', -3, 19, 0.28)}${p('p', 10, 19, 0.28)}${p('p', 23, 19, 0.28)}${l('M3 13H11M37 13h8', 4)}`,
  mate1: JOGO + l(UM, 5),
  mate2: JOGO + l('M30 17q0-7 6-7 7 0 7 6 0 5-13 17h14', 4.6),
  mate3: JOGO + l(TRES, 4.6),
  corre: `${p('k', 7, 3, 0.42)}${l('M2 16h8M0 26h9M4 36h6', 3.6)}`,
  centro: `${f('M3 3h42v42H3ZM8 8v32h32V8Z', 'v')}${f('M14 14h10v10H14ZM24 24h10v10H24Z')}${l('M24 14h10v10M14 24v10h10', 3)}`,
  abrigo: `${f('M24 1 47 19l-3 4-3-2v25H7V21l-3 2-3-4ZM24 7 11.5 17v24.5h25V17Z')}${p('k', 11, 14, 0.27)}`,
  pare: `${f('M15 2h18l13 13v18L33 46H15L2 33V15ZM17 7 7 17v14l10 10h14l10-10V17L31 7Z')}${p('q', 9, 8, 0.31)}`,
  raio: f('M29 1 8 27h12l-4 20 25-29H27Z'),
  dez: `${l('M6 12l6-4v32', 5.5)}<rect x="22" y="9" width="20" height="30" rx="10" fill="none" stroke="currentColor" stroke-width="5.5"/>`,
  garfo: `${l('M13 4v11q0 9 11 9t11-9V4M24 4v41', 5)}`,
  alfinete: `${f('M15 3h18l-3 6v9l7 8H11l7-8V9Z')}${l('M24 28v17', 4)}`,
  cavgarfo: `${p('n', -4, 12, 0.36)}${l('M32 4v5q0 5 5.5 5T43 9V4M37.5 4v30', 3.6)}`,
  lupa: `${f('M20 2a18 18 0 1 0 .1 0ZM20 7.5a12.5 12.5 0 1 1-.1 0Z')}${l('M33 33 44 44', 7)}${p('p', 9, 7, 0.22)}`,
  presente: `${f('M3 17h42v9H3ZM6 29h15v16H6ZM27 29h15v16H27Z')}${l('M24 16C12 16 12 4 18 4s6 12 6 12 0-12 7-12 5 12-7 12Z', 3.8)}`,
  damapeao: `${p('q', -7, 0, 0.44)}${p('p', 24, 17, 0.28)}`,
  dupla: `${p('n', -5, 2, 0.42)}${p('p', 23, 15, 0.3)}`,
  simnao: `${l('M3 25l7 8L22 12', 5.5)}${l('M31 28l13 13M44 28 31 41', 5.5)}`,
  dorme: `${p('b', -6, 5, 0.42)}${l('M29 5h9l-9 10h9M37 20h7l-7 8h7', 3.6)}`,
  coluna: `${p('r', 6, 17, 0.32)}${l('M22 17V3M14 10l8-8 8 8', 4.5)}${f('M38 3h7v42h-7ZM1 3h7v42H1Z', 'v')}`,
  placa: `${l('M23 3v43', 4.5)}${f('M8 6h26l8 6-8 6H8ZM40 22H14l-8 6 8 6h26Z')}`,
  xicara: `${f('M4 20h31v12q0 12-13 12h-5Q4 44 4 32Z')}${l('M35 24h4q6 0 6 6t-8 6M14 3q-4 5 0 11M25 3q-4 5 0 11', 3.8)}`,
  bandeira: `${l('M10 3v43', 4.5)}${f('M12 5q9-5 16 0t16 0v20q-9 5-16 0t-16 0Z')}`,
  espeto: `${l('M2 46 46 2', 3.4)}${f('M46 2 34 5l9 9Z')}${f('M10 22l16 16-7 5L5 29ZM24 11l13 13-6 6-13-13Z')}`,
  cortina: `${p('b', -8, 5, 0.42)}${p('n', 21, 13, 0.31, 'v')}${l('M26 9h17M37 3l7 6-7 6', 3.6)}`,
  desvio: l('M6 44V28q0-10 10-10h24M30 7l11 11-11 11', 6),
  dois: `${l('M4 14q1-9 9-9 9 0 9 8 0 6-18 21h19', 4.8)}${l('M31 20l13 14M44 20 31 34', 4.8)}`,
  bomba: `${f('M24 1l5 12 11-7-4 12 11 4-10 6 7 10-12-1-1 11-8-8-9 7-1-12-12 0 7-10-8-7 12-2-1-12 9 7Z')}`,
  espadas: `${l('M7 5l26 26M41 5 15 31', 4.6)}${l('M26 38l12-12M10 26l12 12M35 34l8 9M13 34l-8 9', 4.4)}`,
  oposicao: `${p('k', -9, 6, 0.38)}${p('k', 19, 6, 0.38)}<circle cx="24" cy="25" r="2.6"/>`,
  quadrado: `${f('M4 4h40v40H4ZM10 10v28h28V10Z')}${p('p', 9, 9, 0.3)}`,
  coroa: `${p('p', 8, 17, 0.32)}${l('M24 20v-5M4 26l5-3M44 26l-5-3', 3.6)}${f('M12 15 10 2l8 5 6-6 6 6 8-5-2 13Z')}`,
  meio: `${l('M8 9l5-4v15M10 44 38 4M30 32q0-5 5-5t5 5q0 4-10 12h11', 4)}`,
  galhos: `${l('M7 24h9M16 24 34 8M16 24h18M16 24l18 16', 3.8)}<circle cx="7" cy="24" r="6"/><circle cx="39" cy="7" r="5.5"/><circle cx="39" cy="24" r="5.5"/><circle cx="39" cy="41" r="5.5"/>`,
  entre: `${l('M4 24h9M35 24h9', 5)}${f('M24 7 41 24 24 41 7 24ZM24 16l-8 8 8 8 8-8Z')}`,
  ilha: `${p('p', 7, 1, 0.34)}${l('M3 40q5-4 10 0t11 0 11 0 10 0', 4)}`,
  buraco: `${f('M3 3h42v42H3ZM19 14 13 25l8 4-3 8 16-12-8-4 5-9Z')}`,
  quebra: `${f('M3 12h17l-5 10 7 4-5 11H3ZM45 12H27l-5 10 7 4-5 11h21Z')}${l('M24 2v4M24 42v4', 4)}`,
  boia: `${f('M24 3a21 21 0 1 0 .1 0ZM24 15a9 9 0 1 1-.1 0Z')}${l('M10 10l7 7M38 10l-7 7M10 38l7-7M38 38l-7-7', 5, 'furo')}`,
  livro: f('M22 9Q12 3 2 7v32q10-4 20 3ZM26 9q10-6 20-2v32q-10-4-20 3Z'),
  ponte: `${l('M2 19Q24 1 46 19', 4)}${f('M1 24h46v7H1ZM6 31h7v14H6ZM35 31h7v14h-7Z')}${l('M13 45Q24 27 35 45', 4)}`,
  chefep: chefe('p'), chefen: chefe('n'), chefeb: chefe('b'), chefer: chefe('r'), chefeq: chefe('q'), chefek: chefe('k'),
};

export const TEMA = {
  'pense-0': 'letras', 'pense-roque': 'roque', 'pense-1': 'tres', 'pense-2': 'olho', 'pense-3': 'escudo', 'pense-4': 'armadilha', 'pense-5': 'relogio',
  'graca-1': 'solta', 'graca-2': 'mira', 'graca-3': 'balanca', 'graca-4': 'mao', 'graca-5': 'guarda',
  'mates1-1': 'escada', 'mates1-2': 'casal', 'mates1-3': 'corredor', 'mates1-4': 'mate1', 'mates1-5': 'corre',
  'abrir-1': 'centro', 'abrir-2': 'abrigo', 'abrir-3': 'pare', 'abrir-4': 'raio', 'abrir-5': 'dez',
  'tatica1-1': 'garfo', 'tatica1-2': 'alfinete', 'tatica1-3': 'cavgarfo', 'tatica1-4': 'lupa', 'tatica1-5': 'chefep',
  'gambito1-1': 'presente', 'gambito1-2': 'damapeao', 'gambito1-3': 'dupla', 'gambito1-4': 'simnao', 'gambito1-5': 'relogio',
  'plano-1': 'dorme', 'plano-2': 'coluna', 'plano-3': 'placa', 'plano-4': 'xicara', 'plano-5': 'bandeira',
  'tatica2-1': 'espeto', 'tatica2-2': 'cortina', 'tatica2-3': 'desvio', 'tatica2-4': 'dois', 'tatica2-5': 'chefen',
  'ataque-1': 'bomba', 'ataque-2': 'presente', 'ataque-3': 'mira', 'ataque-4': 'mate3', 'ataque-5': 'espadas',
  'finais1-1': 'oposicao', 'finais1-2': 'quadrado', 'finais1-3': 'coroa', 'finais1-4': 'meio', 'finais1-5': 'chefeb',
  'calculo-1': 'galhos', 'calculo-2': 'olho', 'calculo-3': 'entre', 'calculo-4': 'dez', 'calculo-5': 'relogio',
  'peoes-1': 'ilha', 'peoes-2': 'buraco', 'peoes-3': 'quebra', 'peoes-4': 'mira', 'peoes-5': 'chefer',
  'profilaxia-1': 'escudo', 'profilaxia-2': 'olho', 'profilaxia-3': 'solta', 'profilaxia-4': 'boia', 'profilaxia-5': 'chefeq',
  'mestre-1': 'livro', 'mestre-2': 'ponte', 'mestre-3': 'lupa', 'mestre-4': 'galhos', 'mestre-5': 'chefek',
};
export const DESENHOS = Object.keys(I);
export const desenhoTema = (id) => I[TEMA[id]] || I.centro;
// Pelo nome do desenho, para outras páginas.
export const icone = (nome) => svg(`<svg class="tema" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">${I[nome] || I.centro}</svg>`);
