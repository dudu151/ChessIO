import { obra } from '../core/obra.js';

export default function mount(el) {
  el.append(obra('Vídeos', 'Vídeos do YouTube por tema, português primeiro.'));
}
