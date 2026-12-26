// Ícones SVG e a mascote Sagaz. Sem emoji no app.
// <g class="i-...">: parte que mexe no menu. Movimento em css/anim.css.
import { svg } from './ui.js';

const I = {
  casa: '<g class="i-casa"><path d="M4 11 12 4l8 7v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19Z" fill="#EB8B33"/><path d="M9.5 20.5V15a2.5 2.5 0 0 1 5 0v5.5Z" fill="#FFE3A3"/><g class="i-porta"><path d="M9.5 20.5V15a2.5 2.5 0 0 1 5 0v5.5Z" fill="#8A4B00"/></g><path d="M2.5 11.8 12 3.5l9.5 8.3" fill="none" stroke="#D8523D" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>',
  jogar: '<g class="i-tab"><rect x="3" y="3" width="18" height="18" rx="4" fill="#7DB46C"/><rect class="i-fundo" x="3" y="3" width="18" height="18" rx="4" fill="#22523A" opacity="0"/><g class="i-c1"><path d="M12 3v9H3V7a4 4 0 0 1 4-4Z" fill="#7DB46C"/></g><g class="i-c2"><path d="M12 3h5a4 4 0 0 1 4 4v5h-9Z" fill="#E9E3CC"/></g><g class="i-c4"><path d="M12 12h9v5a4 4 0 0 1-4 4h-5Z" fill="#7DB46C"/></g><g class="i-c3"><path d="M3 12h9v9H7a4 4 0 0 1-4-4Z" fill="#E9E3CC"/></g></g>',
  puzzle: '<path class="i-vaga" d="M9 5.5a2.5 2.5 0 0 1 5 0V7h3.5A1.5 1.5 0 0 1 19 8.5V12h-1a2.5 2.5 0 0 0 0 5h1v2.5A1.5 1.5 0 0 1 17.5 21h-12A1.5 1.5 0 0 1 4 19.5v-11A1.5 1.5 0 0 1 5.5 7H9Z" fill="currentColor" opacity="0"/><g class="i-peca"><path d="M9 5.5a2.5 2.5 0 0 1 5 0V7h3.5A1.5 1.5 0 0 1 19 8.5V12h-1a2.5 2.5 0 0 0 0 5h1v2.5A1.5 1.5 0 0 1 17.5 21h-12A1.5 1.5 0 0 1 4 19.5v-11A1.5 1.5 0 0 1 5.5 7H9Z" fill="#A98BD6"/></g>',
  alvo: '<g class="i-alvo"><circle cx="12" cy="12" r="9.5" fill="#D8523D"/><circle cx="12" cy="12" r="6" fill="#fff"/><circle cx="12" cy="12" r="2.8" fill="#D8523D"/></g><g class="i-flecha" opacity="0"><path d="M12 12 20 4" stroke="#5B3A1E" stroke-width="1.9" stroke-linecap="round"/><path d="M17.6 6.4V2.6L20.4 0v3.6H24l-2.6 2.8Z" fill="#4FA3CF"/></g>',
  livro: '<g class="i-livro"><path d="M12 6C9.5 4 6 3.8 3 4.5v14c3-.7 6.5-.5 9 1.5 2.5-2 6-2.2 9-1.5v-14C18 3.8 14.5 4 12 6Z" fill="#4FA3CF"/><g class="i-pag b" opacity="0"><path d="M12 6c2.5-2 6-2.2 9-1.5v14c-3-.7-6.5-.5-9 1.5Z" fill="#A9D8EC"/></g><g class="i-pag" opacity="0"><path d="M12 6c2.5-2 6-2.2 9-1.5v14c-3-.7-6.5-.5-9 1.5Z" fill="#E2F2F8"/></g><path d="M12 6v14" stroke="#2A6C94" stroke-width="1.8"/></g>',
  video: '<g class="i-video"><rect x="2" y="5" width="20" height="14" rx="4.5" fill="#D8523D"/><g class="i-play"><path d="M10 8.8v6.4a.6.6 0 0 0 .9.5l5.3-3.2a.6.6 0 0 0 0-1L10.9 8.3a.6.6 0 0 0-.9.5Z" fill="#fff"/></g></g>',
  perfil: '<g class="i-mao" opacity="0"><path d="M18.4 17.5 20.6 9" stroke="#EB8B33" stroke-width="3" stroke-linecap="round"/><circle cx="20.8" cy="7.4" r="2.4" fill="#F6C078"/></g><path d="M3.5 20.5a8.5 7.5 0 0 1 17 0Z" fill="#EB8B33"/><g class="i-cara"><circle cx="12" cy="8" r="4.5" fill="#F6C078"/></g>',
  amigos: '<g class="i-am b"><circle cx="16.5" cy="10" r="3" fill="#A5D2E6"/><path d="M16 20h6a5.5 5.5 0 0 0-7.5-5.1A8 8 0 0 1 16 20Z" fill="#A5D2E6"/></g><g class="i-am a"><circle cx="8.5" cy="9" r="3.6" fill="#4FA3CF"/><path d="M2 20a6.5 6.5 0 0 1 13 0Z" fill="#4FA3CF"/></g>',
  ajustes: '<g class="i-roda"><path d="M10.3 2.5h3.4l.5 2.7 1.9.8 2.3-1.6 2.4 2.4-1.6 2.3.8 1.9 2.7.5v3.4l-2.7.5-.8 1.9 1.6 2.3-2.4 2.4-2.3-1.6-1.9.8-.5 2.7h-3.4l-.5-2.7-1.9-.8-2.3 1.6-2.4-2.4 1.6-2.3-.8-1.9-2.7-.5v-3.4l2.7-.5.8-1.9-1.6-2.3 2.4-2.4 2.3 1.6 1.9-.8Z" transform="translate(1.2 .2) scale(.9)" fill="#9FAB9F"/><circle cx="12" cy="12" r="3.2" fill="var(--side)"/></g>',
  fogo: '<path class="flame" d="M12.5 2c.5 3.5 5.5 5.5 5.5 11.5a6 6 0 0 1-12 0c0-2.5 1-4 2-5.2.4 1.3 1 1.9 1.8 2.2C9.5 7 10.5 4 12.5 2Z" fill="#EB8B33"/><path d="M12 12c.4 1.6 2.5 2.3 2.5 4.3a2.5 2.5 0 0 1-5 0c0-1.8 1.6-2.5 2.5-4.3Z" fill="#FFD873"/>',
  raio: '<path d="M13.5 2 5 13.5h5.5L9.5 22 19 9.5h-6Z" fill="#F2B624"/>',
  pulso: '<path d="M2 12h4.5l3-7 4.5 14 3-7H22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  sol: '<g class="i-ceu"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.7 1.7M17.3 17.3 19 19M19 5l-1.7 1.7M6.7 17.3 5 19" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></g>',
  lua: '<g class="i-ceu"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" fill="currentColor"/></g>',
  estrela: '<path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9Z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  halter: '<path d="M8 12h8" stroke="currentColor" stroke-width="3"/><rect x="4.5" y="6.5" width="4" height="11" rx="1.6" fill="currentColor"/><rect x="15.5" y="6.5" width="4" height="11" rx="1.6" fill="currentColor"/><rect x="1.5" y="9" width="2.5" height="6" rx="1.2" fill="currentColor"/><rect x="20" y="9" width="2.5" height="6" rx="1.2" fill="currentColor"/>',
  bau: '<path d="M3 11V9a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v2Z" fill="currentColor"/><path d="M3 12.5h18V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" fill="currentColor"/>',
  cadeado: '<rect x="4.5" y="10" width="15" height="11" rx="3" fill="currentColor"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10" fill="none" stroke="currentColor" stroke-width="2.4"/>',
  certo: '<path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
  mais: '<g class="i-mais" fill="currentColor"><path d="M5 8.2 8.8 12 5 15.8 1.2 12ZM12 8.2 15.8 12 12 15.8 8.2 12ZM19 8.2 22.8 12 19 15.8 15.2 12Z"/></g>',
  fechar: '<path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
  bandeira: '<path d="M6 21V4" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M6 4h12l-3 4 3 4H6Z" fill="currentColor"/>',
  girar: '<path d="M4 12a8 8 0 0 1 13.5-5.8L20 8.5M20 12a8 8 0 0 1-13.5 5.8L4 15.5M20 3.5v5h-5M4 20.5v-5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
};

export const icon = (name, cls = '') => svg(`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${I[name] || ''}</svg>`, cls);

export { sagaz, galope } from './sagaz.js';
