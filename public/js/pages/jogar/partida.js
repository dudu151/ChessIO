// Partida contra a IA, com a Sagaz do lado.
import { calm, countTo } from '../../core/anim.js';
import { Chess } from '../../../vendor/chess.js';
import { store } from '../../core/store.js';
import { h, fill, dialog, toast } from '../../core/ui.js';
import { icon, sagaz } from '../../core/icons.js';
import { Board } from '../../core/board.js';
import { getEngine, scoreValue, VALUE } from '../../core/engine.js';
import { study, freshThreat, judge, shouldWarn, checkInfo, options, canMate, eloWeight, the, moveName } from '../../core/coach.js';
import { SELOS, seloSvg } from '../../core/selos.js';
import { pieceSvg } from '../../core/pieces.js';
import { avatarSvg } from '../../core/avatar.js';
import { play } from '../../core/sound.js';
import { marca, termoAberto } from '../../core/glossario.js';
import { rivalById, rosto } from './rivais.js';
import { TEMPOS, Relogio, mostra } from './relogio.js';
import { drawStart, newPick } from './comecar.js';
import { keep, saved, record, replay, copyPgn } from './registro.js';

const ASK_GAP = 3; // vezes do aluno entre duas perguntas
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
const other = (c) => (c === 'w' ? 'b' : 'w');

// Texto da regra de Elo, para mostrar durante a partida.
const worth = (helps) => {
  const w = eloWeight(helps);
  if (w === 1) return 'Sem ajuda usada. Vale todo o Elo.';
  const n = `${helps} ${helps === 1 ? 'ajuda usada' : 'ajudas usadas'}`;
  return w ? `${n}. Vale metade do Elo.` : `${n}. Não conta no Elo.`;
};

export function mountPartida(el, nav) {
  const topBar = h('div.who');
  const boardBox = h('div.board-box');
  const lowBar = h('div.who');
  const panel = h('div.panel');
  const root = h('div.play', {}, h('div.board-col', {}, topBar, boardBox, lowBar), panel);
  el.append(root);
  const board = new Board(boardBox, { onMove: (m) => userMove(m) });
  const pick = newPick();
  // phase: vez | olhando | pergunta | checando | aviso | rival | fim
  let game = null;
  listenTaps();
  const onHide = () => game && keep(game);
  addEventListener('pagehide', onHide);
  // Ler uma palavra não gasta o tempo do aluno.
  let held = false;
  const runMine = (g) => { held = termoAberto() && !!g.clock; if (!held) g.clock?.run(g.me); };
  const onTerm = ({ detail }) => {
    const g = game;
    if (detail.aberto) {
      held = !!g?.clock && g.clock.turn === g.me;
      if (held) g.clock.pause();
    } else if (held) {
      held = false;
      if (g && !g.over && ['vez', 'olhando', 'pergunta'].includes(g.phase)) g.clock?.run(g.me);
    }
  };
  addEventListener('chessio:termo', onTerm);
  setup();

  // ---- começar ----

  function setup() {
    game?.clock?.pause();
    game = null;
    root.classList.add('setup');
    board.setInteractive(null);
    board.clear();
    board.setOrientation(pick.color === 'b' ? 'b' : 'w');
    board.setFen(new Chess().fen(), { lastMove: null });
    fill(topBar);
    fill(lowBar);
    drawStart(panel, pick, saved(), { start, resume, flip: (c) => board.setOrientation(c) });
  }

  async function start() {
    const old = saved();
    if (old) {
      const ok = await dialog({ title: 'Largar a partida aberta?', body: 'Ela conta como derrota.', actions: [{ label: 'Voltar', value: false }, { label: 'Largar', value: true, primary: true }] });
      if (!ok) return;
      record({ ...old, chess: replay(old.moves) }, 0, 'Você largou a partida.');
    }
    begin(pick.color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : pick.color);
  }

  function begin(me) {
    const t = TEMPOS[pick.time];
    open({
      id: crypto.randomUUID(), at: new Date().toISOString(), me, rival: pick.rival, elo: pick.elo, mode: store.get().prefs.coach, time: pick.time,
      helps: 0, habit: { asked: 0, right: 0 }, moves: [], clock: t.base ? { w: t.base, b: t.base } : null,
    });
    play('start');
  }

  function resume() {
    try {
      open(saved());
    } catch (err) {
      console.error(err);
      toast('A partida salva não abriu.', { kind: 'bad' });
      store.update((s) => { delete s.current; });
      setup();
    }
  }

  function open(s) {
    const chess = replay(s.moves);
    const g = { ...s, chess, over: false, turn: 0, sinceAsk: ASK_GAP, drawAt: -99, clock: null };
    if (s.clock) {
      g.clock = new Relogio({ ...s.clock, inc: TEMPOS[s.time]?.inc || 0, onTick: () => game === g && drawClocks(), onFlag: (c) => game === g && flag(c) });
    }
    game = g;
    root.classList.remove('setup');
    board.setOrientation(g.me);
    board.setFen(chess.fen(), { animate: false, lastMove: lastOf(chess) });
    board.clear();
    if (chess.turn() === g.me) myTurn(g);
    else botTurn(g);
  }

  const lastOf = (chess) => { const m = chess.history({ verbose: true }).at(-1); return m ? [m.from, m.to] : null; };
  const live = (g, turn) => g === game && !g.over && g.turn === turn;

  // ---- minha vez ----

  async function myTurn(g) {
    const turn = (g.turn += 1);
    g.phase = 'vez';
    g.study = null;
    g.hint = false;
    g.tools = false;
    board.clear();
    board.setInteractive(g.me);
    runMine(g);
    const ply = g.chess.history().length;
    if (g.mode === 'livre') { g.say = null; draw(); return; }
    // Conta já: serve para a pergunta e para julgar o lance.
    g.study = study(getEngine(), g.chess.fen(), { wantThreat: g.mode === 'guiado' });
    g.study.catch(() => {});
    if (g.mode === 'aviso') {
      g.say = { mood: 'normal', title: 'Estou de olho', text: 'Fico quieta. Só aviso erro grande.' };
      draw();
      return;
    }
    const check = checkInfo(g.chess);
    if (check) {
      g.say = { mood: 'pensa', title: 'Rei em perigo', text: check.text };
      board.arrows(check.from.map((from) => ({ from, to: check.king, kind: 'threat' })));
      draw();
      return;
    }
    if (ply < 2) {
      g.say = { mood: 'normal', title: 'Começo de partida', text: 'Leve um peão para o centro.' };
      draw();
      return;
    }
    // Conta em silêncio. Texto que some em 0,1 s só atrapalha.
    g.phase = 'olhando';
    draw();
    const last = g.chess.history({ verbose: true }).at(-1);
    let s;
    let fresh;
    try {
      s = await g.study;
      fresh = await freshThreat(getEngine(), s, last);
    } catch { return; }
    if (!live(g, turn) || g.phase !== 'olhando') return;
    g.sinceAsk += 1;
    // Só pergunta do que o último lance criou. Mate sempre, o resto com folga entre uma e outra.
    if (fresh && (fresh.kind === 'mate' || (g.sinceAsk >= ASK_GAP && !last.captured))) { ask(g, fresh); return; }
    // Às vezes pergunta sem perigo. Senão a pergunta entrega a resposta.
    if (!s.threat && !last.captured && ply >= 8 && g.sinceAsk >= ASK_GAP * 2) { ask(g, null); return; }
    think(g, quiet(g, s, last));
  }

  // Fala curta, que não para o jogo.
  function quiet(g, s, last) {
    if (last.captured) {
      const back = g.chess.moves({ verbose: true }).some((m) => m.to === last.to);
      return { mood: 'pensa', title: `Ele comeu ${the(last.captured)} em ${last.to}`, text: back ? 'Você pode comer de volta. Veja se vale a pena.' : 'Agora não dá para comer de volta. O que mais ficou solto?' };
    }
    if (s.threat) return { mood: 'pensa', title: 'Tem perigo no tabuleiro', text: 'Olhe antes de jogar.' };
    return { mood: 'normal', title: 'Sem ameaça séria', text: 'Pode seguir seu plano.' };
  }

  function ask(g, threat) {
    const last = g.chess.history({ verbose: true }).at(-1);
    g.phase = 'pergunta';
    g.sinceAsk = 0;
    g.ask = { threat, tries: 0 };
    g.habit.asked += 1;
    board.setInteractive(g.me); // solta peça escolhida
    g.say = {
      mood: 'pensa', title: 'O que o rival quer?', text: `Ele jogou ${moveName(last)}. Toque na casa que ele ameaça.`,
      actions: [['Me mostra', () => reveal(g, false)], ['Nada sério', () => answer(null)], ['Pular', () => skip(g)]],
    };
    draw();
  }

  // sq null = aluno disse que não tem perigo.
  function answer(sq) {
    const g = game;
    const { threat } = g.ask;
    if (threat ? threat.accept.includes(sq) || sq === threat.from : !sq) {
      g.habit.right += 1;
      play('right');
      reveal(g, true);
      return;
    }
    play('wrong');
    g.ask.tries += 1;
    if (!threat || g.ask.tries > 1) { reveal(g, false); return; }
    board.mark(sq ? [{ sq, kind: 'bad' }] : []);
    g.say.text = `${sq ? 'Não é aí.' : 'Tem perigo, sim.'} Olhe ${the(g.chess.get(threat.from).type)} em ${threat.from}. O que ela pode fazer?`.replace(/O que ela/, `O que ${'qr'.includes(g.chess.get(threat.from).type) ? 'ela' : 'ele'}`);
    draw();
  }

  function reveal(g, right) {
    const { threat } = g.ask;
    if (!threat) {
      think(g, { mood: right ? 'feliz' : 'normal', title: right ? 'Isso!' : 'Sem ameaça séria', text: 'O rival não tem mate nem captura boa agora.' });
      return;
    }
    showThreat(threat);
    think(g, { mood: right ? 'feliz' : 'pensa', title: right ? 'Isso!' : 'Veja a seta', text: threat.text });
  }

  function skip(g) {
    think(g, { mood: 'normal', title: 'Certo', text: 'Olhe com calma antes de jogar.' });
  }

  function showThreat(t) {
    board.arrows([{ from: t.from, to: t.to, kind: 'threat' }]);
    board.mark([...new Set(t.targets)].map((sq) => ({ sq, kind: 'threat' })));
  }

  // Agora as chances do aluno, sem dar o lance.
  function think(g, say) {
    g.phase = 'vez';
    g.say = say;
    g.tools = true;
    board.setInteractive(g.me);
    draw();
  }

  function listenTaps() {
    let down = null;
    boardBox.addEventListener('pointerdown', (e) => {
      const sq = e.target.closest?.('[data-sq]')?.dataset.sq;
      down = !e.button && game?.phase === 'pergunta' && sq ? { sq, x: e.clientX, y: e.clientY } : null;
    }, true);
    boardBox.addEventListener('pointerup', (e) => {
      const d = down;
      down = null;
      if (!d || game?.phase !== 'pergunta' || Math.hypot(e.clientX - d.x, e.clientY - d.y) >= 4) return;
      board.setInteractive(game.me);
      answer(d.sq);
    });
    boardBox.addEventListener('keydown', (e) => {
      if (game?.phase !== 'pergunta' || !(e.key === 'Enter' || e.key === ' ') || !e.target.dataset?.sq) return;
      e.preventDefault();
      e.stopPropagation();
      answer(e.target.dataset.sq);
    }, true);
  }

  function userMove(m) {
    const g = game;
    if (!g || g.over || g.chess.turn() !== g.me || !['vez', 'olhando', 'pergunta'].includes(g.phase)) return false;
    g.turn += 1;
    g.chess.move(m.san);
    g.clock?.pause();
    g.tools = false;
    board.clear();
    if (checkEnd()) return true;
    if (g.mode === 'livre') queueMicrotask(() => confirm(g));
    else queueMicrotask(() => checkMove(g, m.uci));
    return true;
  }

  async function checkMove(g, uci) {
    const { turn } = g;
    g.phase = 'checando';
    draw();
    // Só fala se a conta demorar.
    const slow = setTimeout(() => { if (live(g, turn) && g.phase === 'checando') { g.say = { mood: 'pensa', title: 'Hum…', text: 'Olhando seu lance.' }; draw(); } }, 900);
    let j = null;
    try { j = await judge(getEngine(), await g.study, uci); } catch (err) { console.error(err); }
    clearTimeout(slow);
    if (!live(g, turn)) return;
    if (!j || !shouldWarn(j)) { confirm(g); return; }
    g.phase = 'aviso';
    play('wrong');
    const p = j.punish;
    if (p) {
      board.arrows([{ from: p.from, to: p.to, kind: 'bad' }]);
      board.mark(p.targets.map((sq) => ({ sq, kind: 'bad' })));
    }
    g.say = {
      mood: 'triste', title: 'Espere! Esse lance perde muito.', text: `${j.text}${j.cause === 'ameaca' ? ' Essa ameaça já estava lá.' : ''}`,
      note: `Voltar é ajuda. ${eloWeight(g.helps + 1) ? 'A partida passa a valer metade do Elo.' : 'A partida deixa de contar no Elo.'}`,
      actions: [['Voltar o lance', () => undo(g, 1), 'primary'], ['Jogar assim mesmo', () => { board.clear(); confirm(g); }]],
    };
    draw();
  }

  // Volta 1 lance (aviso) ou 2 (botão).
  function undo(g, n) {
    for (let i = 0; i < n; i += 1) g.chess.undo();
    g.helps += 1;
    g.turn += 1;
    board.clear();
    board.setFen(g.chess.fen(), { lastMove: lastOf(g.chess) });
    keep(g);
    if (n > 1) { myTurn(g); return; }
    runMine(g);
    think(g, { mood: 'normal', title: 'Pense de novo', text: 'O que o rival faz depois do seu lance?' });
    const { turn } = g;
    g.study?.then((s) => { if (live(g, turn) && s.threat) { showThreat(s.threat); g.say.text = s.threat.text; draw(); } }).catch(() => {});
  }

  // ---- vez do rival ----

  function confirm(g) {
    g.clock?.bonus(g.me);
    botTurn(g);
  }

  async function botTurn(g) {
    const turn = (g.turn += 1);
    g.phase = 'rival';
    // O balão fica como estava, apagado. Quem mostra que ele pensa é a barra dele.
    if (!g.say && g.mode !== 'livre') g.say = { mood: 'normal', title: 'Boa partida', text: 'Antes de cada lance, olhe o que ele quer.' };
    if (g.say?.actions) g.say = { mood: 'normal', title: 'Vez do rival', text: 'Olhe o que ele vai mexer.' };
    board.setInteractive(null);
    const bot = other(g.me);
    g.clock?.run(bot);
    draw();
    keep(g);
    // Com relógio, pensa um pouco mais. Com pouco tempo, corre.
    const slow = g.clock ? (g.clock.get(bot) < 20000 ? 150 : 600 + Math.random() * 1800) : 900 + Math.random() * 700;
    try {
      const [uci] = await Promise.all([getEngine().botMove(g.chess.fen(), g.elo, { style: rivalById(g.rival, g.elo).style }), wait(slow)]);
      if (!live(g, turn)) return;
      const m = board.move(uci);
      g.chess.move(m.san);
      g.clock?.pause();
      g.clock?.bonus(bot);
      if (checkEnd()) return;
      keep(g);
      myTurn(g);
    } catch (err) {
      if (!live(g, turn)) return;
      console.error(err);
      g.over = true;
      g.clock?.pause();
      store.update((s) => { delete s.current; });
      await dialog({ title: 'A IA parou', body: 'O motor de xadrez não respondeu. Esta partida não conta no seu Elo.' });
      if (g === game) setup();
    }
  }

  // ---- botões ----

  async function hint(g) {
    const { turn } = g;
    let s;
    try { s = await g.study; } catch { return; }
    if (!s?.line || !live(g, turn) || g.phase !== 'vez' || g.hint) return;
    g.hint = true;
    g.helps += 1;
    const from = s.line.move.slice(0, 2);
    board.mark([{ sq: from, kind: 'hint' }]);
    g.say = { mood: 'normal', title: 'Dica', text: `Olhe ${the(g.chess.get(from).type)} em ${from}. Para onde vai?` };
    keep(g);
    draw();
  }

  async function offerDraw(g) {
    const { turn } = g;
    const ply = g.chess.history().length;
    if (ply - g.drawAt < 10) { toast('Espere uns lances para pedir de novo.'); return; }
    g.drawAt = ply;
    const { nome } = rivalById(g.rival, g.elo);
    let mine;
    try { mine = scoreValue((await getEngine().analyse(g.chess.fen(), { depth: 10 })).lines[0]); } catch { return; }
    if (!live(g, turn)) return;
    if (mine >= 100 || (ply >= 60 && Math.abs(mine) < 60)) finish(0.5, 'Empate combinado.');
    else toast(`${nome} não quer empate.`);
  }

  async function resign(g) {
    const ok = await dialog({ title: 'Desistir da partida?', body: 'Conta como derrota.', actions: [{ label: 'Continuar jogando', value: false }, { label: 'Desistir', value: true, primary: true }] });
    if (ok && g === game && !g.over) finish(0, 'Você desistiu.');
  }

  // ---- fim ----

  function checkEnd() {
    const c = game.chess;
    if (!c.isGameOver()) return false;
    if (c.isCheckmate()) finish(c.turn() === game.me ? 0 : 1, 'Xeque-mate.');
    else finish(0.5, c.isStalemate() ? 'Rei afogado.' : c.isInsufficientMaterial() ? 'Falta peça para dar mate.' : c.isThreefoldRepetition() ? 'Posição repetida três vezes.' : 'Cinquenta lances sem captura.');
    return true;
  }

  function flag(color) {
    const g = game;
    if (g.over) return;
    const mine = color === g.me;
    if (!canMate(g.chess, other(color))) finish(0.5, `${mine ? 'Seu tempo acabou' : 'O tempo do rival acabou'}, mas falta peça para dar mate.`);
    else finish(mine ? 0 : 1, mine ? 'Seu tempo acabou.' : 'O tempo do rival acabou.');
  }

  async function finish(score, why) {
    const g = game;
    g.over = true;
    g.phase = 'fim';
    g.clock?.pause();
    board.setInteractive(null);
    board.clear();
    const rec = record(g, score, why);
    g.rec = rec;
    g.say = { mood: score === 1 ? 'feliz' : score ? 'normal' : 'triste', title: why, text: 'Agora veja a revisão da partida.' };
    play(score === 1 ? 'win' : 'end');
    draw();
    const diff = rec.eloAfter - rec.eloBefore;
    // Mate: deixa ver o rei cair antes da janela.
    if (g.chess.isCheckmate() && !calm()) await wait(1000);
    if (g !== game || !board.el.isConnected) return;
    const elo = h('span', {}, String(rec.eloAfter));
    if (diff) setTimeout(() => countTo(elo, rec.eloBefore, rec.eloAfter), 250);
    const v = await dialog({
      title: score === 1 ? 'Você ganhou' : score ? 'Empate' : 'Você perdeu',
      body: h('div.center', {}, sagaz(g.say.mood), score === 1 && h('div.selo-fim', {}, ['vitoria', g.chess.isCheckmate() && 'mate'].filter(Boolean).map((id) => h('span', {}, seloSvg(id), SELOS[id].nome))), h('p', {}, why), h('p.big', {}, 'Elo ', elo, ' ', h('span', { class: diff >= 0 ? 'up' : 'down' }, `${diff >= 0 ? '+' : ''}${diff}`)), g.helps > 0 && h('p.muted', {}, worth(g.helps))),
      actions: [{ label: 'Revisar partida', value: 'rev', primary: true }, { label: 'Revanche', value: 'again' }, { label: 'Ver tabuleiro', value: null }],
    });
    if (g !== game) return;
    if (v === 'rev') nav(`jogar/revisao/${g.id}`);
    if (v === 'again') rematch(g);
  }

  // Mesmo rival, cores trocadas.
  function rematch(g) {
    Object.assign(pick, { rival: g.rival, elo: g.elo, time: g.time, color: other(g.me) });
    begin(pick.color);
  }

  // ---- desenho ----

  function draw() {
    if (!game) return;
    drawBars();
    drawPanel();
  }

  function drawClocks() {
    for (const [bar, c] of [[topBar, other(board.orientation)], [lowBar, board.orientation]]) {
      const t = bar.querySelector('.clock');
      if (!t || !game?.clock) continue;
      const ms = game.clock.get(c);
      t.textContent = mostra(ms);
      t.classList.toggle('on', game.clock.turn === c);
      t.classList.toggle('low', ms < 20000);
      if (c === game.me && ms < 20000 && ms > 0 && !game.lowSaid) { game.lowSaid = true; play('lowtime'); }
    }
  }

  function drawBars() {
    const g = game;
    const { profile, elo, prefs } = store.get();
    const hist = g.chess.history({ verbose: true });
    const sum = (c) => g.chess.board().flat().reduce((a, p) => (p && p.color === c && p.type !== 'k' ? a + VALUE[p.type] / 100 : a), 0);
    for (const [bar, c] of [[topBar, other(board.orientation)], [lowBar, board.orientation]]) {
      const mine = c === g.me;
      const r = rivalById(g.rival, g.elo);
      const took = hist.filter((m) => m.color === c && m.captured).map((m) => m.captured).sort((a, b) => VALUE[a] - VALUE[b]);
      const up = sum(c) - sum(other(c));
      fill(bar,
        mine ? h('span.me-face', {}, avatarSvg(profile.avatar)) : rosto(r),
        h('div.grow', {}, h('b', {}, mine ? profile.name : r.nome, h('span.muted', {}, ` ${mine ? g.rec?.eloAfter ?? elo.play : g.elo}`), !mine && g.phase === 'rival' && h('span.thinking', { role: 'img', 'aria-label': 'pensando' }, h('i'), h('i'), h('i'))),
          h('div.took', { 'aria-label': took.length ? `Capturou ${took.length}` : null }, took.map((t) => pieceSvg(other(c) + t, prefs.pieces)), up > 0 && h('small', {}, `+${up}`))),
        g.clock && h('span.clock', { role: 'timer', 'aria-label': mine ? 'Seu tempo' : 'Tempo do rival' }));
    }
    drawClocks();
  }

  function drawTools(g) {
    const o = options(g.chess);
    const chip = (name, moves) => h('button.chip', { disabled: !moves.length, onclick: () => board.arrows(moves.map((m) => ({ ...m, kind: 'hint' }))) }, name, h('b', {}, moves.length));
    return h('div.tools', {}, h('p.muted', {}, 'Agora você. Olhe nesta ordem:'), h('div.chips', {}, chip('Xeques', o.checks), chip('Capturas', o.captures), chip('Ameaças', o.attacks)));
  }

  function drawPanel() {
    const g = game;
    const moves = g.chess.history();
    const rows = [];
    for (let i = 0; i < moves.length; i += 2) rows.push(h('li', {}, h('span', {}, moves[i]), h('span', {}, moves[i + 1] || '')));
    const listEl = h('ol.moves', { 'aria-label': 'Lances' }, rows);
    const mine = g.phase === 'vez';
    const min = g.me === 'w' ? 2 : 3;
    const s = g.say;
    const btn = (ico, text, fn, off) => h('button.btn.small', { onclick: fn, disabled: !!off }, ico && icon(ico), text);
    fill(panel,
      s ? h('div.coach-row', { class: g.phase }, sagaz(s.mood), marca(h('div.bubble', { 'aria-live': 'polite' }, h('b', {}, s.title), h('p', { class: 'turn' }, s.text), s.note && h('small.muted', {}, s.note),
        s.actions && h('div.row', {}, s.actions.map(([t, fn, cls]) => h('button.btn.small', { class: cls || '', onclick: fn }, t))))))
        : h('div.card.quiet', {}, h('b', { class: 'turn' }, mine ? 'Sua vez' : 'Vez do rival')),
      g.tools && mine && drawTools(g),
      g.over && h('div.row', {}, h('button.btn.primary', { onclick: () => nav(`jogar/revisao/${g.id}`) }, 'Revisar partida'), h('button.btn', { onclick: () => rematch(g) }, 'Revanche'), h('button.btn', { onclick: setup }, 'Outro rival')),
      listEl,
      h('div.row.acts', {},
        !g.over && g.mode !== 'livre' && [btn('alvo', 'Dica', () => hint(g), !mine || g.hint), btn(null, 'Voltar lance', () => undo(g, 2), !mine || moves.length < min)],
        btn('girar', 'Girar', () => { board.setOrientation(other(board.orientation)); drawBars(); }),
        g.over ? btn(null, 'Copiar PGN', () => copyPgn(g.rec.pgn)) : [btn(null, 'Pedir empate', () => offerDraw(g), !mine || moves.length < 2), btn('bandeira', 'Desistir', () => resign(g))]),
      g.mode !== 'livre' && h('p.muted.note', {}, worth(g.helps)));
    listEl.scrollTop = listEl.scrollHeight;
  }

  return () => {
    onHide();
    removeEventListener('pagehide', onHide);
    removeEventListener('chessio:termo', onTerm);
    game?.clock?.pause();
    game = null;
    document.querySelectorAll('dialog.dialog').forEach((d) => d.remove());
    board.destroy();
  };
}
