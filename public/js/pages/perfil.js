// Perfil. Abas: resumo, avatar, estilo, conquistas. #/perfil/<aba>
import { store } from '../core/store.js';
import { levelInfo, liveStreak, rankFor, RANKS, dayKey } from '../core/progress.js';
import { h, svg, fill, bar } from '../core/ui.js';
import { icon } from '../core/icons.js';
import { glyph } from '../core/pieces.js';
import { avatarSvg, cleanAvatar, COLORS, PARTS, colorOf } from '../core/avatar.js';
import { BADGES, badgeState, medal } from '../core/badges.js';
import { mountStyle, pick, repaint } from './ajustes.js';

const TABS = { resumo: 'Resumo', avatar: 'Avatar', estilo: 'Peças', conquistas: 'Conquistas' };
const fmtDay = (iso) => new Date(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '');
const signed = (n) => `${n > 0 ? '+' : ''}${n}`;

// ---- contas ----

// Pontos do gráfico, do mais velho ao mais novo. Só partida com Elo gravado.
export function eloPoints(games) {
  const ok = games.filter((g) => Number.isFinite(g.eloBefore) && Number.isFinite(g.eloAfter)).reverse();
  if (!ok.length) return [];
  return [{ elo: ok[0].eloBefore, game: null }, ...ok.map((g) => ({ elo: g.eloAfter, game: g }))];
}

export function resultsByColor(games) {
  const out = { w: { win: 0, draw: 0, loss: 0 }, b: { win: 0, draw: 0, loss: 0 } };
  for (const g of games) if (out[g.me]) out[g.me][g.score === 1 ? 'win' : g.score === 0.5 ? 'draw' : 'loss'] += 1;
  return out;
}

// Dias com treino ou partida, pelo que está gravado. Conjunto de 'AAAA-MM-DD'.
export function activeDays(s) {
  const days = new Set();
  const add = (iso) => { const d = new Date(iso); if (iso && !Number.isNaN(+d)) days.add(dayKey(d)); };
  s.games.forEach((g) => add(g.at));
  Object.values(s.lessons).forEach((l) => add(l?.doneAt));
  Object.values(s.puzzles).forEach((p) => add(p?.at));
  if (s.streak.last) {
    const [y, m, d] = s.streak.last.split('-').map(Number);
    for (let i = 0; i < Math.min(s.streak.count, 3700); i += 1) days.add(dayKey(new Date(y, m - 1, d - i)));
  }
  return days;
}

// ---- tela ----

export default function mount(el, { params }) {
  const tab = Object.hasOwn(TABS, params[0] || '') ? params[0] : 'resumo';
  const offs = [];
  const live = (host, draw) => { const run = () => draw(host); run(); offs.push(store.on(run)); return host; };

  el.append(hero(live),
    h('nav.tabs', { 'aria-label': 'Partes do perfil' }, Object.entries(TABS).map(([id, t]) =>
      h('a', { href: `#/perfil/${id}`, 'aria-current': id === tab ? 'page' : null }, t))));

  if (tab === 'avatar') el.append(live(h('section.card'), drawEditor));
  else if (tab === 'conquistas') el.append(live(h('section.card'), drawBadges));
  else if (tab === 'estilo') {
    const host = h('section.card.style');
    el.append(host);
    offs.push(mountStyle(host));
  } else {
    el.append(live(h('div.nums'), drawNums), live(h('section.card'), drawLadder), calendar(live), chartCard(live, offs),
      live(h('section.card'), drawColors), live(h('section.card'), drawMedals), gamesCard(live));
  }
  return () => offs.forEach((f) => f());
}

// Campos ficam fixos. Só o resto redesenha, para não perder o que a pessoa digita.
function hero(live) {
  const s = store.get();
  const field = (cls, key, props, empty) => h(`input.${cls}`, {
    ...props, value: s.profile[key] || '',
    onchange: (e) => { const v = e.target.value.trim() || empty; e.target.value = v; store.update((d) => { d.profile[key] = v; }); },
    onkeydown: (e) => { if (e.key === 'Enter') e.target.blur(); },
  });
  return h('section.card.me', {},
    live(h('a.avatar', { href: '#/perfil/avatar', 'aria-label': 'Montar avatar' }), (x) => fill(x, avatarSvg(store.get().profile.avatar))),
    h('div.grow.me-text', {},
      field('name', 'name', { maxlength: '24', 'aria-label': 'Seu nome' }, 'Jogador'),
      field('bio', 'bio', { maxlength: '60', 'aria-label': 'Sua frase', placeholder: 'Escreva uma frase curta' }, '')),
    live(h('div.me-xp'), (x) => {
      const now = store.get();
      const lv = levelInfo(now.xp);
      fill(x, h('div.me-line', {}, h('b', {}, `Nível ${lv.level}`), h('span.muted', {}, `${rankFor(now.elo.play).name}, ${now.xp} XP no total`)),
        h('div.big-bar', {}, bar(lv.pct, { color: 'var(--gold)', label: 'XP do nível' })),
        h('small.muted', {}, `${lv.into} de ${lv.need} XP. Faltam ${lv.need - lv.into} para o nível ${lv.level + 1}.`));
    }));
}

function drawNums(x) {
  const s = store.get();
  const box = (v, t) => h('div.num', {}, h('b', {}, v), h('span', {}, t));
  const wins = s.games.filter((g) => g.score === 1).length;
  fill(x, box(s.elo.play, 'Elo de treino, contra a IA'), box(s.elo.online ?? '–', s.elo.online == null ? 'Elo online, em breve' : 'Elo online, contra pessoas'), box(s.elo.puzzle, 'Nível de puzzle'), box(s.games.length ? `${Math.round((wins / s.games.length) * 100)}%` : '0', s.games.length ? 'de vitórias' : 'partidas'));
}

function drawLadder(x) {
  const elo = store.get().elo.play;
  const rank = rankFor(elo);
  const next = RANKS[RANKS.indexOf(rank) + 1];
  fill(x, h('h3', {}, 'Escada de Peão a Rei'),
    h('ol.ranks', {}, RANKS.map((r) => h('li', { class: `k-${r.id} ${r === rank ? 'now' : elo >= r.min ? 'done' : 'far'}`, 'aria-current': r === rank ? 'step' : null },
      h('span.tile.small', {}, glyph(r.piece)), h('b', {}, r.name), h('small.muted', {}, r.min ? `${r.min}+` : 'Começo')))),
    next && bar((elo - rank.min) / (next.min - rank.min), { color: 'var(--brand)', label: `Caminho até ${next.name}` }),
    h('p.muted', {}, next ? `Você está em ${rank.name}. Faltam ${next.min - elo} de Elo de treino para ${next.name}.` : 'Você é Rei. Topo da escada.'));
}

function calendar(live) {
  let shift = 0; // meses para trás
  const host = h('section.card');
  const draw = () => {
    const s = store.get();
    const now = new Date();
    const first = new Date(now.getFullYear(), now.getMonth() - shift, 1);
    const total = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const on = activeDays(s);
    const cells = Array.from({ length: total }, (_, i) => {
      const day = new Date(first.getFullYear(), first.getMonth(), i + 1);
      const key = dayKey(day);
      const hit = on.has(key);
      return h('li', { class: `${hit ? 'on' : ''} ${key === dayKey() ? 'today' : ''} ${day > now ? 'later' : ''}`, 'aria-label': `Dia ${i + 1}${hit ? ', treinou' : ''}`, style: i ? {} : { 'grid-column-start': String(first.getDay() + 1) } }, i + 1);
    });
    const count = cells.filter((c) => c.classList.contains('on')).length;
    const days = liveStreak(s.streak);
    const move = (d) => () => { shift += d; draw(); };
    const oldest = [...on].sort()[0] || dayKey();
    repaint(host,
      h('div.cal-top', {}, h('div.streak', { class: days ? '' : 'off' }, icon('fogo'), h('b', {}, days), h('span', {}, days === 1 ? 'dia seguido' : 'dias seguidos')),
        h('span.muted', {}, `Recorde: ${s.streak.best || 0}`)),
      h('div.cal-head', {},
        h('button.btn.small', { 'data-k': 'prev', 'aria-label': 'Mês anterior', disabled: dayKey(first) <= oldest, onclick: move(1) }, '‹'),
        h('b', {}, first.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })),
        h('button.btn.small', { 'data-k': 'next', 'aria-label': 'Mês seguinte', disabled: shift === 0, onclick: move(-1) }, '›')),
      h('div.cal-week', { 'aria-hidden': 'true' }, [...'DSTQQSS'].map((d) => h('span', {}, d))),
      h('ol.cal', {}, cells),
      h('p.muted', {}, count ? `${count} ${count === 1 ? 'dia' : 'dias'} com treino ou partida neste mês.` : 'Nenhum treino ou partida neste mês.'));
  };
  return live(host, draw);
}

// Linha de Elo. Uma série só, com mira ao passar o mouse, tocar ou usar setas.
const FEW = 3;
function chartCard(live, offs) {
  const plot = h('div.elo-plot');
  const note = h('p.muted', { 'aria-live': 'polite' });
  const card = h('section.card', {}, h('h3', {}, 'Elo de treino'), plot, note);
  const draw = () => {
    const pts = eloPoints(store.get().games);
    const n = Math.max(0, pts.length - 1);
    if (n < FEW) {
      fill(plot, h('div.elo-empty', {}, icon('pulso'), h('b', {}, n ? 'Poucas partidas para um gráfico' : 'Sem partidas ainda'),
        h('span.muted', {}, `${n ? `Você tem ${n}. ` : ''}O gráfico aparece com ${FEW} partidas.`)));
      note.textContent = '';
      return;
    }
    const W = Math.max(240, plot.clientWidth || 560);
    const H = 220;
    const [l, r, t, b] = [44, 16, 14, 26];
    const lo0 = Math.min(...pts.map((p) => p.elo));
    const hi0 = Math.max(...pts.map((p) => p.elo));
    const step = [20, 50, 100, 200, 500].find((v) => (hi0 - lo0) / v <= 4) || 1000;
    const lo = Math.floor(lo0 / step) * step;
    const hi = Math.max(lo + step, Math.ceil(hi0 / step) * step);
    const X = (i) => l + (i / n) * (W - l - r);
    const Y = (v) => t + (1 - (v - lo) / (hi - lo)) * (H - t - b);
    const ticks = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step);
    const path = pts.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(p.elo).toFixed(1)}`).join('');
    // Só número nosso entra aqui.
    const chart = svg(`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
      ${ticks.map((v) => `<line class="grid" x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${l - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
      <path class="area" d="${path}L${X(n)} ${H - b}L${X(0)} ${H - b}Z"/><path class="line" d="${path}"/>
      <line class="cross" y1="${t}" y2="${H - b}"/><circle class="pt" r="5" cx="${X(n)}" cy="${Y(pts[n].elo)}"/></svg>`);
    const ends = h('div.elo-ends', {}, h('span', {}, fmtDay(pts[1].game.at)), h('span', {}, fmtDay(pts[n].game.at)));
    const tip = h('div.elo-tip', { hidden: true });
    const box = h('div.elo-box', { tabindex: '0', role: 'slider', 'aria-label': 'Elo depois de cada partida', 'aria-valuemin': '0', 'aria-valuemax': String(n) }, chart, tip);
    let at = n;
    const text = (i) => {
      const g = pts[i].game;
      return g ? `${fmtDay(g.at)}, contra ${Number(g.botElo) || '?'}: ${signed(g.eloAfter - g.eloBefore)}` : 'Antes da primeira partida';
    };
    const show = (i, open = true) => {
      at = Math.max(0, Math.min(n, i));
      const [x, y] = [X(at), Y(pts[at].elo)];
      chart.querySelector('.pt').setAttribute('cx', x);
      chart.querySelector('.pt').setAttribute('cy', y);
      const cross = chart.querySelector('.cross');
      cross.setAttribute('x1', x);
      cross.setAttribute('x2', x);
      cross.classList.toggle('on', open);
      tip.hidden = !open;
      fill(tip, h('b', {}, pts[at].elo), h('span', {}, text(at)));
      tip.style.left = `${Math.max(86, Math.min(W - 86, x))}px`;
      tip.style.top = `${y > 84 ? y - 12 : y + 14}px`;
      tip.classList.toggle('under', y <= 84);
      box.setAttribute('aria-valuenow', String(at));
      box.setAttribute('aria-valuetext', `Elo ${pts[at].elo}. ${text(at)}`);
    };
    const near = (e) => show(Math.round(((e.clientX - box.getBoundingClientRect().left - l) / (W - l - r)) * n));
    box.addEventListener('pointermove', near);
    box.addEventListener('pointerdown', near);
    box.addEventListener('pointerleave', () => show(n, false));
    box.addEventListener('focus', () => show(at));
    box.addEventListener('blur', () => show(n, false));
    box.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: -1, ArrowRight: 1, Home: -n, End: n }[e.key];
      if (d) { e.preventDefault(); show(at + d); }
    });
    fill(plot, box, ends);
    show(n, false);
    const diff = pts[n].elo - pts[0].elo;
    note.textContent = `${pts[n].elo} agora. ${diff ? `${signed(diff)} em ${n} partidas.` : `Igual ao começo, em ${n} partidas.`} Maior: ${hi0}.`;
  };
  live(card, draw);
  let width = 0;
  const ro = new ResizeObserver(() => { if (plot.clientWidth !== width) { width = plot.clientWidth; draw(); } });
  ro.observe(plot);
  offs.push(() => ro.disconnect());
  return card;
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
function drawColors(x) {
  const res = resultsByColor(store.get().games);
  const row = (name, r) => {
    const total = r.win + r.draw + r.loss;
    return h('div.wdl', {}, h('div.wdl-top', {}, h('b', {}, name), h('span.muted', {}, plural(total, 'partida', 'partidas'))),
      h('div.wdl-bar', { 'aria-hidden': 'true' }, ['win', 'draw', 'loss'].map((k) => r[k] > 0 && h('i', { class: k, style: { 'flex-grow': String(r[k]) } }))),
      h('div.wdl-key', {}, [['win', plural(r.win, 'vitória', 'vitórias')], ['draw', plural(r.draw, 'empate', 'empates')], ['loss', plural(r.loss, 'derrota', 'derrotas')]].map(([k, t]) => h('span', {}, h('span.dot', { class: k }), t))));
  };
  fill(x, h('h3', {}, 'Resultado por cor'), row('De brancas', res.w), row('De pretas', res.b));
}

function drawMedals(x) {
  const s = store.get();
  const got = BADGES.filter((b) => badgeState(b, s).done).sort((a, b) => String(s.badges[b.id] || '').localeCompare(String(s.badges[a.id] || '')));
  fill(x, h('div.head-row', {}, h('h3', {}, 'Conquistas'), h('a', { href: '#/perfil/conquistas' }, `${got.length} de ${BADGES.length}, ver todas`)),
    got.length ? h('div.medal-row', {}, got.slice(0, 5).map((b) => h('figure', {}, medal(b), h('figcaption', {}, b.name)))) : h('p.muted', {}, 'Nenhuma ainda. A primeira vem ao terminar uma partida.'));
}

function gamesCard(live) {
  let max = 10;
  const host = h('section.card');
  const draw = () => {
    const { games } = store.get();
    repaint(host, h('h3', {}, 'Partidas'),
      games.length ? h('ul.games', {}, games.slice(0, max).map((g) => {
        const diff = g.eloAfter - g.eloBefore;
        const word = g.score === 1 ? 'Vitória' : g.score ? 'Empate' : 'Derrota';
        return h('li', {}, h('a.game', { href: `#/jogar/revisao/${encodeURIComponent(g.id)}` },
          h('span.dot', { class: g.score === 1 ? 'win' : g.score ? 'draw' : 'loss' }),
          h('div.grow', {}, h('b', {}, `${g.rivalName || "Sagaz"} ${g.botElo}`), h('small.muted', {}, `${new Date(g.at).toLocaleDateString('pt-BR')}, de ${g.me === 'b' ? 'pretas' : 'brancas'}`)),
          h('span', {}, word),
          Number.isFinite(diff) && h('b.diff', { class: diff >= 0 ? 'up' : 'down' }, signed(diff)),
          h('span.sr', {}, 'Rever partida')));
      })) : h('p.muted', {}, 'Nenhuma partida ainda.'),
      games.length > max && h('button.btn', { 'data-k': 'more', onclick: () => { max += 20; draw(); } }, 'Mostrar mais'));
  };
  return live(host, draw);
}

function drawEditor(x) {
  const now = cleanAvatar(store.get().profile.avatar);
  const set = (k, v) => () => store.update((s) => { s.profile.avatar = { ...cleanAvatar(s.profile.avatar), [k]: v }; });
  const row = (title, k, items) => [h('h3', {}, title), h('div.picks', {}, items.map(([v, name, need]) => pick({
    key: `${k}-${v}`, name, need, on: now[k] === v, set: set(k, v), art: h('span.pick-ava', {}, avatarSvg({ ...now, [k]: v })),
  })))];
  const of = (o) => Object.entries(o).map(([v, i]) => [v, i.name, i.need]);
  repaint(x,
    row('Peça', 'piece', [['p', 'Peão'], ['n', 'Cavalo'], ['b', 'Bispo'], ['r', 'Torre'], ['q', 'Dama'], ['k', 'Rei']]),
    row('Cor da peça', 'tint', of(PARTS.tint)),
    h('h3', {}, 'Cor do fundo'),
    h('div.swatches', {}, Object.entries(COLORS).map(([c, name]) => h('button', { 'data-k': `c-${c}`, 'aria-label': name, title: name, 'aria-pressed': String(now.color === c), style: { background: colorOf(c) }, onclick: set('color', c) }))),
    row('Desenho do fundo', 'back', of(PARTS.back)),
    row('Moldura', 'frame', of(PARTS.frame)),
    row('Acessório', 'extra', of(PARTS.extra)));
}

function drawBadges(x) {
  const s = store.get();
  const all = BADGES.map((b) => [b, badgeState(b, s)]);
  const got = all.filter(([, st]) => st.done).length;
  fill(x, h('div.head-row', {}, h('h3', {}, 'Conquistas'), h('b', {}, `${got} de ${all.length}`)),
    h('ul.badges', {}, all.sort((a, b) => b[1].done - a[1].done || b[1].pct - a[1].pct).map(([b, st]) => h('li', { class: st.done ? 'done' : '' },
      medal(b, st.done),
      h('div.grow', {}, h('b', {}, b.name), h('small.muted', {}, b.desc),
        st.done ? h('small.got', {}, st.at ? `Ganhou em ${new Date(st.at).toLocaleDateString('pt-BR')}` : 'Ganhou')
          : h('div.badge-bar', {}, bar(st.pct, { color: 'var(--gold)', label: `Progresso de ${b.name}` }), h('small', {}, `${st.now}/${st.goal}`)))))));
}
