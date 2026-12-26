// Partida contra a IA. Base: escolher nível, jogar, Elo e XP.
import { Chess } from '../../vendor/chess.js';
import { store } from '../core/store.js';
import { applyElo, addXp } from '../core/progress.js';
import { h, fill, dialog } from '../core/ui.js';
import { icon, galope } from '../core/icons.js';
import { Board } from '../core/board.js';
import { getEngine } from '../core/engine.js';
import { pieceSvg } from '../core/pieces.js';
import { play } from '../core/sound.js';

const MIN = 200;
const MAX = 3000;
const round50 = (n) => Math.min(MAX, Math.max(MIN, Math.round(n / 50) * 50));
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });

export default function mount(el) {
  const boardBox = h('div.board-box');
  const panel = h('div.panel');
  el.append(h('div.play', {}, boardBox, panel));
  const board = new Board(boardBox, { onMove: (m) => userMove(m) });
  let botElo = round50(store.get().elo.play);
  let color = 'w';
  let game = null; // { chess, me, elo, over }

  setup();

  function setup() {
    game = null;
    board.setInteractive(null);
    board.clear();
    board.setFen(new Chess().fen(), { lastMove: null });
    const mine = store.get().elo.play;
    const label = h('b.big', {}, botElo);
    const range = h('input', { type: 'range', min: String(MIN), max: String(MAX), step: '50', 'aria-label': 'Elo da IA' });
    range.value = String(botElo);
    range.oninput = () => { botElo = Number(range.value); label.textContent = botElo; };
    const quick = [['Mais fácil', -150], ['Meu nível', 0], ['Desafio', 200]];
    const colors = h('div.seg');
    const drawColors = () => fill(colors, [['w', 'Brancas'], ['r', 'Sorteio'], ['b', 'Pretas']].map(([c, t]) =>
      h('button', { 'aria-pressed': String(color === c), onclick: () => { color = c; board.setOrientation(c === 'b' ? 'b' : 'w'); drawColors(); } }, c === 'r' ? icon('girar') : pieceSvg(`${c}k`, store.get().prefs.pieces), h('span', {}, t))));
    drawColors();
    fill(panel,
      h('div.coach-row', {}, galope('normal'), h('div.bubble', {}, h('b', {}, 'Jogue contra o Galope'), h('p', {}, `Seu Elo é ${mine}. Ganhar de alguém mais forte dá mais Elo.`))),
      h('div.field', {}, h('span', {}, 'Força da IA'), label, range,
        h('div.row', {}, quick.map(([t, d]) => h('button.btn.small', { onclick: () => { botElo = round50(mine + d); range.value = String(botElo); label.textContent = botElo; } }, t)))),
      h('div.field', {}, h('span', {}, 'Sua cor'), colors),
      h('button.btn.primary.wide', { onclick: start }, 'Começar partida'));
  }

  function start() {
    const me = color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : color;
    game = { chess: new Chess(), me, elo: botElo, over: false };
    board.setOrientation(me);
    board.setFen(game.chess.fen(), { animate: false, lastMove: null });
    board.setInteractive(me);
    drawGame();
    if (me === 'b') botTurn(game);
  }

  function drawGame() {
    const moves = game.chess.history();
    const rows = [];
    for (let i = 0; i < moves.length; i += 2) rows.push(h('li', {}, h('span', {}, moves[i]), h('span', {}, moves[i + 1] || '')));
    const list = h('ol.moves', { 'aria-label': 'Lances' }, rows);
    const mine = game.chess.turn() === game.me;
    fill(panel,
      h('div.coach-row', {}, galope(game.over ? 'feliz' : mine ? 'normal' : 'pensa'), h('div.bubble', {}, h('b', {}, `Galope, Elo ${game.elo}`), h('p', { class: 'turn' }, mine ? 'Sua vez. O que o rival quer?' : 'Pensando…'))),
      list,
      h('button.btn', { onclick: resign }, icon('bandeira'), 'Desistir'));
    list.scrollTop = list.scrollHeight;
  }

  function userMove(m) {
    if (!game || game.over || game.chess.turn() !== game.me) return false;
    game.chess.move(m.san);
    drawGame();
    const g = game;
    if (!checkEnd()) queueMicrotask(() => botTurn(g));
    return true;
  }

  async function botTurn(g) {
    try {
      const [uci] = await Promise.all([getEngine().botMove(g.chess.fen(), g.elo), wait(450)]);
      if (g !== game || g.over) return;
      const m = board.move(uci);
      g.chess.move(m.san);
      drawGame();
      checkEnd();
    } catch (err) {
      if (g !== game) return;
      console.error(err);
      g.over = true;
      board.setInteractive(null);
      await dialog({ title: 'A IA parou', body: 'O motor de xadrez não respondeu. Esta partida não conta no seu Elo.' });
      if (g === game) setup();
    }
  }

  async function resign() {
    const g = game;
    const ok = await dialog({ title: 'Desistir da partida?', body: 'Conta como derrota.', actions: [{ label: 'Continuar jogando', value: false }, { label: 'Desistir', value: true, primary: true }] });
    if (ok && g === game && !g.over) finish(0, 'Você desistiu.');
  }

  function checkEnd() {
    const c = game.chess;
    if (!c.isGameOver()) return false;
    if (c.isCheckmate()) finish(c.turn() === game.me ? 0 : 1, 'Xeque-mate.');
    else finish(0.5, c.isStalemate() ? 'Rei afogado.' : c.isInsufficientMaterial() ? 'Falta peça para dar mate.' : c.isThreefoldRepetition() ? 'Posição repetida três vezes.' : 'Cinquenta lances sem captura.');
    return true;
  }

  async function finish(score, why) {
    const g = game;
    g.over = true;
    board.setInteractive(null);
    const elo = applyElo('play', g.elo, score);
    store.update((s) => s.games.unshift({
      id: crypto.randomUUID(), at: new Date().toISOString(), me: g.me, botElo: g.elo, score, why, pgn: g.chess.pgn(), eloBefore: elo.before, eloAfter: elo.after,
    }));
    if (g.chess.history().length >= 10) addXp(score === 1 ? 30 : score ? 20 : 12, 'Partida');
    play(score === 1 ? 'win' : 'wrong');
    drawGame();
    const diff = elo.after - elo.before;
    const again = await dialog({
      title: score === 1 ? 'Você ganhou' : score ? 'Empate' : 'Você perdeu',
      body: h('div.center', {}, galope(score === 1 ? 'feliz' : score ? 'normal' : 'triste'), h('p', {}, why), h('p.big', {}, `Elo ${elo.after} `, h('span', { class: diff >= 0 ? 'up' : 'down' }, `${diff >= 0 ? '+' : ''}${diff}`))),
      actions: [{ label: 'Ver tabuleiro', value: false }, { label: 'Jogar de novo', value: true, primary: true }],
    });
    if (g !== game) return;
    if (again) setup();
    else fill(panel.querySelector('.coach-row .bubble'), h('b', {}, why), h('button.btn.primary', { onclick: setup }, 'Jogar de novo'));
  }

  return () => { game = null; board.destroy(); };
}
