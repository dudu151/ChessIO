// Ícones SVG e o mascote Galope. Sem emoji no app.
import { svg } from './ui.js';

const I = {
  casa: '<path d="M4 11 12 4l8 7v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19Z" fill="#FF9600"/><path d="M2.5 11.8 12 3.5l9.5 8.3" fill="none" stroke="#FF4B4B" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.5 20.5V15a2.5 2.5 0 0 1 5 0v5.5Z" fill="#8A4B00"/>',
  jogar: '<rect x="3" y="3" width="18" height="18" rx="4" fill="#00C795"/><path d="M12 3h5a4 4 0 0 1 4 4v5h-9ZM3 12h9v9H7a4 4 0 0 1-4-4Z" fill="#008F6B"/>',
  puzzle: '<path d="M9 5.5a2.5 2.5 0 0 1 5 0V7h3.5A1.5 1.5 0 0 1 19 8.5V12h-1a2.5 2.5 0 0 0 0 5h1v2.5A1.5 1.5 0 0 1 17.5 21h-12A1.5 1.5 0 0 1 4 19.5v-11A1.5 1.5 0 0 1 5.5 7H9Z" fill="#CE82FF"/>',
  alvo: '<circle cx="12" cy="12" r="9.5" fill="#FF4B4B"/><circle cx="12" cy="12" r="6" fill="#fff"/><circle cx="12" cy="12" r="2.8" fill="#FF4B4B"/>',
  livro: '<path d="M12 6C9.5 4 6 3.8 3 4.5v14c3-.7 6.5-.5 9 1.5 2.5-2 6-2.2 9-1.5v-14C18 3.8 14.5 4 12 6Z" fill="#1CB0F6"/><path d="M12 6v14" stroke="#0B7DB3" stroke-width="1.8"/>',
  video: '<rect x="2" y="5" width="20" height="14" rx="4.5" fill="#FF4B4B"/><path d="M10 8.8v6.4a.6.6 0 0 0 .9.5l5.3-3.2a.6.6 0 0 0 0-1L10.9 8.3a.6.6 0 0 0-.9.5Z" fill="#fff"/>',
  perfil: '<circle cx="12" cy="8" r="4.5" fill="#FFB020"/><path d="M3.5 20.5a8.5 7.5 0 0 1 17 0Z" fill="#FF9600"/>',
  amigos: '<circle cx="8.5" cy="9" r="3.6" fill="#1CB0F6"/><circle cx="16.5" cy="10" r="3" fill="#7FD6FF"/><path d="M2 20a6.5 6.5 0 0 1 13 0Z" fill="#1CB0F6"/><path d="M16 20h6a5.5 5.5 0 0 0-7.5-5.1A8 8 0 0 1 16 20Z" fill="#7FD6FF"/>',
  ajustes: '<path d="M10.3 2.5h3.4l.5 2.7 1.9.8 2.3-1.6 2.4 2.4-1.6 2.3.8 1.9 2.7.5v3.4l-2.7.5-.8 1.9 1.6 2.3-2.4 2.4-2.3-1.6-1.9.8-.5 2.7h-3.4l-.5-2.7-1.9-.8-2.3 1.6-2.4-2.4 1.6-2.3-.8-1.9-2.7-.5v-3.4l2.7-.5.8-1.9-1.6-2.3 2.4-2.4 2.3 1.6 1.9-.8Z" transform="translate(1.2 .2) scale(.9)" fill="#8A9694"/><circle cx="12" cy="12" r="3.2" fill="var(--surface)"/>',
  fogo: '<path d="M12.5 2c.5 3.5 5.5 5.5 5.5 11.5a6 6 0 0 1-12 0c0-2.5 1-4 2-5.2.4 1.3 1 1.9 1.8 2.2C9.5 7 10.5 4 12.5 2Z" fill="#FF9600"/><path d="M12 12c.4 1.6 2.5 2.3 2.5 4.3a2.5 2.5 0 0 1-5 0c0-1.8 1.6-2.5 2.5-4.3Z" fill="#FFD43B"/>',
  raio: '<path d="M13.5 2 5 13.5h5.5L9.5 22 19 9.5h-6Z" fill="#FFC800"/>',
  pulso: '<path d="M2 12h4.5l3-7 4.5 14 3-7H22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  sol: '<circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.7 1.7M17.3 17.3 19 19M19 5l-1.7 1.7M6.7 17.3 5 19" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  lua: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" fill="currentColor"/>',
  estrela: '<path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9Z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  halter: '<path d="M8 12h8" stroke="currentColor" stroke-width="3"/><rect x="4.5" y="6.5" width="4" height="11" rx="1.6" fill="currentColor"/><rect x="15.5" y="6.5" width="4" height="11" rx="1.6" fill="currentColor"/><rect x="1.5" y="9" width="2.5" height="6" rx="1.2" fill="currentColor"/><rect x="20" y="9" width="2.5" height="6" rx="1.2" fill="currentColor"/>',
  bau: '<path d="M3 11V9a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v2Z" fill="currentColor"/><path d="M3 12.5h18V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" fill="currentColor"/>',
  cadeado: '<rect x="4.5" y="10" width="15" height="11" rx="3" fill="currentColor"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10" fill="none" stroke="currentColor" stroke-width="2.4"/>',
  certo: '<path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
  fechar: '<path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
  bandeira: '<path d="M6 21V4" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M6 4h12l-3 4 3 4H6Z" fill="currentColor"/>',
  girar: '<path d="M4 12a8 8 0 0 1 13.5-5.8L20 8.5M20 12a8 8 0 0 1-13.5 5.8L4 15.5M20 3.5v5h-5M4 20.5v-5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
};

export const icon = (name, cls = '') => svg(`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${I[name] || ''}</svg>`, cls);

// Humor: normal | feliz | pensa | triste
export function galope(mood = 'normal') {
  const eyes = mood === 'feliz'
    ? '<path d="M37 52q8-10 16 0M67 52q8-10 16 0" fill="none" stroke="#16302B" stroke-width="5" stroke-linecap="round"/>'
    : `<circle cx="45" cy="50" r="10" fill="#fff"/><circle cx="75" cy="50" r="10" fill="#fff"/>
       <circle cx="${mood === 'pensa' ? 48 : 47}" cy="${mood === 'pensa' ? 45 : 51}" r="5" fill="#16302B"/><circle cx="${mood === 'pensa' ? 78 : 73}" cy="${mood === 'pensa' ? 45 : 51}" r="5" fill="#16302B"/>`;
  const brow = {
    normal: '<path d="M36 36q8-4 16-1M68 35q8-3 16 1"/>', feliz: '<path d="M36 36q8-6 16-3M68 33q8-3 16 3"/>',
    pensa: '<path d="M36 38l16-2M68 30q8-4 16 0"/>', triste: '<path d="M36 40q7-6 15-7M69 33q8 1 15 7"/>',
  }[mood];
  const mouth = {
    normal: '<path d="M52 97q8 5 16 0"/>', feliz: '<path d="M48 93q12 14 24 0Z" fill="#7A2436"/>',
    pensa: '<path d="M54 97h12"/>', triste: '<path d="M52 99q8-6 16 0"/>',
  }[mood];
  return svg(`<svg class="galope" viewBox="0 0 120 130" aria-hidden="true">
    <path d="M22 130q2-26 38-26t38 26Z" fill="#FFB020"/><path d="M36 112q24 14 48 0l-4 12q-20 8-40 0Z" fill="#FF9600"/>
    <path d="M33 34 28 9q-1-5 4-3l19 14ZM87 34l5-25q1-5-4-3L69 20Z" fill="#00A57B"/><path d="M36 28l-3-14 11 9ZM84 28l3-14-11 9Z" fill="#FFB7C5"/>
    <path d="M92 30q16 24 6 62l-12 6Z" fill="#0B5B49"/>
    <rect x="28" y="20" width="64" height="76" rx="30" fill="#00C795"/>
    <path d="M44 24q-2-18 16-20 20 0 18 20-8 12-16 14-14-2-18-14Z" fill="#0B5B49"/>
    <rect x="24" y="66" width="72" height="42" rx="21" fill="#B6F2DF"/>
    <ellipse cx="46" cy="81" rx="4.5" ry="5.5" fill="#0B7D61"/><ellipse cx="74" cy="81" rx="4.5" ry="5.5" fill="#0B7D61"/>
    ${eyes}<g fill="none" stroke="#0B5B49" stroke-width="5" stroke-linecap="round">${brow}</g>
    <g fill="none" stroke="#0B5B49" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${mouth}</g></svg>`);
}
