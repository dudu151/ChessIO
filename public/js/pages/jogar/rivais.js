// Os seis adversários. Bichos desenhados para o ChessIO.
import { svg } from '../../core/ui.js';

const eye = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1D2A28"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.32}" fill="#fff"/>`;

// style: ver STYLES em core/engine.js
export const RIVAIS = [
  {
    id: 'bolota', nome: 'Bolota', bicho: 'Tatu', min: 200, max: 400, style: 'casca', cor: '#F2C894',
    texto: 'Joga fechado e tem medo de avançar.',
    art: `<path d="M22 120q0-34 38-34t38 34Z" fill="#8C6A4F"/><path d="M34 104h52M30 113h60" stroke="#6E5039" stroke-width="4" stroke-linecap="round"/>
      <path d="M34 44Q20 12 34 10q14 2 14 30ZM86 44Q100 12 86 10q-14 2-14 30Z" fill="#B08A68"/><path d="M36 38q-6-18-1-20 6 2 7 18ZM84 38q6-18 1-20-6 2-7 18Z" fill="#F0B7A0"/>
      <path d="M28 58q0-32 32-32t32 32q0 16-14 24-6 22-18 22T42 82Q28 74 28 58Z" fill="#D2AC86"/>
      <path d="M30 52q4-27 30-27t30 27q-30-13-60 0Z" fill="#8C6A4F"/><path d="M46 29l-3 15M60 26v17M74 29l3 15" stroke="#6E5039" stroke-width="3.5" stroke-linecap="round"/>
      ${eye(45, 62)}${eye(75, 62)}<ellipse cx="60" cy="96" rx="8" ry="6" fill="#5A3F2C"/><path d="M50 82q10 6 20 0" fill="none" stroke="#8C6A4F" stroke-width="3" stroke-linecap="round"/>`,
  },
  {
    id: 'moringa', nome: 'Moringa', bicho: 'Capivara', min: 400, max: 650, style: 'calma', cor: '#BFE6D9',
    texto: 'Calma. Adora trocar peças.',
    art: `<path d="M18 120q2-32 42-32t42 32Z" fill="#8A5A34"/><ellipse cx="32" cy="29" rx="10" ry="9" fill="#7A4D2A"/><ellipse cx="88" cy="29" rx="10" ry="9" fill="#7A4D2A"/>
      <path d="M26 54q0-32 34-32t34 32v26q0 26-34 26T26 80Z" fill="#B27A4B"/><path d="M34 76q0-16 26-16t26 16v6q0 22-26 22T34 82Z" fill="#8F5D36"/>
      <ellipse cx="50" cy="74" rx="4.5" ry="5.5" fill="#4A2C16"/><ellipse cx="70" cy="74" rx="4.5" ry="5.5" fill="#4A2C16"/>
      <path d="M60 82v7M50 92q10 5 20 0" fill="none" stroke="#4A2C16" stroke-width="3.5" stroke-linecap="round"/>${eye(40, 50, 5.5)}${eye(80, 50, 5.5)}
      <path d="M32 44q7-5 15 0M73 44q8-5 15 0" fill="none" stroke="#7A4D2A" stroke-width="4" stroke-linecap="round"/>
      <circle cx="60" cy="14" r="10" fill="#FF9600"/><path d="M60 5q6-6 12-2-4 6-12 2Z" fill="#46A302"/>`,
  },
  {
    id: 'faisca', nome: 'Faísca', bicho: 'Mico', min: 650, max: 850, style: 'xeque', cor: '#FFE08A',
    texto: 'Dá xeque sempre que pode. Usa muito a dama.',
    art: `<path d="M26 120q0-30 34-30t34 30Z" fill="#D9711C"/><path d="M60 10 74 20 92 20 94 38 108 52 98 68 98 88 78 96 60 108 42 96 22 88 22 68 12 52 26 38 28 20 46 20Z" fill="#F28A2A"/>
      <circle cx="24" cy="58" r="9" fill="#C98A66"/><circle cx="96" cy="58" r="9" fill="#C98A66"/>
      <path d="M32 56q0-24 15-24 9 0 13 8 4-8 13-8 15 0 15 24 0 36-28 36T32 56Z" fill="#F6D3B0"/>
      ${eye(47, 54, 7)}${eye(73, 54, 7)}<ellipse cx="55.500" cy="69" rx="2" ry="3" fill="#8A5135"/><ellipse cx="64.500" cy="69" rx="2" ry="3" fill="#8A5135"/>
      <path d="M46 76q14 14 28 0Z" fill="#8A2F2F"/><path d="M38 40l14 4M82 40l-14 4" stroke="#B3560F" stroke-width="4" stroke-linecap="round"/><path d="M52 14l8-11 8 11-8 11Z" fill="#FFC23D"/>`,
  },
  {
    id: 'bicudo', nome: 'Bicudo', bicho: 'Tucano', min: 850, max: 1100, style: 'bispo', cor: '#BDE6FB',
    texto: 'Ama os bispos e ataca de longe.',
    art: `<path d="M20 120q0-40 34-40t34 40Z" fill="#24302E"/><path d="M34 120q0-26 20-26t20 26Z" fill="#fff"/>
      <path d="M16 54q0-36 36-36t34 36-34 42-36-42Z" fill="#24302E"/><path d="M30 60q0-20 20-22 20 2 20 24 0 26-20 28-20-4-20-30Z" fill="#fff"/>
      <path d="M50 46q34-18 56 2 12 14 4 34-4 5-7-1-8-16-53-11-10-12 0-24Z" fill="#FF9600"/><path d="M50 46q34-18 56 2 4 5 6 11-22-13-65-3 0-6 3-10Z" fill="#FFC23D"/>
      <path d="M103 81q-1-12-6-17l14-3q2 10-1 21-4 5-7-1Z" fill="#24302E"/><circle cx="42" cy="51" r="11" fill="#1CB0F6"/>${eye(42, 51, 6)}`,
  },
  {
    id: 'jurema', nome: 'Jurema', bicho: 'Onça', min: 1100, max: 1400, style: 'caca', cor: '#FFD0C2',
    texto: 'Caça o seu rei. Cuidado com ele.',
    art: `<path d="M20 120q0-30 40-30t40 30Z" fill="#E59A2E"/><circle cx="29" cy="28" r="14" fill="#E59A2E"/><circle cx="91" cy="28" r="14" fill="#E59A2E"/><circle cx="29" cy="29" r="7" fill="#4A2F17"/><circle cx="91" cy="29" r="7" fill="#4A2F17"/>
      <path d="M20 60q0-42 40-42t40 42q0 44-40 44T20 60Z" fill="#F6B241"/><ellipse cx="60" cy="82" rx="25" ry="19" fill="#FFF0D6"/>
      <g fill="none" stroke="#5B3A1B" stroke-width="4" stroke-linecap="round"><path d="M44 30q4-5 8 0M68 30q4-5 8 0M56 40q4-4 8 0M29 46q-1-6 4-8M91 46q1-6-4-8M27 66q-3 5 1 9M93 66q3 5-1 9M31 84q1 5 5 7M89 84q-1 5-5 7"/></g>
      <path d="M34 52q12-8 20 4-12 8-20-4ZM86 52q-12-8-20 4 12 8 20-4Z" fill="#DDF9BF"/>${eye(45, 54, 4.5)}${eye(75, 54, 4.5)}
      <path d="M52 71q8-5 16 0-2 8-8 9-6-1-8-9Z" fill="#8A3B2E"/><path d="M60 80v5M48 87q6 6 12-2 6 8 12 2" fill="none" stroke="#5B3A1B" stroke-width="3.500" stroke-linecap="round"/>`,
  },
  {
    id: 'tito', nome: 'Seu Tito', bicho: 'Jabuti', min: 1400, max: 3000, style: '', cor: '#D8EFB0',
    texto: 'Sem pressa. Pune qualquer descuido.',
    art: `<path d="M8 120q0-62 52-62t52 62Z" fill="#6B4E2C"/><path d="M60 60v22M28 78l18 14M92 78 74 92" stroke="#D99B2B" stroke-width="5" stroke-linecap="round"/><path d="M18 100l12-9 12 9v20H16ZM102 100l-12-9-12 9v20h26Z" fill="#D99B2B" opacity=".75"/>
      <path d="M44 120V84h32v36Z" fill="#8CA653"/><path d="M27 52q0-34 33-34t33 34q0 40-33 40T27 52Z" fill="#A4BF66"/><path d="M37 30q23-20 46 0-23 9-46 0Z" fill="#D99B2B"/>
      ${eye(44, 55, 5.5)}${eye(76, 55, 5.5)}<g fill="none" stroke="#3E4A22" stroke-width="3.500"><circle cx="44" cy="55" r="12"/><circle cx="76" cy="55" r="12"/><path d="M56 53q4-3 8 0"/></g>
      <path d="M46 78q14 9 28 0" fill="none" stroke="#56682B" stroke-width="4" stroke-linecap="round"/><path d="M57 70h1M63 70h1" stroke="#56682B" stroke-width="4" stroke-linecap="round"/>`,
  },
];

export const rivalFor = (elo) => RIVAIS.find((r) => elo < r.max) || RIVAIS.at(-1);
export const rivalById = (id, elo = 500) => RIVAIS.find((r) => r.id === id) || rivalFor(elo);
export const rosto = (r) => svg(`<svg class="rival-face" viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" rx="30" fill="${r.cor}"/><g clip-path="inset(0 round 30px)">${r.art}</g></svg>`);
