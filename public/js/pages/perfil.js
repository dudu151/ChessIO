// Perfil. Base: nome, nível, números e partidas.
import { store } from '../core/store.js';
import { levelInfo, liveStreak, rankFor } from '../core/progress.js';
import { h, fill, bar } from '../core/ui.js';
import { glyph } from '../core/pieces.js';

export default function mount(el) {
  const draw = () => {
    const s = store.get();
    const lv = levelInfo(s.xp);
    const wins = s.games.filter((g) => g.score === 1).length;
    const box = (v, t) => h('div.num', {}, h('b', {}, v), h('span', {}, t));
    fill(el,
      h('section.card.me', {},
        h('span.avatar', { style: { background: s.profile.avatar.color } }, glyph(s.profile.avatar.piece)),
        h('div.grow', {},
          h('input.name', { value: s.profile.name, maxlength: '24', 'aria-label': 'Seu nome', onchange: (e) => store.update((d) => { d.profile.name = e.target.value.trim() || 'Jogador'; }) }),
          h('p.muted', {}, `${rankFor(s.elo.play).name}, nível ${lv.level}`),
          bar(lv.pct, { color: 'var(--gold)', label: 'XP do nível' }),
          h('small.muted', {}, `${lv.into} de ${lv.need} XP para o nível ${lv.level + 1}`))),
      h('div.nums', {}, box(s.elo.play, 'Elo de partida'), box(s.elo.puzzle, 'Elo de puzzle'), box(liveStreak(s.streak), 'dias seguidos'), box(s.xp, 'XP total'), box(s.games.length, 'partidas'), box(wins, 'vitórias')),
      h('section.card', {}, h('h3', {}, 'Partidas'),
        s.games.length ? h('ul.games', {}, s.games.slice(0, 20).map((g) => h('li', {},
          h('span.dot', { class: g.score === 1 ? 'win' : g.score ? 'draw' : 'loss' }),
          h('div.grow', {}, h('b', {}, `Galope ${g.botElo}`), h('small.muted', {}, new Date(g.at).toLocaleDateString('pt-BR'))),
          h('span', {}, g.score === 1 ? 'Vitória' : g.score ? 'Empate' : 'Derrota'),
          h('b', { class: g.eloAfter >= g.eloBefore ? 'up' : 'down' }, `${g.eloAfter >= g.eloBefore ? '+' : ''}${g.eloAfter - g.eloBefore}`))))
          : h('p.muted', {}, 'Nenhuma partida ainda.')));
  };
  draw();
  return store.on(draw);
}
