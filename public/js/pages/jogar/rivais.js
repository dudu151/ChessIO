// Os seis adversários. Cada bicho tem ângulo, pose e olhar próprios. Uma sombra só, chapada.
import { svg } from '../../core/ui.js';

// style: ver STYLES em core/engine.js
export const RIVAIS = [
  {
    id: 'bolota', nome: 'Bolota', bicho: 'Tatu', min: 200, max: 400, style: 'casca', cor: '#E7C08A',
    texto: 'Joga fechado e tem medo de avançar.',
    art: `<g class="r-casca"><path d="M20 122C8 74 30 26 72 20C108 16 126 46 124 122Z" fill="#8B6046"/><path d="M96 25C116 36 126 62 124 122H104C110 84 108 50 96 25Z" fill="#6B4632"/>
      <g fill="none" stroke="#6B4632" stroke-width="4.5" stroke-linecap="round"><path d="M61 24C54 38 54 50 57 62"/><path d="M78 21C74 40 76 66 82 88"/><path d="M95 27C94 48 98 78 102 108"/></g>
      <g fill="#B08362"><path d="M34 47q5-7 11-6-1 7-7 9Z"/><path d="M27 64q4-8 11-8 0 8-7 10Z"/><path d="M46 33q5-5 9-5-1 6-6 8Z"/></g></g>
      <g class="r-cabeca"><path d="M57 72C54 56 60 45 68 46C77 48 77 64 69 77Z" fill="#C08B68"/><path d="M61 70C60 61 63 54 67 54.5C71 56 70 65 66 73Z" fill="#EBB49C"/>
      <path d="M71 74C62 62 44 62 32 74C24 82 14 89 6 98C2 103 5 109 12 109C28 111 52 112 64 105C75 98 78 84 71 74Z" fill="#DDB287"/><path d="M12 109C28 111 52 112 64 105C75 98 78 84 71 74C70 88 58 98 40 99C26 100 14 101 5 104C6 107 8.5 109 12 109Z" fill="#BE8E63"/>
      <ellipse cx="8" cy="99.5" rx="5" ry="4.2" fill="#4A2F22"/><ellipse cx="42" cy="82" rx="8" ry="8.8" fill="#fff"/><circle cx="45" cy="78.5" r="3.7" fill="#2B1C15"/><path d="M31 74Q36 65 45 67" fill="none" stroke="#6B4632" stroke-width="4" stroke-linecap="round"/>
      <path d="M22 103q6 2 11-2" fill="none" stroke="#6B4632" stroke-width="3" stroke-linecap="round"/></g>
      <path d="M22 60C18 54 14 52 12 47C9 53 8 58 11 61.5C14.5 65 20 65 22 60Z" fill="#6FB5D6" transform="translate(4 2)"/>`,
  },
  {
    id: 'moringa', nome: 'Moringa', bicho: 'Capivara', min: 400, max: 650, style: 'calma', cor: '#9FD0C0',
    texto: 'Calma. Adora trocar peças.',
    art: `<path d="M12 66C10 52 20 46 34 43C46 32 62 25 80 29C98 33 106 48 107 66C108 88 112 104 120 122H46C48 112 45 106 34 105C20 104 11 98 10 86Z" fill="#AD7442"/>
      <path d="M107 66C108 88 112 104 120 122H70C88 112 98 92 98 70C98 52 92 38 80 29C98 33 106 48 107 66Z" fill="#8A572D"/>
      <path d="M12 66C10 52 20 46 33 43.3C40 54 41 88 35 105C20 104 11 98 10 86Z" fill="#7A4925"/>
      <ellipse cx="18" cy="61" rx="3" ry="4.4" transform="rotate(24 18 61)" fill="#3B2112"/><path d="M11 85C19 90 30 90 42 83Q45 80.5 45 77" fill="none" stroke="#3B2112" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M84 40C78 30 83 21 91 23C99 25 101 35 95 42Z" fill="#7A4925"/><path d="M87 36C84 31 86 27 90 28C94 29.5 95 34 92 38Z" fill="#C98F63"/>
      <g class="r-olho"><path d="M54 51Q62 58 71 50" fill="none" stroke="#3B2112" stroke-width="4.2" stroke-linecap="round"/><path d="M52 44Q61 39 72 43" fill="none" stroke="#7A4925" stroke-width="3.6" stroke-linecap="round"/></g>
      <g class="r-laranja"><circle cx="61" cy="17.5" r="12" fill="#F2902B"/><path d="M68.5 8C74 14 74 24 66 28.5C61 31 54 29 51 25C62 26 69 19 68.5 8Z" fill="#CF6D14"/><path d="M61 7Q66-2 77 2Q72 11 61 7Z" fill="#4F8F3A"/></g>
      <path d="M0 108Q12 101 24 107T50 107T78 107T104 107T130 107V122H0Z" fill="#4E9BA8"/><path d="M8 115q8-3 15 0M58 116q9-3 17 0" fill="none" stroke="#BFE4E2" stroke-width="3" stroke-linecap="round"/>`,
  },
  {
    id: 'faisca', nome: 'Faísca', bicho: 'Mico', min: 650, max: 850, style: 'xeque', cor: '#F8DC8C',
    texto: 'Dá xeque sempre que pode. Usa muito a dama.',
    art: `<path d="M34 122C32 106 42 94 58 94C76 94 86 106 86 122Z" fill="#C85A12"/>
      <g class="r-braco"><path d="M76 116C90 108 98 92 98 72" fill="none" stroke="#C85A12" stroke-width="11" stroke-linecap="round"/><path d="M91 70C88 62 90 56 95 56L94 38Q95 33 99 34Q102 35 102 40L102 55C108 55 111 62 108 69C105 76 94 77 91 70Z" fill="#7A4436"/></g>
      <g transform="rotate(-9 52 60)"><path class="r-juba" d="M48 22C40 14 42 4 52-1C52 6 57 9 64 4C64 9 66 12 74 9C72 15 74 19 84 19C80 24 82 29 93 33C86 36 85 41 96 49C88 51 86 56 94 66C86 66 82 71 86 82C78 79 73 83 72 94C66 90 60 95 56 106C52 98 45 95 35 102C36 92 31 87 19 90C24 82 21 76 8 76C15 70 15 64 4 57C13 55 15 48 8 39C17 40 21 35 18 24C26 28 32 25 33 14C38 21 42 24 48 22Z" fill="#EE8420"/>
      <path d="M94 66C86 66 82 71 86 82C78 79 73 83 72 94C66 90 60 95 56 106C52 98 45 95 35 102C36 92 31 87 19 90C24 82 21 76 8 76C15 70 16 66 11 61C22 78 40 88 56 85C72 82 82 68 82 46C88 50 88 58 94 66Z" fill="#C85A12"/>
      <path d="M50 38C56 28 74 30 76 46C78 58 72 66 69 74C64 85 42 86 35 75C31 68 26 60 27 48C28 32 44 27 50 38Z" fill="#8A5142"/><path d="M33 68C36 60 44 58 52 60C60 58 67 60 71 67C68 82 62 86 52 86C42 86 36 80 33 68Z" fill="#D79C80"/>
      <circle cx="40" cy="49" r="9.5" fill="#fff"/><circle cx="64" cy="48" r="8" fill="#fff"/><circle cx="43" cy="49.5" r="4.6" fill="#24130E"/><circle cx="66" cy="48.5" r="4.2" fill="#24130E"/>
      <path d="M29 38Q37 32 46 38" fill="none" stroke="#4B261C" stroke-width="4.5" stroke-linecap="round"/><path d="M56 32Q65 24 74 33" fill="none" stroke="#4B261C" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M50 61l4 0-2 3Z" fill="#24130E" stroke="#24130E" stroke-width="2.5" stroke-linejoin="round"/><path d="M38 68Q53 73 69 65Q68 81 54 82Q41 82 38 68Z" fill="#5E1717"/><path d="M39.5 69Q53 73 68 66L67 71Q54 77 41 73.5Z" fill="#fff"/></g>`,
  },
  {
    id: 'bicudo', nome: 'Bicudo', bicho: 'Tucano', min: 850, max: 1100, style: 'bispo', cor: '#F2C6B4',
    texto: 'Ama os bispos e ataca de longe.',
    art: `<path d="M52 122C50 104 52 88 58 78L104 60C116 80 120 100 120 122Z" fill="#1E2A2E"/><path d="M100 44l16-7-9 13 13 0-13 9Z" fill="#1E2A2E"/>
      <path d="M54 66C54 44 68 32 84 34C102 36 110 52 107 70C104 88 90 96 76 94C62 92 54 82 54 66Z" fill="#1E2A2E"/>
      <path d="M58 62C60 52 70 48 78 52C88 57 90 72 84 86C80 97 72 104 66 107C56 96 54 78 58 62Z" fill="#FFF6E3"/><path d="M84 86C80 97 72 104 66 107C61 101 58 95 57 88C66 94 76 93 84 86Z" fill="#F1C24A"/>
      <g class="r-bico"><path d="M70 60C60 34 36 14 14 20C2 24 0 38 6 48C10 52 13 48 15 46C28 44 46 58 58 76C66 76 72 70 70 60Z" fill="#F08A24"/><path d="M70 60C60 34 36 14 14 20C8 22 4.5 26.5 3.5 32C22 24 48 40 66 71C69.5 68 71 64.5 70 60Z" fill="#FFC74A"/><path d="M14 20C2 24 0 38 6 48C10 52 13 48 15 46C17 38 19 28 20.5 19.3C18 19 16 19.4 14 20Z" fill="#1E2A2E"/></g>
      <g class="r-olho"><circle cx="82" cy="58" r="10.5" fill="#3D8FC4"/><circle cx="80.5" cy="59.5" r="5.2" fill="#14191B"/><circle cx="78.7" cy="57.7" r="1.7" fill="#fff"/><path d="M71 56C72 46 90 44 93 56Z" fill="#1E2A2E"/><path d="M70 55.5L94 56.5" stroke="#3D5057" stroke-width="3" stroke-linecap="round"/></g>`,
  },
  {
    id: 'jurema', nome: 'Jurema', bicho: 'Onça', min: 1100, max: 1400, style: 'caca', cor: '#D4674A',
    texto: 'Caça o seu rei. Cuidado com ele.',
    art: `<path d="M56 60C70 24 104 14 124 30V122H60Z" fill="#C67F22"/><g fill="#4A2A18"><path d="M86 34q8-6 14 1-6 5-14-1ZM106 44q8-3 11 5-8 3-11-5ZM102 26q6-4 11 0-4 5-11 0ZM112 62q7-2 10 5-7 3-10-5Z"/></g>
      <g transform="rotate(-7 54 74)"><path d="M16 46C8 32 14 22 26 22C36 22 42 30 42 40Z" fill="#EDA83B"/><path d="M20 42C16 34 19 28 26 29C32 30 35 35 35 40Z" fill="#4A2A18"/><path d="M70 38C70 28 78 21 87 23L86 31L95 29C98 36 96 46 90 52Z" fill="#C67F22"/><path d="M76 38C77 33 80 30 84 31L86 37L90 37C90 41 89 45 86 48Z" fill="#4A2A18"/>
      <path d="M10 70C10 48 30 34 54 34C80 34 98 48 98 70C98 86 90 98 78 105C62 113 40 112 28 104C16 96 10 84 10 70Z" fill="#EDA83B"/><path d="M98 70C98 86 90 98 78 105C70 109 61 111 52 111C74 100 84 78 76 39C90 45 98 56 98 70Z" fill="#CF8B27"/>
      <path d="M26 88C26 76 36 70 46 74C57 69 69 76 68 90C67 104 58 111 47 111C35 111 26 101 26 88Z" fill="#FFEBCB"/>
      <g fill="#4A2A18"><path d="M40 40q6-5 10 0-4 6-10 0ZM58 38q7-3 10 3-6 4-10-3ZM48 50q5-4 9 0-4 5-9 0ZM16 60q-1-8 5-10 3 7-5 10ZM13 80q2-7 7-5 0 8-7 5ZM84 54q8 0 8 8-8 0-8-8ZM86 74q7-3 9 3-5 6-9-3ZM76 88q7-4 10 1-5 7-10-1ZM74 46q5-3 9 1-4 5-9-1Z"/></g>
      <path d="M21 61C29 58 39 61 43 69C36 74 24 72 21 61Z" fill="#D6EE8E"/><path d="M86 60C78 57 67 61 62 69C69 74 82 71 86 60Z" fill="#D6EE8E"/><ellipse cx="34" cy="66" rx="3" ry="4.2" fill="#1F120A"/><ellipse cx="71" cy="65.5" rx="3" ry="4.2" fill="#1F120A"/>
      <path d="M17 58C27 54 39 57 45 67M90 57C80 53 67 56 60 67" fill="none" stroke="#4A2A18" stroke-width="5" stroke-linecap="round"/>
      <path d="M38 79C43 75.5 51 75.5 55 79C54 85 50 87 47 88C43 87 39 84 38 79Z" fill="#A34A3A"/><path d="M47 88V93C42 98 36 97 32 93M47 93C54 100 64 97 69 88" fill="none" stroke="#4A2A18" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M57 96.5L60 104L64 94.5Z" fill="#fff"/></g>
      <g class="r-folha"><path d="M124 88C98 90 78 100 66 122H124Z" fill="#2E6644"/><path d="M-4 104C8 102 20 108 26 122H-4Z" fill="#3D7F56"/><path d="M122 93C104 98 90 108 82 122" fill="none" stroke="#1F4A31" stroke-width="3" stroke-linecap="round"/></g>`,
  },
  {
    id: 'tito', nome: 'Seu Tito', bicho: 'Jabuti', min: 1400, max: 3000, style: '', cor: '#BCD8D8',
    texto: 'Sem pressa. Pune qualquer descuido.',
    art: `<path d="M48 122C48 88 72 62 102 62C114 62 122 66 126 72V122Z" fill="#5F4020"/><path d="M48 122C48 116 48.8 110 50.5 104C74 110 104 110 126 104V122Z" fill="#46300F"/><g fill="#D79A34"><path d="M74 84l12-9 12 6-1 14-14 5-10-6Z"/><path d="M108 74l12-1v18l-12-3Z"/><path d="M60 98l8 3 1 12-13 0Z"/></g>
      <path d="M7 44C7 24 26 10 47 13C67 16 77 31 75 49C74 64 80 78 94 90C92 106 78 118 58 120C57 102 52 88 44 79C26 82 9 71 5 57C4 52 6 48 7 44Z" fill="#A2AF5B"/><path d="M47 13C67 16 77 31 75 49C74 64 80 78 94 90C92 106 78 118 58 120C73 108 77 100 69 86C58 68 66 36 47 13Z" fill="#7D8B3E"/>
      <path d="M50 90q9 0 15-6M55 100q9 0 15-7M58 110q10-1 15-8" fill="none" stroke="#66732E" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M6 57C15 66 32 68 47 60Q51 57.5 51 53" fill="none" stroke="#4B5520" stroke-width="3.8" stroke-linecap="round"/><path d="M10 47.500l1.8 1" stroke="#4B5520" stroke-width="3.6" stroke-linecap="round"/>
      <g class="r-olho"><ellipse cx="40" cy="39" rx="9" ry="8.5" fill="#fff"/><circle cx="36.5" cy="38" r="4.2" fill="#22260F"/><circle cx="35.2" cy="36.5" r="1.4" fill="#fff"/><path d="M30 37C31 27 48 26 50 38Z" fill="#8E9B49"/></g>
      <path d="M14 44Q14 57 25 57Q37 57 37 45Z" fill="#E7F2F2" fill-opacity=".75" stroke="#2C2A1C" stroke-width="3" stroke-linejoin="round"/><path d="M37 46L66 40" stroke="#2C2A1C" stroke-width="3" stroke-linecap="round"/>
      <path d="M24 28C26 18 36 17 42 21C49 18 57 24 57 33C50 29 45 31 41 29.500C36 33 29 33 24 28Z" fill="#FBF7EA"/>
      <path d="M62 114L45 104V125ZM62 114L83 101V125Z" fill="#B23A2C"/><rect x="57" y="107" width="11" height="13" rx="4" fill="#8A2519"/>`,
  },
];

export const rivalFor = (elo) => RIVAIS.find((r) => elo < r.max) || RIVAIS.at(-1);
export const rivalById = (id, elo = 500) => RIVAIS.find((r) => r.id === id) || rivalFor(elo);
export const rosto = (r) => svg(`<svg class="rival-face" viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="120" height="120" fill="${r.cor}"/>${r.art}</svg>`);
