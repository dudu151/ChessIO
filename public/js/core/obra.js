// Aviso honesto: parte ainda não feita.
import { h } from './ui.js';
import { galope } from './icons.js';

export const obra = (title, text) => h('div.empty', {}, galope('pensa'), h('h1', {}, title), h('p.muted', {}, text), h('span.tag', {}, 'Em obra'));
