// Guia de mates: padrão, passo a passo e treino.
import { Chess } from '../../vendor/chess.js';
import { store } from '../core/store.js';
import { addXp } from '../core/progress.js';
import { h, fill } from '../core/ui.js';
import { icon, sagaz } from '../core/icons.js';
import { cena } from '../core/cenario.js';
import { Board } from '../core/board.js';
import { whenNear } from '../core/perto.js';
import { getEngine } from '../core/engine.js';
import { play } from '../core/sound.js';
import { marca } from '../core/glossario.js';
import { MATES, LEVELS, mateById } from '../data/mates.js';
import { unpack } from '../data/puzzles/bank.js';
import { Solver, parts } from '../data/puzzles/solver.js';

const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
const doneOf = (id) => store.get().mates?.[id]?.done || [];
const NEED = (m) => (m.kind === 'final' ? 1 : m.train.length); // treinos para fechar o mate
const isDone = (m) => doneOf(m.id).length >= NEED(m);
const say = (mood, title, ...text) => marca(h('div.coach-row', {}, sagaz(mood), h('div.bubble', { 'aria-live': 'polite' }, h('b', {}, title), text)));

// Treino novo dá XP uma vez. Fechar o mate dá um extra.
function win(m, key, xp) {
  const had = isDone(m);
  const old = doneOf(m.id).includes(key);
  if (!old) {
    store.update((s) => {
      s.mates ??= {};
      s.mates[m.id] ??= { done: [] };
      s.mates[m.id].done.push(key);
      s.mates[m.id].at = new Date().toISOString();
    });
  }
  addXp((old ? 1 : xp) + (!had && isDone(m) ? 8 : 0), 'Mates');
}

export default function mount(el, { params }) {
  const m = mateById(params[0]);
  return m ? detail(el, m) : list(el);
}

function list(el) {
  const boards = [];
  const got = MATES.filter(isDone).length;
  const card = (m) => {
    const box = h('div.mt-mini', { inert: true, 'aria-hidden': 'true', 'data-board': store.get().prefs.board });
    whenNear(box, () => boards.push(new Board(box, { fen: m.pattern.fen, orientation: m.pattern.fen.split(' ')[1] === 'b' ? 'w' : 'b' })));
    const n = Math.min(NEED(m), doneOf(m.id).length);
    return h('a.mt-card', { href: `#/mates/${m.id}` }, box, h('b', {}, m.name), h('small', {}, m.idea),
      isDone(m) ? h('span.mt-ok', {}, icon('certo'), 'Feito') : n > 0 && h('span.muted', {}, `${n} de ${NEED(m)}`));
  };
  el.append(h('div.mt-list', {},
    h('header.capa', {}, h('div', {}, h('h1', {}, 'Como dar mate'), h('p.muted', {}, got ? `${got} de ${MATES.length} mates feitos.` : 'Do fácil ao difícil. Veja o desenho, siga os passos, treine.')), cena('tombado')),
    LEVELS.map((l) => h('section', {}, h('h2', {}, l.name), h('p.muted', {}, l.desc), h('div.mt-grid', {}, MATES.filter((m) => m.level === l.id).map(card))))));
  return () => boards.forEach((b) => b.destroy());
}

function detail(el, m) {
  const boardBox = h('div.board-box');
  const tabs = h('div.seg.mt-tabs');
  const body = h('div.mt-body');
  const next = MATES[MATES.indexOf(m) + 1];
  el.append(h('div.mate-open', {},
    h('header.mt-head', {}, h('a.back', { href: '#/mates' }, icon('fechar'), h('span', {}, 'Todos os mates')), h('h1', {}, m.name), marca(h('p', {}, m.idea))),
    h('div.play', {}, boardBox, h('div.panel', {}, tabs, body))));
  let stop = null; // limpa a aba atual
  const TABS = [['Padrão', pattern], ['Passo a passo', steps], ['Treino', m.kind === 'final' ? endgame : drills]];
  open(0);

  function open(i) {
    stop?.();
    fill(tabs, TABS.map(([name], k) => h('button', { 'aria-pressed': String(k === i), onclick: () => open(k) }, name)));
    stop = TABS[i][1]();
  }

  function pattern() {
    const { fen, arrows, marks, note } = m.pattern;
    const board = new Board(boardBox, { fen });
    board.arrows(arrows);
    board.mark(marks);
    fill(body, say('normal', 'O desenho do mate', h('p', {}, note)),
      h('div.mt-legend', {}, h('span.bad', {}, 'Dá o xeque'), arrows.some((a) => a.kind === 'ok') && h('span.ok', {}, 'Protege ou corta'), marks.some((x) => x.kind === 'hint') && h('span.hint', {}, 'Casa sem saída'), marks.some((x) => x.kind === 'threat') && h('span.threat', {}, 'Tapa o próprio rei')),
      marca(h('section.card', {}, h('h3', {}, 'Quando usar'), h('p', {}, m.when))),
      h('button.btn.primary.wide', { onclick: () => open(1) }, 'Ver passo a passo'));
    return () => board.destroy();
  }

  function steps() {
    const { fen, orientation = 'w', list: items } = m.steps;
    const board = new Board(boardBox, { fen, orientation });
    // Posição no fim de cada passo.
    const chess = new Chess(fen);
    const frames = items.map((s) => {
      const moves = (s.moves || '').split(' ').filter(Boolean).map((x) => chess.move(x));
      return { ...s, played: moves, fen: chess.fen(), last: moves.length ? [moves.at(-1).from, moves.at(-1).to] : null };
    });
    let at = 0;
    let run = 0;
    show(0, true);

    async function show(i, forward) {
      const mine = (run += 1);
      at = i;
      const f = frames[i];
      draw();
      board.clear();
      if (forward && f.played.length) {
        board.setFen(i ? frames[i - 1].fen : fen, { animate: false, lastMove: null });
        for (const mv of f.played) {
          await wait(f.played.length > 3 ? 420 : 480);
          if (mine !== run) return;
          board.move(mv.lan);
        }
      } else board.setFen(f.fen, { lastMove: f.last });
      board.arrows(f.arrows || []);
      board.mark(f.marks || []);
    }
    function draw() {
      const end = at === frames.length - 1;
      fill(body, say(end ? 'feliz' : 'normal', `Passo ${at + 1} de ${frames.length}`, h('p', {}, frames[at].text)),
        h('div.mt-actions', {}, h('button.btn', { disabled: at === 0, onclick: () => show(at - 1, false) }, 'Voltar'),
          end ? h('button.btn.primary', { onclick: () => open(2) }, 'Treinar') : h('button.btn.primary', { onclick: () => show(at + 1, true) }, 'Avançar')),
        h('button.btn.small', { onclick: () => show(at, true) }, icon('girar'), 'Ver de novo'));
    }
    return () => { run += 1; board.destroy(); };
  }

  function finished(text, again) {
    fill(body, say('feliz', 'Mate aprendido', h('p', {}, text)),
      next ? h('a.btn.primary.wide', { href: `#/mates/${next.id}` }, `Próximo: ${next.name}`) : h('a.btn.primary.wide', { href: '#/mates' }, 'Ver todos'),
      h('button.btn', { onclick: again }, 'Treinar de novo'));
  }

  // Treino de padrão: posições do guia e depois de partidas reais.
  function drills() {
    let alive = true;
    let at = 0;
    let hint = 0;
    let wrong = false;
    let items = m.train.map((t, i) => ({ ...t, key: `g${i}`, lead: false }));
    const solver = new Solver(boardBox, {
      onTurn: () => draw(), onStep: () => { play('right'); draw(true); },
      onThink: () => fill(body, say('pensa', 'Vendo o que o rival faria…')),
      onWrong: (e) => { wrong = true; fill(body, count(), say('triste', 'Não é esse', h('p', {}, e.text)), h('div.mt-actions', {}, h('button.btn.primary', { onclick: () => { solver.retry(); draw(); } }, 'Tentar de novo'), h('button.btn', { onclick: () => solver.show() }, 'Ver solução'))); },
      onDone: () => { play('solved'); win(m, items[at].key, 3); after('feliz', wrong || hint ? 'Agora foi' : 'Certo!', at + 1); },
      onShown: () => after('normal', 'Essa era a solução', at),
    });
    if (m.real) {
      fetch(new URL('../data/puzzles/mates.json', import.meta.url)).then((r) => r.json()).then((all) => {
        if (!alive) return;
        items = items.concat(all[m.real].map(unpack).map((p) => ({ fen: p.fen, moves: p.moves, lead: true, key: p.id, real: true, hint: m.idea, why: `Puzzle do Lichess, ${p.elo} de Elo.` })));
        body.querySelector('.mt-count')?.replaceWith(count());
      }).catch((err) => console.error(err)); // sem rede, ficam as posições do guia
    }
    load();

    function load() {
      hint = 0;
      wrong = false;
      const t = items[at];
      fill(body, count());
      solver.load({ fen: t.fen, moves: t.moves, lead: t.lead, mate: !t.defend, defend: t.defend });
    }
    function count() {
      const t = items[at];
      return h('p.muted.mt-count', {}, `${t.real ? 'Partida real' : 'Treino'} · ${at + 1} de ${items.length}`);
    }
    function draw(step = false) {
      const t = items[at];
      const goal = t.defend ? 'Pare o mate.' : `Dê mate em ${solver.left}.`;
      fill(body, count(), say(step ? 'feliz' : 'normal', step ? 'Isso. Continue.' : `${solver.me === 'w' ? 'Brancas' : 'Pretas'} jogam`, h('p', {}, goal), hint > 0 && h('p.muted', {}, t.hint)),
        !step && h('div.mt-actions', {}, h('button.btn', { onclick: () => { hint = Math.min(2, hint + 1); solver.hint(hint); draw(); } }, icon('raio'), hint ? 'Mostrar lance' : 'Dica'), h('button.btn', { onclick: () => solver.show() }, 'Ver solução')));
    }
    function after(mood, title, to) {
      const t = items[at];
      const same = to === at;
      const last = to >= items.length;
      const closed = isDone(m) && at === m.train.length - 1 && !same;
      fill(body, count(), say(mood, title, h('p', {}, t.why), closed && h('b.up', {}, 'Mate aprendido. Agora em partidas reais.')),
        h('button.btn.primary.wide', { onclick: () => { if (last) { finished('Você treinou todas as posições.', () => { at = 0; load(); }); return; } at = to; load(); } }, same ? 'Fazer você mesmo' : last ? 'Terminar' : 'Próximo'),
        closed && next && h('a.btn', { href: `#/mates/${next.id}` }, `Ir para ${next.name}`));
    }
    return () => { alive = false; solver.destroy(); };
  }

  // Treino de final: contra o motor, com limite de lances.
  function endgame() {
    const { starts, limit, tip } = m.train;
    let which = starts.findIndex((_, i) => !doneOf(m.id).includes(`f${i}`));
    if (which < 0) which = 0;
    let run = 0;
    let chess;
    let used;
    let warned;
    const board = new Board(boardBox, { onMove: (mv) => user(mv) });
    start();

    function start() {
      run += 1;
      chess = new Chess(starts[which]);
      used = 0;
      warned = null;
      board.clear();
      board.setFen(starts[which], { animate: false, lastMove: null });
      board.setInteractive('w');
      draw('normal', 'Dê mate no rei', tip);
    }

    // Casas livres do rei rival, na posição com a vez dele.
    const room = (c) => new Set(c.moves({ verbose: true }).map((x) => x.to)).size;

    function user(mv) {
      if (chess.turn() !== 'w') return false;
      const after = new Chess(chess.fen());
      after.move(parts(mv.uci));
      // Primeira vez avisa. Insistiu no mesmo lance, vale o empate.
      if (after.isStalemate() && warned !== mv.uci) {
        warned = mv.uci;
        play('wrong');
        setTimeout(() => draw('triste', 'Cuidado: isso afoga', 'O rei não estaria em xeque e não teria lance. É empate. Escolha outro.'), 0);
        return false;
      }
      chess = after;
      used += 1;
      board.clear();
      board.setInteractive(null);
      const mine = run;
      setTimeout(() => { if (mine === run) reply(mine); }, 0);
      return true;
    }

    async function reply(mine) {
      if (chess.isCheckmate()) { play('win'); win(m, `f${which}`, 7); over('feliz', 'Xeque-mate!', `Você usou ${used} ${used === 1 ? 'lance' : 'lances'}. O limite era ${limit}.`, true); return; }
      if (chess.isStalemate()) { over('triste', 'Rei afogado', 'Sem xeque e sem lance: empate. Deixe sempre uma casa para o rei.'); return; }
      if (used >= limit) { over('triste', 'Acabaram os lances', `O limite era ${limit}. Tente de novo com calma.`); return; }
      const free = room(chess);
      draw('pensa', 'O rei procura saída…', '');
      try {
        const [{ bestmove }] = await Promise.all([getEngine().analyse(chess.fen(), { movetime: 250 }), wait(350)]);
        if (mine !== run) return;
        const mv = board.move(bestmove);
        chess.move(mv.san);
        if (mv.captured) { over('triste', 'O rei capturou sua peça', 'Antes de mover, veja: o rei alcança essa casa? Está protegida?'); return; }
      } catch (err) {
        console.error(err);
        if (mine === run) over('triste', 'A IA parou', 'O motor não respondeu. Tente de novo.');
        return;
      }
      board.setInteractive('w');
      draw('normal', 'Sua vez', free <= 2 ? 'O rei tem pouca casa. Olho no afogamento: deixe uma casa ou dê xeque.' : tip);
    }

    async function hint() {
      const mine = run;
      const fen = chess.fen();
      board.setInteractive(null);
      try {
        const { bestmove } = await getEngine().analyse(fen, { movetime: 600 });
        if (mine === run && chess.fen() === fen) board.arrows([{ ...parts(bestmove), kind: 'hint' }]);
      } catch (err) { console.error(err); }
      if (mine === run) board.setInteractive('w');
    }

    function draw(mood, title, text) {
      const mine = chess.turn() === 'w';
      fill(body, picker(), h('p.big', {}, `Lance ${Math.min(used + (mine ? 1 : 0), limit)} de ${limit}`), say(mood, title, text && h('p', {}, text)),
        h('div.mt-actions', {}, h('button.btn', { onclick: hint, disabled: !mine }, icon('raio'), 'Dica'), h('button.btn', { onclick: start }, icon('girar'), 'Recomeçar')));
    }

    function over(mood, title, text, won = false) {
      run += 1;
      board.setInteractive(null);
      if (!won) play('wrong');
      const more = won && which + 1 < starts.length;
      fill(body, picker(), say(mood, title, h('p', {}, text)),
        more ? h('button.btn.primary.wide', { onclick: () => { which += 1; start(); } }, 'Posição mais difícil')
          : won && next ? h('a.btn.primary.wide', { href: `#/mates/${next.id}` }, `Próximo: ${next.name}`) : null,
        h('button.btn', { class: won ? '' : 'primary', onclick: start }, 'Tentar de novo'));
    }

    function picker() {
      return h('div.mt-pick', { role: 'group', 'aria-label': 'Posição' }, starts.map((_, i) => h('button', { 'aria-pressed': String(i === which), onclick: () => { which = i; start(); } }, `Posição ${i + 1}`, doneOf(m.id).includes(`f${i}`) && icon('certo'))));
    }

    return () => { run += 1; board.destroy(); };
  }

  return () => stop?.();
}
