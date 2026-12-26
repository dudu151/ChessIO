// Jogar contra a IA e rever a partida.
import { mountPartida } from './jogar/partida.js';
import { mountRevisao } from './jogar/revisao.js';

export default function mount(el, { params, nav }) {
  return params[0] === 'revisao' ? mountRevisao(el, params[1], nav) : mountPartida(el, nav);
}
