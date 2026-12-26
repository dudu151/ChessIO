// Selos de lance: desenho, nome e frase. A regra de cada um está em coach.js, em sealOf().
// A forma também fala: medalha = elogio, casa = neutro, placa = perdeu algo, escudo = fim.
import { svg } from './ui.js';

const FORMA = {
  medalha: '<path d="M12 1.2l2.9 1.9 3.5.1 1.2 3.2 2.7 2.2-.9 3.4.9 3.4-2.7 2.2-1.2 3.2-3.5.1L12 22.8l-2.9-1.9-3.5-.1-1.2-3.2-2.7-2.2.9-3.4-.9-3.4 2.7-2.2 1.2-3.2 3.5-.1Z"/>',
  casa: '<rect x="1.8" y="1.8" width="20.4" height="20.4" rx="5"/>',
  placa: '<path d="M8 1.6h8L22.4 8v8L16 22.4H8L1.6 16V8Z"/>',
  escudo: '<path d="M12 1.2c2.8 1.7 6 2.5 9.6 2.5v8.1c0 5.2-3.6 9-9.6 11-6-2-9.6-5.8-9.6-11V3.7c3.6 0 6.8-.8 9.6-2.5Z"/>',
};
const bang = (x) => `<path d="M${x + 0.7} 6.2 ${x} 13.2"/><circle cx="${x - 0.3}" cy="17.2" r=".5"/>`;
const ask = (x) => `<path d="M${x - 2.4} 8.7a2.5 2.5 0 1 1 3.7 2.3c-.9.6-1.3 1.1-1.3 2.2"/><circle cx="${x}" cy="17.2" r=".5"/>`;

// id: [nome, forma, desenho, frase]. A frase serve para os dois lados.
const S = {
  brilhante: ['Brilhante', 'medalha', bang(8.9) + bang(15.1), 'Deu uma peça de propósito e o jogo ficou bom. É raro!'],
  muitobom: ['Muito bom', 'medalha', bang(12), 'O lance anterior foi um erro, e este aproveitou.'],
  unico: ['Único lance', 'medalha', '<path d="M12 18.5V14.5L7.5 10.5M12 14.5 16.3 10M13.4 6.9 17.4 6.6 17.3 10.6"/><path d="M6 9l3 3M9 9l-3 3" stroke-width="1.7"/>', 'Só este lance segurava. Os outros perdiam muito.'],
  melhor: ['Melhor lance', 'medalha', '<path class="cheio" d="m12 6.4 1.7 3.6 3.9.5-2.9 2.7.8 3.9-3.5-1.9-3.5 1.9.8-3.9-2.9-2.7 3.9-.5Z"/>', 'É o lance que o motor também escolhe.'],
  bom: ['Bom', 'casa', '<path d="m7 12.6 3.4 3.4L17 8.6"/>', 'Serve bem. Perde pouco ou nada.'],
  interessante: ['Interessante', 'casa', bang(7.8) + ask(14.6), 'Dá uma peça e não é o melhor, mas funciona. É arriscado.'],
  livro: ['Livro', 'casa', '<path d="M12 8.2C10.2 6.9 8 6.6 5.6 6.9v9.4c2.4-.3 4.6 0 6.4 1.3 1.8-1.3 4-1.6 6.4-1.3V6.9C16 6.6 13.8 6.9 12 8.2Zm0 0v9.4"/>', 'Lance conhecido de abertura. Muita gente joga assim.'],
  impreciso: ['Impreciso', 'placa', ask(9) + bang(16), 'Perde um pouco. Tinha lance melhor.'],
  chance: ['Chance perdida', 'placa', '<path d="M6.5 11.7h11v5.8h-11ZM5.7 8.7h12.6v3H5.7ZM12 8.7v8.8M12 8.5C10.5 5 7.3 5.6 8.4 8.5M12 8.5c1.5-3.5 4.7-2.9 3.6 0"/>', 'O lance anterior deu um presente, e este não pegou.'],
  erro: ['Erro', 'placa', ask(12), 'Perde bastante. Vale olhar de novo.'],
  grave: ['Erro grave', 'placa', ask(8.1) + ask(16), 'Perde muito. Um lance assim pode decidir a partida.'],
  mate: ['Mate', 'escudo', '<path d="M10.4 6.3 8.9 16.7M15.1 6.3l-1.5 10.4M7.5 9.6h9.6M6.9 13.5h9.6"/>', 'Xeque-mate. O rei não tem saída e a partida acaba.'],
  vitoria: ['Vitória', 'escudo', '<path class="cheio" d="M6.6 14.4 5.7 7.8l3.7 2.7L12 6.2l2.6 4.3 3.7-2.7-.9 6.6Z"/><path d="M7.4 17.2h9.2"/>', 'Você ganhou a partida.'],
};

export const SELOS = Object.fromEntries(Object.entries(S).map(([id, [nome, forma, , frase]]) => [id, { nome, forma, frase }]));

export function seloSvg(id, cls = '') {
  const [, forma, desenho] = S[id];
  return svg(`<svg class="selo s-${id}" viewBox="0 0 24 24" aria-hidden="true"><g class="s-fundo">${FORMA[forma]}</g><g class="s-sinal">${desenho}</g></svg>`, cls);
}
