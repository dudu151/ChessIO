// Puzzles: treino no Elo, tema, puzzle do dia, corrida, repetir erros e teste de nível.
import { store } from '../core/store.js';
import { addXp, applyPuzzle, dayKey, puzzleLevel } from '../core/progress.js';
import { h, fill, bar } from '../core/ui.js';
import { icone } from './aprender/icones.js';
import { icon, sagaz } from '../core/icons.js';
import { cena } from '../core/cenario.js';
import { play } from '../core/sound.js';
import { marca } from '../core/glossario.js';
import * as bank from '../data/puzzles/bank.js';
import { Solver, parts } from '../data/puzzles/solver.js';

const RACE_MS = 180000;
const today = () => dayKey();
const extra = () => store.get().puzzleExtra || {}; // { best, daily, tested }
const setExtra = (fn) => store.update((s) => { s.puzzleExtra ??= {}; fn(s.puzzleExtra); });
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const link = (path, cls, ...kids) => h(`a.${cls}`, { href: `#/${path}` }, ...kids);
const back = () => link('puzzles', 'back', icon('fechar'), h('span', {}, 'Sair'));
const DESENHO = { cravada: 'alfinete', descoberto: 'cortina', defesa: 'escudo', final: 'coroa' };
const plain = (mood, title, ...text) => h('div.coach-row', {}, sagaz(mood), h('div.bubble', { 'aria-live': 'polite' }, h('b', {}, title), text));
const say = (...a) => marca(plain(...a));
// plain: sem palavra tocável. É para a corrida e o teste, onde parar custa tempo.

export default function mount(el, { params, nav }) {
  const [mode, arg] = params;
  if (mode === 'nivel') return levelTest(el, nav);
  if (mode === 'corrida') return race(el);
  if (mode === 'treino') return session(el, trainMode());
  if (mode === 'dia') return session(el, dailyMode());
  if (mode === 'erros') return session(el, reviewMode());
  if (mode === 'tema' && bank.themeById(arg)) return session(el, themeMode(bank.themeById(arg)));
  return home(el);
}

// ---- início ----

function home(el) {
  const s = store.get();
  const due = bank.dueList(s.puzzles, today()).length;
  const waiting = Object.values(s.puzzles).filter((p) => p.due != null).length;
  const { best, daily } = extra();
  const didDaily = daily === today();
  const mode = (path, ico, title, text, cls = '') => h('a.pz-mode', { href: `#/puzzles/${path}`, class: cls }, icon(ico), h('span', {}, h('b', {}, title), h('small', {}, text)));
  el.append(h('div.pz-home', {},
    h('header', {}, h('h1', {}, 'Puzzles'), h('p.muted', {}, 'Antes de cada lance: o que o rival quer?')),
    !s.placement && h('section.card.pz-invite', {}, sagaz('normal'),
      h('div', {}, h('h2', {}, 'Qual é o seu nível?'), h('p', {}, 'Uns 5 minutos, de 12 a 15 puzzles. Eles sobem e descem até achar o seu nível.')),
      link('puzzles/nivel', 'btn.primary', 'Fazer o teste')),
    h('div.pz-modes', {},
      h('a.pz-mode.main', { href: '#/puzzles/treino' }, cena('quebra'), h('span', {}, h('b', {}, 'Treino no seu nível'), h('small', {}, `Seu nível de puzzle: ${s.elo.puzzle}`))),
      mode('dia', 'sol', 'Puzzle do dia', didDaily ? 'Feito. Amanhã tem outro.' : 'Um por dia, vale 10 XP', didDaily ? 'did' : ''),
      mode('corrida', 'fogo', 'Corrida de 3 minutos', best ? `Seu recorde: ${best}` : 'Quantos você acha?'),
      mode('erros', 'girar', 'Repetir erros', due ? `${plural(due, 'puzzle', 'puzzles')} para hoje` : waiting ? 'Nada para hoje' : 'O que você errar volta aqui', due ? 'due' : '')),
    h('h2', {}, 'Treino por tema'),
    h('div.pz-themes', {}, bank.THEMES.map((t) => h('a', { href: `#/puzzles/tema/${t.id}` }, h('span.tile.small', {}, icone(DESENHO[t.id] || t.id)), h('b', {}, t.name), h('small', {}, t.tip)))),
    h('p.muted.pz-credit', {}, 'Puzzles do banco aberto do ', h('a', { href: 'https://database.lichess.org/#puzzles', target: '_blank', rel: 'noopener' }, 'Lichess'), ', feito de partidas reais. Licença CC0.',
      s.placement && [' ', link('puzzles/nivel', 'redo', 'Refazer o teste de nível')])));
  return null;
}

// ---- modos de treino ----
// next(skip) volta um puzzle ou null. end(res) dá XP e volta texto extra.

const xpFor = (r) => (r.seen ? 1 : r.wrong ? 1 : r.hint ? 3 : 5);

function trainMode() {
  return {
    name: 'Treino no seu nível',
    next: (skip) => bank.pick(puzzleLevel(), { seen: store.get().puzzles, skip }),
    // Conta só a primeira resposta de puzzle novo. Erro não tira ponto.
    first(p, score, seen) { return seen ? null : applyPuzzle(p.elo, score); },
    xp: xpFor,
  };
}
const themeMode = (t) => ({
  name: t.name, tip: t.tip, xp: xpFor,
  next: (skip) => bank.pick(puzzleLevel(), { theme: t.id, seen: store.get().puzzles, skip }),
});
function dailyMode() {
  const key = today();
  const again = extra().daily === key;
  return {
    name: 'Puzzle do dia', single: true,
    next: async (skip) => { const p = bank.dailyOf(await bank.loadBand(bank.DAILY_BAND), key); return skip.has(p.id) ? null : p; },
    xp: (r) => (again ? 0 : r.wrong ? 4 : 10),
    end() { setExtra((x) => { x.daily = key; }); },
    empty: ['Puzzle do dia feito', 'Amanhã tem outro.'],
  };
}
function reviewMode() {
  return {
    name: 'Repetir erros', review: true, xp: (r) => (r.wrong ? 1 : 3),
    async next(skip) {
      for (const d of bank.dueList(store.get().puzzles, today())) {
        if (skip.has(d.id)) continue;
        const p = await bank.findPuzzle(d.id, d.band);
        if (p) return p;
        store.update((s) => { delete s.puzzles[d.id].due; }); // saiu do banco
      }
      return null;
    },
    empty: ['Nada para repetir hoje', 'Puzzle errado volta no dia seguinte. Depois em 3, 7 e 21 dias.'],
  };
}

function record(p, ok) {
  store.update((s) => {
    const r = bank.nextReview(s.puzzles[p.id], ok, today(), bank.bandOf(p.elo));
    if (bank.isMate(p)) r.mateIn = bank.mateIn(p); // conquistas do Perfil contam isto
    s.puzzles[p.id] = r;
  });
}

function frame(el) {
  const boardBox = h('div.board-box');
  const panel = h('div.panel');
  el.append(h('div.play', {}, boardBox, panel));
  return { boardBox, panel };
}

function failed(panel, retry) {
  fill(panel, back(), say('triste', 'Os puzzles não abriram', h('p', {}, 'Veja a internet e tente de novo.')), h('button.btn.primary', { onclick: retry }, 'Tentar de novo'));
}

function session(el, mode) {
  const { boardBox, panel } = frame(el);
  const skip = new Set();
  let p = null;
  let r = null; // resultado do puzzle atual
  let ask = null; // pergunta da ameaça: null | 'on' | { ok, text }
  let alive = true;
  const solver = new Solver(boardBox, {
    onTurn: () => draw(),
    onStep: () => { play('right'); draw('certo'); },
    onThink: () => { fill(panel, back(), say('pensa', 'Vendo o que o rival faria…')); },
    onWrong: (e) => { mark(false); draw('erro', e); },
    onDone: () => finish(false),
    onShown: () => finish(true),
  });
  boardBox.addEventListener('click', tapThreat);
  boardBox.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') tapThreat(e); });
  next();

  async function next() {
    p = null;
    fill(panel, back(), say('pensa', mode.name, h('p', {}, 'Abrindo…')));
    let got;
    try { got = await mode.next(skip); } catch (err) { console.error(err); if (alive) failed(panel, next); return; }
    if (!alive) return;
    if (!got) {
      const [title, text] = mode.empty || ['Acabou', 'Você viu todos.'];
      solver.board.setInteractive(null);
      fill(panel, back(), say('feliz', title, h('p', {}, text)), link('puzzles/treino', 'btn.primary', 'Treinar no seu nível'));
      return;
    }
    p = got;
    skip.add(p.id);
    panel.dataset.puzzle = p.id;
    r = { wrong: false, hint: 0, marked: false, elo: null, threat: 0, seen: !!store.get().puzzles[p.id] };
    ask = null;
    solver.load({ ...p, mate: bank.isMate(p) });
  }

  // Primeira resposta manda no Elo e na fila de repetir.
  function mark(ok) {
    if (!ok) r.wrong = true;
    if (r.marked) return;
    r.marked = true;
    const clean = ok && !r.hint;
    r.elo = mode.first?.(p, clean ? 1 : ok ? 0.5 : 0, r.seen) || null;
    record(p, mode.review ? clean : ok);
  }

  function finish(shown) {
    mark(!shown);
    mode.end?.();
    const xp = (shown ? 0 : mode.xp(r)) + r.threat;
    if (!shown) play('solved');
    if (xp) addXp(xp, 'Puzzle');
    draw('fim', { shown });
  }

  const mainTheme = () => bank.themesOf(p)[0];

  function askThreat() {
    ask = 'on';
    solver.board.clear();
    solver.board.setInteractive(null);
    draw();
  }

  function tapThreat(e) {
    if (ask !== 'on') return;
    const sq = e.target.closest?.('[data-sq]')?.dataset.sq;
    if (sq) answerThreat(sq);
  }

  function answerThreat(sq) {
    const want = p.threats.map(parts);
    const ok = sq ? want.some((t) => t.to === sq) : !want.length;
    r.threat = ok ? 1 : 0;
    solver.board.setInteractive(solver.me);
    solver.board.arrows(want.slice(0, 2).map((t) => ({ ...t, kind: 'threat' })));
    ask = { ok, text: want.length ? `${ok ? 'Isso.' : 'Olhe a seta.'} O rival mira ${want[0].to}. Lembre disso no seu lance.` : `${ok ? 'Isso.' : 'Não.'} Sem ameaça grande agora. A vez é de atacar.` };
    play(ok ? 'right' : 'wrong');
    draw();
  }

  function threatCard() {
    if (solver.at > 1 || r.marked) return null;
    if (solver.chess.inCheck()) return h('div.pz-ask', {}, h('b', {}, 'Você está em xeque'), h('p', {}, 'A ameaça já está no tabuleiro. Salve o rei.'));
    if (ask === 'on') {
      return h('div.pz-ask.on', {}, h('b', {}, 'O que o rival ameaça?'), h('p', {}, 'Toque a casa que ele quer.'),
        h('div.row', {}, h('button.btn.small', { onclick: () => answerThreat(null) }, 'Nada sério'),
          h('button.btn.small', { onclick: () => { ask = null; solver.board.setInteractive(solver.me); draw(); } }, 'Pular')));
    }
    if (ask) return h('div.pz-ask', { class: ask.ok ? 'ok' : 'bad' }, h('p', {}, ask.text));
    return h('button.pz-ask.go', { onclick: askThreat }, h('b', {}, 'O que o rival ameaça?'), h('span', {}, 'Responda antes de mover. Vale 1 XP.'));
  }

  function draw(state = 'vez', info = {}) {
    if (!alive || !p) return;
    const white = solver.me === 'w';
    const themes = bank.themesOf(p);
    const top = h('div.pz-top', {}, back(), h('b', {}, mode.name), h('span.muted', {}, `Nível ${store.get().elo.puzzle}`));
    if (state === 'erro') {
      fill(panel, top, say('triste', 'Não é esse', h('p', {}, info.text)),
        h('div.pz-actions', {}, h('button.btn.primary', { onclick: () => { solver.retry(); draw(); } }, 'Tentar de novo'), h('button.btn', { onclick: () => solver.show() }, 'Ver solução')));
      return;
    }
    if (state === 'fim') {
      const t = mainTheme();
      const next1 = !mode.single;
      fill(panel, top,
        say(info.shown ? 'normal' : 'feliz', info.shown ? 'Essa era a solução' : r.wrong ? 'Agora foi' : 'Certo!', h('p', {}, t?.done || ''), r.wrong && h('p.muted', {}, 'Este volta amanhã em Repetir erros.')),
        eloLine(),
        h('div.pz-tags', {}, themes.map((x) => h('a', { href: `#/puzzles/tema/${x.id}` }, x.name)), h('span', {}, `Puzzle ${p.elo}`)),
        next1 ? h('button.btn.primary.wide', { onclick: next }, 'Próximo') : link('puzzles', 'btn.primary', 'Voltar aos puzzles'),
        h('a.muted.pz-src', { href: `https://lichess.org/training/${p.id}`, target: '_blank', rel: 'noopener' }, 'Ver este puzzle no Lichess'));
      panel.querySelector('.btn.primary').focus({ preventScroll: true });
      return;
    }
    const goal = bank.isMate(p) ? `Mate em ${solver.left}.` : 'Ache o melhor lance.';
    const ask1 = threatCard();
    fill(panel, top,
      say(state === 'certo' ? 'feliz' : 'normal', state === 'certo' ? 'Isso. Continue.' : `${white ? 'Brancas' : 'Pretas'} jogam`, h('p', {}, goal), mode.tip && h('p.muted', {}, mode.tip), r.hint > 0 && !mode.tip && h('p.muted', {}, mainTheme()?.tip)),
      ask1 && marca(ask1),
      state !== 'certo' && ask !== 'on' && h('div.pz-actions', {},
        h('button.btn', { onclick: () => { r.hint = Math.min(2, r.hint + 1); solver.hint(r.hint); draw(); } }, icon('raio'), r.hint ? 'Mostrar lance' : 'Dica'),
        h('button.btn', { onclick: () => solver.show() }, 'Ver solução')));
  }

  function eloLine() {
    const d = r.elo ? r.elo.after - r.elo.before : 0;
    return d > 0 && h('p.big', {}, `Nível de puzzle ${r.elo.after} `, h('span.up', {}, `+${d}`));
  }

  return () => { alive = false; solver.destroy(); };
}

// ---- corrida ----

function race(el) {
  const { boardBox, panel } = frame(el);
  let alive = true;
  let timer = null;
  let g = null;
  const solver = new Solver(boardBox, {
    onDone: () => answer(true),
    onWrong: () => answer(false),
    onTurn: () => {}, onStep: () => {},
  });
  intro();

  function intro() {
    const { best } = extra();
    fill(panel, back(), say('normal', 'Corrida de 3 minutos', h('p', {}, 'Resolva o máximo que der. Começa fácil e sobe. Erro tira 10 segundos.')),
      best ? h('p.big', {}, `Recorde: ${best}`) : null, h('button.btn.primary.wide', { onclick: begin }, 'Começar'));
  }

  async function begin() {
    g = { goal: Math.max(400, puzzleLevel() - 250), ok: 0, bad: 0, skip: new Set(), end: 0, over: false };
    fill(panel, back(), say('pensa', 'Preparando…'));
    try { await bank.pick(g.goal); } catch (err) { console.error(err); if (alive) failed(panel, begin); return; }
    if (!alive) return;
    g.end = Date.now() + RACE_MS;
    timer = setInterval(tick, 200);
    next();
  }

  function tick() {
    if (!g || g.over) return;
    if (Date.now() >= g.end) { stop(); return; }
    const box = panel.querySelector('.pz-clock');
    if (box) box.textContent = clock();
  }
  const clock = () => { const s = Math.max(0, Math.ceil((g.end - Date.now()) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

  async function next() {
    try { g.p = await bank.pick(g.goal, { skip: g.skip, seen: store.get().puzzles }); } catch (err) { console.error(err); if (alive && !g.over) stop('A internet caiu no meio.'); return; }
    if (!alive || g.over) return;
    g.skip.add(g.p.id);
    panel.dataset.puzzle = g.p.id;
    draw();
    solver.load({ ...g.p, mate: bank.isMate(g.p), coach: false, pause: 250 });
  }

  function answer(ok) {
    if (g.over) return;
    record(g.p, ok);
    if (ok) { g.ok += 1; g.goal = Math.min(2400, g.goal + 45); } else { g.bad += 1; g.goal = Math.max(400, g.goal - 30); g.end -= 10000; }
    play(ok ? 'right' : 'wrong');
    draw();
    setTimeout(() => { if (alive && !g.over) next(); }, ok ? 250 : 600);
  }

  function draw() {
    const white = solverColor();
    fill(panel, back(), h('div.pz-clock', { role: 'timer' }, clock()),
      h('div.pz-score', {}, h('span.up', {}, icon('certo'), h('b', {}, g.ok)), h('span.down', {}, icon('fechar'), h('b', {}, g.bad))),
      plain('normal', `${white ? 'Brancas' : 'Pretas'} jogam`, h('p', {}, bank.isMate(g.p) ? 'Tem mate.' : 'Ache o melhor lance.')));
  }
  const solverColor = () => g.p.fen.split(' ')[1] === 'b';

  function stop(why = 'Tempo!') {
    g.over = true;
    clearInterval(timer);
    solver.run += 1;
    solver.board.setInteractive(null);
    const old = extra().best || 0;
    if (g.ok > old) setExtra((x) => { x.best = g.ok; });
    if (g.ok) addXp(Math.min(15, g.ok), 'Corrida');
    play('solved');
    fill(panel, back(), say(g.ok > old ? 'feliz' : 'normal', why, h('p', {}, `Você resolveu ${g.ok} e errou ${g.bad}.`), g.ok > old && h('b.up', {}, 'Recorde novo!'), g.bad > 0 && h('p.muted', {}, 'Os erros voltam amanhã em Repetir erros.')),
      h('p.big', {}, `Recorde: ${Math.max(old, g.ok)}`), h('button.btn.primary.wide', { onclick: begin }, 'Correr de novo'));
  }

  return () => { alive = false; clearInterval(timer); solver.destroy(); };
}

// ---- teste de nível ----

function levelTest(el, nav) {
  const { boardBox, panel } = frame(el);
  let alive = true;
  let p = null;
  let busy = true;
  const answers = [];
  const skip = new Set();
  const solver = new Solver(boardBox, { onDone: () => answer(true), onWrong: () => answer(false), onStep: () => { busy = true; }, onTurn: () => { busy = false; draw(); } });
  fill(panel, back(), say('normal', 'Teste de nível', h('p', {}, 'De 12 a 15 puzzles, uns 5 minutos. Acertou, fica mais difícil. Errou, fica mais fácil.'), h('p', {}, 'Uma chance em cada. Não sabe? Pule sem medo.')),
    h('button.btn.primary.wide', { onclick: next }, 'Começar teste'), h('p.muted', {}, 'O resultado é uma estimativa. Ele acerta melhor conforme você joga.'));

  async function next() {
    busy = true;
    try { p = await bank.pick(bank.estimate(answers).elo, { skip, seen: store.get().puzzles }); } catch (err) { console.error(err); if (alive) failed(panel, next); return; }
    if (!alive) return;
    skip.add(p.id);
    panel.dataset.puzzle = p.id;
    draw();
    solver.load({ ...p, mate: bank.isMate(p), coach: false });
  }

  function draw(res = null) {
    const n = Math.min(answers.length + (res ? 0 : 1), bank.TEST.max);
    const white = p.fen.split(' ')[1] === 'b';
    fill(panel, back(), h('div.goal', {}, bar(answers.length / bank.TEST.max, { color: 'var(--brand)', label: 'Andamento do teste' }), h('b', {}, `${n}`)),
      plain(res ? (res.ok ? 'feliz' : 'pensa') : 'normal', res ? (res.ok ? 'Certo!' : 'Era a seta') : `${white ? 'Brancas' : 'Pretas'} jogam`, h('p', {}, res ? 'Vamos ao próximo.' : bank.isMate(p) ? 'Tem mate.' : 'Ache o melhor lance.')),
      !res && h('button.btn', { onclick: () => { if (!busy) answer(false); }, disabled: busy }, 'Não sei, pular'));
  }

  function answer(ok) {
    if (busy) return;
    busy = true;
    solver.run += 1;
    solver.board.setInteractive(null);
    answers.push({ elo: p.elo, ok });
    record(p, ok);
    play(ok ? 'right' : 'wrong');
    if (!ok) { solver.board.setFen(solver.start, { lastMove: null }); solver.board.clear(); solver.hint(2); }
    draw({ ok });
    setTimeout(() => { if (alive) (bank.testDone(answers) ? end() : next()); }, ok ? 700 : 1700);
  }

  function end() {
    const { elo, sd } = bank.estimate(answers);
    const playElo = bank.playFromPuzzle(elo);
    const s = store.get();
    const setPlay = s.games.length < 5; // com 5 partidas, o Elo de treino já fala por si
    const firstTime = !s.placement;
    store.update((d) => {
      d.placement = { elo: playElo, puzzle: elo, at: new Date().toISOString() };
      d.puzzleLevel = elo;
      // O teste também não tira Elo: só sobe.
      d.elo.puzzle = Math.max(d.elo.puzzle, elo);
      if (setPlay) d.elo.play = Math.max(d.elo.play, playElo);
    });
    const now = store.get().elo;
    const kept = now.puzzle > elo || (setPlay && now.play > playElo);
    if (firstTime) addXp(15, 'Teste de nível');
    play('solved');
    const right = answers.filter((a) => a.ok).length;
    fill(panel, back(), say('feliz', 'Teste pronto', h('p', {}, `Você acertou ${right} de ${answers.length}.`)),
      h('div.pz-result', {}, h('div', {}, h('span', {}, 'Puzzle'), h('b', {}, now.puzzle)), h('div', {}, h('span', {}, 'Elo de treino'), h('b', {}, now.play))),
      kept && h('p.muted', {}, 'O teste não tira ponto. Os puzzles já vêm no nível que ele achou.'),
      h('p.muted', {}, `É uma estimativa: pode errar uns ${Math.round(sd / 10) * 10} pontos para cima ou para baixo. ${setPlay ? 'O número muda conforme você joga.' : 'Seu Elo de treino ficou como estava, porque você já jogou bastante.'}`),
      h('button.btn.primary.wide', { onclick: () => nav('puzzles/treino') }, 'Treinar no meu nível'));
  }

  return () => { alive = false; solver.destroy(); };
}
