// Gambitos e aberturas. Rotas:
// aberturas · aberturas/revisar · aberturas/<id> · aberturas/<id>/<aprender|treinar|jogar>/<linha>
import { acha } from '../data/aberturas/index.js';
import { catalogo } from './aberturas/catalogo.js';
import { ficha } from './aberturas/ficha.js';
import { aprender } from './aberturas/aprender.js';
import { treinar } from './aberturas/treinar.js';
import { jogar } from './aberturas/jogar.js';

export default function mount(el, { params: [id, modo, linha] }) {
  if (id === 'revisar') return treinar(el, { fila: true });
  const a = acha(id);
  if (!a) return catalogo(el);
  document.title = `${a.nome} · ChessIO`;
  const l = a.linhas.find((x) => x.id === linha);
  if (modo === 'aprender') return aprender(el, a, l || a.linhas[0]);
  if (modo === 'treinar') return treinar(el, { a, l });
  if (modo === 'jogar') return jogar(el, a);
  return ficha(el, a);
}
