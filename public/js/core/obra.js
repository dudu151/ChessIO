// Aviso honesto: parte ainda não feita.
import { h } from './ui.js';
import { sagaz } from './icons.js';

export const obra = (title, text) => h('div.empty', {}, sagaz('pensa'), h('h1', {}, title), h('p.muted', {}, text), h('span.tag', {}, 'Em obra'));
