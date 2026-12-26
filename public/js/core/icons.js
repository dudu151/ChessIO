// Ícones SVG e a mascote Sagaz. Sem emoji no app.
// <g class="i-...">: parte que mexe no menu. Movimento em css/anim.css.
import { svg } from './ui.js';

const I = {
  casa: '<g class="i-casa"><path d="M4 11 12 4l8 7v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19Z" fill="#FF9600"/><path d="M9.5 20.5V15a2.5 2.5 0 0 1 5 0v5.5Z" fill="#FFE08A"/><g class="i-porta"><path d="M9.5 20.5V15a2.5 2.5 0 0 1 5 0v5.5Z" fill="#8A4B00"/></g><path d="M2.5 11.8 12 3.5l9.5 8.3" fill="none" stroke="#FF4B4B" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>',
  jogar: '<g class="i-tab"><rect x="3" y="3" width="18" height="18" rx="4" fill="#00C795"/><rect class="i-fundo" x="3" y="3" width="18" height="18" rx="4" fill="#00664C" opacity="0"/><g class="i-c1"><path d="M12 3v9H3V7a4 4 0 0 1 4-4Z" fill="#00C795"/></g><g class="i-c2"><path d="M12 3h5a4 4 0 0 1 4 4v5h-9Z" fill="#008F6B"/></g><g class="i-c4"><path d="M12 12h9v5a4 4 0 0 1-4 4h-5Z" fill="#00C795"/></g><g class="i-c3"><path d="M3 12h9v9H7a4 4 0 0 1-4-4Z" fill="#008F6B"/></g></g>',
  puzzle: '<path class="i-vaga" d="M9 5.5a2.5 2.5 0 0 1 5 0V7h3.5A1.5 1.5 0 0 1 19 8.5V12h-1a2.5 2.5 0 0 0 0 5h1v2.5A1.5 1.5 0 0 1 17.5 21h-12A1.5 1.5 0 0 1 4 19.5v-11A1.5 1.5 0 0 1 5.5 7H9Z" fill="currentColor" opacity="0"/><g class="i-peca"><path d="M9 5.5a2.5 2.5 0 0 1 5 0V7h3.5A1.5 1.5 0 0 1 19 8.5V12h-1a2.5 2.5 0 0 0 0 5h1v2.5A1.5 1.5 0 0 1 17.5 21h-12A1.5 1.5 0 0 1 4 19.5v-11A1.5 1.5 0 0 1 5.5 7H9Z" fill="#CE82FF"/></g>',
  alvo: '<g class="i-alvo"><circle cx="12" cy="12" r="9.5" fill="#FF4B4B"/><circle cx="12" cy="12" r="6" fill="#fff"/><circle cx="12" cy="12" r="2.8" fill="#FF4B4B"/></g><g class="i-flecha" opacity="0"><path d="M12 12 20 4" stroke="#5B3A1E" stroke-width="1.9" stroke-linecap="round"/><path d="M17.6 6.4V2.6L20.4 0v3.6H24l-2.6 2.8Z" fill="#1CB0F6"/></g>',
  livro: '<g class="i-livro"><path d="M12 6C9.5 4 6 3.8 3 4.5v14c3-.7 6.5-.5 9 1.5 2.5-2 6-2.2 9-1.5v-14C18 3.8 14.5 4 12 6Z" fill="#1CB0F6"/><g class="i-pag b" opacity="0"><path d="M12 6c2.5-2 6-2.2 9-1.5v14c-3-.7-6.5-.5-9 1.5Z" fill="#8FDCFF"/></g><g class="i-pag" opacity="0"><path d="M12 6c2.5-2 6-2.2 9-1.5v14c-3-.7-6.5-.5-9 1.5Z" fill="#DDF4FF"/></g><path d="M12 6v14" stroke="#0B7DB3" stroke-width="1.8"/></g>',
  video: '<g class="i-video"><rect x="2" y="5" width="20" height="14" rx="4.5" fill="#FF4B4B"/><g class="i-play"><path d="M10 8.8v6.4a.6.6 0 0 0 .9.5l5.3-3.2a.6.6 0 0 0 0-1L10.9 8.3a.6.6 0 0 0-.9.5Z" fill="#fff"/></g></g>',
  perfil: '<g class="i-mao" opacity="0"><path d="M18.4 17.5 20.6 9" stroke="#FF9600" stroke-width="3" stroke-linecap="round"/><circle cx="20.8" cy="7.4" r="2.4" fill="#FFB020"/></g><path d="M3.5 20.5a8.5 7.5 0 0 1 17 0Z" fill="#FF9600"/><g class="i-cara"><circle cx="12" cy="8" r="4.5" fill="#FFB020"/></g>',
  amigos: '<g class="i-am b"><circle cx="16.5" cy="10" r="3" fill="#7FD6FF"/><path d="M16 20h6a5.5 5.5 0 0 0-7.5-5.1A8 8 0 0 1 16 20Z" fill="#7FD6FF"/></g><g class="i-am a"><circle cx="8.5" cy="9" r="3.6" fill="#1CB0F6"/><path d="M2 20a6.5 6.5 0 0 1 13 0Z" fill="#1CB0F6"/></g>',
  ajustes: '<g class="i-roda"><path d="M10.3 2.5h3.4l.5 2.7 1.9.8 2.3-1.6 2.4 2.4-1.6 2.3.8 1.9 2.7.5v3.4l-2.7.5-.8 1.9 1.6 2.3-2.4 2.4-2.3-1.6-1.9.8-.5 2.7h-3.4l-.5-2.7-1.9-.8-2.3 1.6-2.4-2.4 1.6-2.3-.8-1.9-2.7-.5v-3.4l2.7-.5.8-1.9-1.6-2.3 2.4-2.4 2.3 1.6 1.9-.8Z" transform="translate(1.2 .2) scale(.9)" fill="#8A9694"/><circle cx="12" cy="12" r="3.2" fill="var(--surface)"/></g>',
  fogo: '<path class="flame" d="M12.5 2c.5 3.5 5.5 5.5 5.5 11.5a6 6 0 0 1-12 0c0-2.5 1-4 2-5.2.4 1.3 1 1.9 1.8 2.2C9.5 7 10.5 4 12.5 2Z" fill="#FF9600"/><path d="M12 12c.4 1.6 2.5 2.3 2.5 4.3a2.5 2.5 0 0 1-5 0c0-1.8 1.6-2.5 2.5-4.3Z" fill="#FFD43B"/>',
  raio: '<path d="M13.5 2 5 13.5h5.5L9.5 22 19 9.5h-6Z" fill="#FFC800"/>',
  pulso: '<path d="M2 12h4.5l3-7 4.5 14 3-7H22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  sol: '<g class="i-ceu"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.7 1.7M17.3 17.3 19 19M19 5l-1.7 1.7M6.7 17.3 5 19" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></g>',
  lua: '<g class="i-ceu"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" fill="currentColor"/></g>',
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

// Sagaz, a raposa. Humor: normal | feliz | pensa | triste
export function sagaz(mood = 'normal') {
  const m = ['feliz', 'pensa', 'triste'].includes(mood) ? mood : 'normal';
  const dx = m === 'pensa' ? 2.5 : 0;
  const dy = m === 'pensa' ? -3 : 1;
  const eyes = m === 'feliz'
    ? '<path d="M33 61q8-11 16 0M71 61q8-11 16 0" fill="none" stroke="#2B1A12" stroke-width="5" stroke-linecap="round"/>'
    : `<ellipse cx="42" cy="59" rx="9" ry="9.5" fill="#fff"/><ellipse cx="78" cy="59" rx="9" ry="9.5" fill="#fff"/>
       <circle cx="${43.5 + dx}" cy="${60 + dy}" r="5.2" fill="#2B1A12"/><circle cx="${76.5 + dx}" cy="${60 + dy}" r="5.2" fill="#2B1A12"/>
       <circle cx="${45.5 + dx}" cy="${58 + dy}" r="1.7" fill="#fff"/><circle cx="${78.5 + dx}" cy="${58 + dy}" r="1.7" fill="#fff"/>`;
  const brow = {
    normal: '<path d="M32 46q9-5 17 0M71 44q9-6 17 0"/>', feliz: '<path d="M32 46q9-7 17-2M71 44q8-5 17 2"/>',
    pensa: '<path d="M32 45l17 3M71 40q9-7 17-1"/>', triste: '<path d="M32 49q7-7 16-8M72 41q9 1 16 8"/>',
  }[m];
  const mouth = {
    normal: '<path d="M60 88v3M50 90q5 6 10 1 5 5 10-1"/>', feliz: '<path d="M50 90q10 15 20 0Z" fill="#7A2436"/>',
    pensa: '<path d="M60 88v4M54 94q6-3 12 0"/>', triste: '<path d="M60 88v3M52 97q8-7 16 0"/>',
  }[m];
  return svg(`<svg class="galope sagaz m-${m}" viewBox="0 0 120 130" aria-hidden="true">
    <path d="M42 116V84h36v32q-18 9-36 0Z" fill="#E8641B"/><path d="M22 130q2-28 22-27 16 9 32 0 20-1 22 27Z" fill="#00C795"/><path d="M35 110q25 15 50 0l-4 12q-21 9-42 0Z" fill="#009F77"/>
    <g class="s-head"><g class="s-ear l"><path d="M17 46 20 9q1-6 6-2l28 24Z" fill="#E8641B"/><path d="M25 36 27 17l16 14Z" fill="#4A2A1C"/></g>
    <g class="s-ear r"><path d="M103 46 100 9q-1-6-6-2L66 31Z" fill="#E8641B"/><path d="M95 36 93 17 77 31Z" fill="#4A2A1C"/></g>
    <path d="M60 24C86 24 106 38 107 62C108 72 102 78 94 83L68 102Q60 107 52 102L26 83C18 78 12 72 13 62C14 38 34 24 60 24Z" fill="#FF8A2B"/>
    <path d="M13 63C24 62 38 68 48 77Q60 70 72 77C82 68 96 62 107 63C107 73 102 78 94 83L68 102Q60 107 52 102L26 83C18 78 13 73 13 63Z" fill="#FFF3E4"/>
    <path d="M53 25q7 12 0 22 7-3 7-3l7 3q-7-10 0-22Z" fill="#E8641B"/>
    <g class="s-eyes">${eyes}</g><g class="s-brow" fill="none" stroke="#8A3A0C" stroke-width="5" stroke-linecap="round">${brow}</g>
    <path d="M51 80q9-6 18 0 1 2-1 4l-6 5q-2 1.5-4 0l-6-5q-2-2-1-4Z" fill="#2B1A12"/>
    <g fill="none" stroke="#2B1A12" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${mouth}</g></g></svg>`);
}
// Nome antigo. Ramos abertos ainda usam.
export const galope = sagaz;
