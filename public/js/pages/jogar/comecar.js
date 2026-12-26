// Tela de começar: rival, força, ajuda, tempo e cor.
import { store } from '../../core/store.js';
import { h, fill } from '../../core/ui.js';
import { icon, sagaz } from '../../core/icons.js';
import { pieceSvg } from '../../core/pieces.js';
import { RIVAIS, rivalFor, rivalById, rosto } from './rivais.js';
import { TEMPOS } from './relogio.js';

const MIN = RIVAIS[0].min;
const MAX = RIVAIS.at(-1).max;
const round50 = (n) => Math.min(MAX, Math.max(MIN, Math.round(n / 50) * 50));

export const MODOS = {
  guiado: { nome: 'Guiado', texto: 'Antes do seu lance, a Sagaz pergunta o que o rival quer.' },
  aviso: { nome: 'Aviso', texto: 'A Sagaz só fala quando seu lance perde muito.' },
  livre: { nome: 'Livre', texto: 'Silêncio até o fim. Sem dica e sem voltar lance.' },
};

export const newPick = () => {
  const s = store.get();
  const elo = round50(s.elo.play);
  return { elo, rival: rivalFor(elo).id, color: 'w', time: TEMPOS[s.prefs.clock] ? s.prefs.clock : 'livre' };
};

// pick muda no lugar. on: { start, resume, flip }
export function drawStart(panel, pick, current, on) {
  const draw = () => {
    const { prefs, elo } = store.get();
    const mode = MODOS[prefs.coach] ? prefs.coach : 'guiado';
    const setElo = (n) => { pick.elo = round50(n); pick.rival = rivalFor(pick.elo).id; draw(); };
    const r = rivalById(pick.rival, pick.elo);
    const label = h('b.big', {}, pick.elo);
    const range = h('input', { type: 'range', min: String(r.min), max: String(r.max), step: '50', 'aria-label': 'Elo do rival', oninput: (e) => { pick.elo = Number(e.target.value); label.textContent = pick.elo; } });
    range.value = String(pick.elo);
    const seg = (name, items, value, set) => h('div.seg', { role: 'group', 'aria-label': name }, items.map(([v, ...kids]) => h('button', { 'aria-pressed': String(value === v), onclick: () => { set(v); draw(); } }, kids)));
    const focus = panel.contains(document.activeElement) ? document.activeElement.textContent : null;
    fill(panel,
      current && h('section.card.saved', {}, h('b', {}, `Partida aberta contra ${rivalById(current.rival, current.elo).nome}`), h('p.muted', {}, 'Ela parou onde você saiu.'), h('button.btn.primary', { onclick: on.resume }, 'Continuar partida')),
      h('div.coach-row', {}, sagaz('normal'), h('div.bubble', {}, h('b', {}, 'Escolha seu rival'), h('p', {}, `Seu Elo de treino é ${elo.play}.`))),
      h('div.rivals', { role: 'group', 'aria-label': 'Rivais' }, RIVAIS.map((x) => h('button.rival', {
        'aria-pressed': String(x.id === r.id), onclick: () => { pick.rival = x.id; pick.elo = Math.min(x.max, Math.max(x.min, round50(elo.play))); draw(); },
      }, rosto(x), h('b', {}, x.nome), h('small', {}, `${x.min} a ${x.max}`)))),
      h('div.field', {}, h('p', {}, h('b', {}, `${r.nome}, ${r.bicho.toLowerCase()}. `), r.texto),
        h('div.force', {}, h('span.muted', {}, 'Elo'), label, range),
        h('div.row.quick', {}, [['Mais fácil', -150], ['Meu nível', 0], ['Desafio', 200]].map(([t, d]) => h('button.btn.small', { onclick: () => setElo(elo.play + d) }, t)))),
      h('div.field', {}, h('span', {}, 'Ajuda'), seg('Ajuda', Object.entries(MODOS).map(([id, m]) => [id, m.nome]), mode, (v) => store.update((s) => { s.prefs.coach = v; })),
        h('p.muted.note', {}, MODOS[mode].texto, mode !== 'livre' && ' Dica ou lance voltado: 1 ou 2 valem metade do Elo. Com 3, a partida não conta.'),
        h('p.muted.note', {}, matchMedia('(pointer: coarse)').matches ? 'Setas: segure uma casa e arraste.' : 'Setas: arraste com o botão direito.', ' Verde é o seu plano, vermelha é o do rival.')),
      h('div.field', {}, h('span', {}, 'Tempo'), seg('Tempo', Object.entries(TEMPOS).map(([id, t]) => [id, t.nome]), pick.time, (v) => { pick.time = v; store.update((s) => { s.prefs.clock = v; }); })),
      h('div.field', {}, h('span', {}, 'Sua cor'), seg('Sua cor', [['w', pieceSvg('wk', prefs.pieces), 'Brancas'], ['r', icon('girar'), 'Sorteio'], ['b', pieceSvg('bk', prefs.pieces), 'Pretas']], pick.color, (v) => { pick.color = v; on.flip(v === 'b' ? 'b' : 'w'); })),
      h('button.btn.primary.wide.go', { onclick: on.start }, 'Começar partida'));
    if (focus) [...panel.querySelectorAll('button')].find((b) => b.textContent === focus)?.focus({ preventScroll: true });
  };
  draw();
}
