// Amigos, sem conta: cartão em imagem e desafio por link.
import { Chess } from '../../vendor/chess.js';
import { store } from '../core/store.js';
import { levelInfo, liveStreak, rankFor } from '../core/progress.js';
import { h, fill, toast, dialog } from '../core/ui.js';
import { icon, sagaz } from '../core/icons.js';
import { Board } from '../core/board.js';
import { getEngine } from '../core/engine.js';
import { pieceSvg } from '../core/pieces.js';
import { avatarMarkup } from '../core/avatar.js';
import { BADGES } from '../core/badges.js';
import { play } from '../core/sound.js';
import { MIN, MAX, START, duelPath, parseDuel, checkFen } from '../core/desafio.js';
import { repaint } from './ajustes.js';

export const POSITIONS = [
  ['Começo da partida', START],
  ['Gambito da Dama', 'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2'],
  ['Abertura Italiana', 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3'],
  ['Final de torre', 'r5k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1'],
  ['Final de peões', '4k3/5ppp/8/8/8/8/5PPP/4K3 w - - 0 1'],
];
const posName = (fen) => POSITIONS.find(([, f]) => f === fen)?.[0] || 'Posição montada';
const colorName = (c) => (c === 'w' ? 'brancas' : 'pretas');
const linkOf = (duel) => `${location.href.split('#')[0]}#/${duelPath(duel)}`;
const duels = () => (Array.isArray(store.get().duels) ? store.get().duels : []);
const same = (a, b) => a.color === b.color && a.elo === b.elo && a.fen === b.fen;
const resultText = (r) => `${r.score === 1 ? 'Ganhei' : r.score ? 'Empatei' : 'Perdi'} em ${r.moves} ${r.moves === 1 ? 'lance' : 'lances'}`;

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('Copiado.');
  } catch {
    dialog({ title: 'Copie o texto', body: h('textarea.copy-box', { readonly: true, rows: '4', 'aria-label': 'Texto para copiar', onfocus: (e) => e.target.select() }, text) });
  }
}

export default function mount(el, { params, nav }) {
  if (params[0] === 'desafio') return mountDuel(el, params.slice(1), nav);
  const offs = [];
  el.append(h('h1', {}, 'Amigos'),
    h('div.coach-row', {}, sagaz('feliz'), h('div.bubble', {}, h('b', {}, 'Ainda não tem conta aqui'), h('p', {}, 'Lista de amigos e partida ao vivo chegam junto com a conta. Por agora, mande seu cartão ou um desafio por link.'))),
    cardSection(offs), makeSection(offs, nav), historySection(offs));
  return () => offs.forEach((f) => f());
}

// ---- cartão ----

const loadSvg = (markup) => new Promise((ok, bad) => {
  const img = new Image();
  img.onload = () => ok(img);
  img.onerror = bad;
  img.src = `data:image/svg+xml,${encodeURIComponent(markup)}`;
});

function fit(ctx, text, max, size, weight) {
  let px = size;
  do { ctx.font = `${weight} ${px}px Rubik, sans-serif`; px -= 2; } while (ctx.measureText(text).width > max && px > 18);
}

async function paintCard(canvas, s) {
  const W = 1200;
  const H = 630;
  const wins = s.games.filter((g) => g.score === 1).length;
  const got = BADGES.filter((b) => s.badges?.[b.id]).length;
  const rank = rankFor(s.elo.play).name;
  const days = liveStreak(s.streak);
  const [ava] = await Promise.all([loadSvg(avatarMarkup(s.profile.avatar)), document.fonts.load('700 60px Rubik')]);
  // Pinta fora da tela e troca de uma vez.
  const off = h('canvas', { width: W, height: H });
  const c = off.getContext('2d');
  // Chão de losangos, como o da trilha. O mesmo verde do menu.
  c.fillStyle = '#1D3A2E';
  c.fillRect(0, 0, W, H);
  c.fillStyle = '#234636';
  for (let y = 0; y < 5; y += 1) {
    for (let x = 0; x < 5; x += 1) {
      const [cx, cy] = [x * 300, y * 180];
      c.beginPath();
      [[-150, 0], [0, -90], [150, 0], [0, 90]].forEach(([a, b]) => c.lineTo(cx + a, cy + b));
      c.fill();
    }
  }
  c.drawImage(ava, 72, 72, 300, 300);
  c.textBaseline = 'alphabetic';
  c.fillStyle = '#fff';
  fit(c, s.profile.name, 700, 84, 700);
  c.fillText(s.profile.name, 424, 182);
  c.fillStyle = '#FFB27A';
  c.font = '500 36px Rubik, sans-serif';
  c.fillText(`Faixa ${rank}, nível ${levelInfo(s.xp).level}`, 424, 244);
  if (s.profile.bio) {
    c.fillStyle = '#D5E2D9';
    fit(c, s.profile.bio, 700, 32, 400);
    c.fillText(s.profile.bio, 424, 306);
  }
  [[s.elo.play, 'Elo de treino'], [wins, wins === 1 ? 'vitória' : 'vitórias'], [days, days === 1 ? 'dia seguido' : 'dias seguidos'], [got, got === 1 ? 'conquista' : 'conquistas']].forEach(([v, t], i) => {
    const x = 72 + i * 232;
    if (i) { c.fillStyle = '#3F6351'; c.fillRect(x - 28, 452, 2, 92); }
    c.fillStyle = '#fff';
    c.font = '700 60px Rubik, sans-serif';
    c.fillText(String(v), x, 502);
    c.fillStyle = '#C6D6CB';
    c.font = '400 25px Rubik, sans-serif';
    c.fillText(t, x, 542);
  });
  c.font = '700 32px Rubik, sans-serif';
  c.textAlign = 'right';
  const io = c.measureText('IO').width;
  c.fillStyle = '#F58634';
  c.fillText('IO', 1140, 582);
  c.fillStyle = '#fff';
  c.fillText('Chess', 1140 - io, 582);
  canvas.width = W;
  canvas.height = H;
  canvas.getContext('2d').drawImage(off, 0, 0);
}

function cardSection(offs) {
  const canvas = h('canvas.my-card', { width: 1200, height: 630, role: 'img' });
  let turn = 0;
  const draw = async () => {
    const mine = (turn += 1);
    const s = store.get();
    const tmp = h('canvas');
    try {
      await paintCard(tmp, s);
    } catch (err) {
      console.error(err);
      return;
    }
    if (mine !== turn) return;
    canvas.getContext('2d').drawImage(tmp, 0, 0);
    canvas.dataset.ready = '1';
    canvas.setAttribute('aria-label', `Cartão de ${s.profile.name}, Elo de treino ${s.elo.play}`);
  };
  draw();
  offs.push(store.on(draw));
  const file = () => new Promise((ok) => { canvas.toBlob((b) => ok(new File([b], 'chessio-cartao.png', { type: 'image/png' })), 'image/png'); });
  const save = async () => {
    const url = URL.createObjectURL(await file());
    h('a', { href: url, download: 'chessio-cartao.png' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const share = async () => {
    try {
      await navigator.share({ files: [await file()], title: 'Meu cartão do ChessIO' });
    } catch (err) {
      if (err.name !== 'AbortError') toast('Não deu para compartilhar. Baixe a imagem.', { kind: 'bad' });
    }
  };
  const canShare = !!navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] });
  return h('section.card', {}, h('h3', {}, 'Seu cartão'), canvas,
    h('div.row', {}, h('button.btn.primary', { onclick: save }, 'Baixar imagem'), canShare && h('button.btn', { onclick: share }, 'Compartilhar'), h('a.btn', { href: '#/perfil/avatar' }, 'Mudar avatar')));
}

// ---- criar desafio ----

function makeSection(offs, nav) {
  const duel = { color: 'w', elo: Math.min(MAX, Math.max(MIN, Math.round(store.get().elo.play / 50) * 50)), fen: START };
  let own = false;
  const boardBox = h('div.board-box');
  const board = new Board(boardBox, { fen: duel.fen });
  offs.push(() => board.destroy());
  const label = h('b.big');
  const link = h('input.link', { readonly: true, 'aria-label': 'Link do desafio', onfocus: (e) => e.target.select() });
  const range = h('input', { type: 'range', min: String(MIN), max: String(MAX), step: '50', 'aria-label': 'Força da IA', oninput: (e) => { duel.elo = Number(e.target.value); draw(); } });
  range.value = String(duel.elo);
  const colors = h('div.seg');
  const spots = h('div.seg.spots');
  const err = h('p.down', { role: 'alert' });
  const fenIn = h('input.link', { placeholder: 'Cole a posição em FEN', 'aria-label': 'Posição em FEN', spellcheck: 'false', oninput: readFen });
  const fenBox = h('div.field', {}, fenIn, err);
  const send = h('button.btn.primary', { onclick: () => copy(`Desafio do ChessIO: jogue de ${colorName(duel.color)} contra a IA de Elo ${duel.elo}. Depois me conta como foi. ${linkOf(duel)}`) }, 'Copiar desafio');
  const go = h('button.btn', { onclick: () => nav(duelPath(duel)) }, 'Jogar também');

  function readFen() {
    let bad = '';
    try { duel.fen = checkFen(fenIn.value); } catch (e) { bad = fenIn.value.trim() ? e.message : ''; }
    err.textContent = bad;
    const ok = !bad && !!fenIn.value.trim();
    draw(ok);
  }
  function draw(ok = !own || (!err.textContent && !!fenIn.value.trim())) {
    label.textContent = duel.elo;
    repaint(colors, [['w', 'Brancas'], ['b', 'Pretas']].map(([c, t]) => h('button', { 'data-k': c, 'aria-pressed': String(duel.color === c), onclick: () => { duel.color = c; board.setOrientation(c); draw(); } }, pieceSvg(`${c}k`, store.get().prefs.pieces), t)));
    repaint(spots, POSITIONS.map(([name, fen]) => h('button', { 'data-k': name, 'aria-pressed': String(!own && duel.fen === fen), onclick: () => { own = false; duel.fen = fen; draw(true); } }, name)),
      h('button', { 'data-k': 'own', 'aria-pressed': String(own), onclick: () => { own = true; readFen(); fenIn.focus(); } }, 'Colar posição'));
    fenBox.hidden = !own;
    send.disabled = !ok;
    go.disabled = !ok;
    link.value = ok ? linkOf(duel) : '';
    if (ok && board.chess.fen() !== duel.fen) board.setFen(duel.fen, { animate: false, lastMove: null });
  }
  draw();
  return h('section.card', {}, h('h3', {}, 'Desafio por link'),
    h('p.muted', {}, 'Seu amigo joga contra a mesma IA, na mesma posição. Depois vocês comparam. O link leva só cor, força da IA e posição.'),
    h('div.make', {}, boardBox, h('div.make-form', {},
      h('div.field', {}, h('span', {}, 'Cor de quem joga'), colors),
      h('div.field', {}, h('span', {}, 'Força da IA'), label, range))),
    h('div.field', {}, h('span', {}, 'Posição'), spots, fenBox),
    link, h('div.row', {}, send, go));
}

function historySection(offs) {
  const host = h('section.card');
  const draw = () => {
    const all = duels();
    fill(host, h('h3', {}, 'Desafios que você jogou'),
      all.length ? h('ul.games', {}, all.slice(0, 10).map((d) => h('li', {}, h('a.game', { href: `#/${duelPath(d)}` },
        h('span.dot', { class: d.score === 1 ? 'win' : d.score ? 'draw' : 'loss' }),
        h('div.grow', {}, h('b', {}, `${posName(d.fen)}, IA ${d.elo}`), h('small.muted', {}, `${new Date(d.at).toLocaleDateString('pt-BR')}, de ${colorName(d.color)}`)),
        h('span', {}, resultText(d)))))) : h('p.muted', {}, 'Nenhum ainda.'));
  };
  draw();
  offs.push(store.on(draw));
  return host;
}

// ---- jogar desafio ----

function mountDuel(el, params, nav) {
  let duel;
  try {
    duel = parseDuel(params);
  } catch (err) {
    el.append(h('div.empty', {}, sagaz('triste'), h('h1', {}, 'Esse desafio não abre'), h('p.muted', {}, err.message), h('p.muted', {}, 'Peça para seu amigo copiar o link de novo.'),
      h('button.btn.primary', { onclick: () => nav('amigos') }, 'Ir para Amigos')));
    return null;
  }
  const boardBox = h('div.board-box');
  const panel = h('div.panel');
  el.append(h('div.duel', {}, panel, boardBox));
  const board = new Board(boardBox, { orientation: duel.color, onMove: userMove });
  let game = null; // { chess, over }
  intro();

  const say = (mood, title, ...kids) => fill(panel, h('div.coach-row', {}, sagaz(mood), h('div.bubble', {}, h('b', {}, title), ...kids)));
  function intro() {
    game = null;
    board.setInteractive(null);
    board.setFen(duel.fen, { animate: false, lastMove: null });
    const best = duels().filter((d) => same(d, duel)).sort((a, b) => b.score - a.score || (a.score === 1 ? a.moves - b.moves : b.moves - a.moves))[0];
    fill(panel, h('div.coach-row', {}, sagaz('normal'), h('div.bubble', {}, h('b', {}, `Desafio: IA de Elo ${duel.elo}`),
      h('p', {}, `${posName(duel.fen)}. Você joga de ${colorName(duel.color)}. Não mexe no seu Elo.`), best && h('p.muted', {}, `Sua melhor vez: ${resultText(best)}.`))),
    h('div.row', {}, h('button.btn.primary', { onclick: start }, 'Começar desafio'), h('button.btn', { onclick: () => nav('amigos') }, 'Voltar')));
  }
  function start() {
    game = { chess: new Chess(duel.fen), over: false, moves: 0 };
    board.setFen(duel.fen, { animate: false, lastMove: null });
    board.setInteractive(duel.color);
    status();
    if (game.chess.turn() !== duel.color) botTurn(game);
  }
  function status() {
    const mine = game.chess.turn() === duel.color;
    const last = game.chess.history().at(-1);
    say(mine ? 'normal' : 'pensa', mine ? 'Sua vez. O que o rival quer?' : 'Pensando…', h('p.muted', {}, `IA de Elo ${duel.elo}. ${last ? `Último lance: ${last}.` : 'Primeiro lance.'}`));
    panel.append(h('div.row', {}, h('button.btn.small', { onclick: resign }, icon('bandeira'), 'Desistir')));
  }
  function userMove(m) {
    if (!game || game.over || game.chess.turn() !== duel.color) return false;
    game.chess.move(m.san);
    game.moves += 1;
    const g = game;
    if (!ended()) { status(); queueMicrotask(() => botTurn(g)); }
    return true;
  }
  async function botTurn(g) {
    try {
      const [uci] = await Promise.all([getEngine().botMove(g.chess.fen(), duel.elo), new Promise((r) => { setTimeout(r, 450); })]);
      if (g !== game || g.over) return;
      g.chess.move(board.move(uci).san);
      if (!ended()) status();
    } catch (err) {
      if (g !== game) return;
      console.error(err);
      await dialog({ title: 'A IA parou', body: 'O motor de xadrez não respondeu. Esta vez não conta.' });
      if (g === game) intro();
    }
  }
  async function resign() {
    const g = game;
    const ok = await dialog({ title: 'Desistir do desafio?', body: 'Conta como derrota no desafio. Seu Elo não muda.', actions: [{ label: 'Continuar jogando', value: false }, { label: 'Desistir', value: true, primary: true }] });
    if (ok && g === game && !g.over) finish(0);
  }
  function ended() {
    const c = game.chess;
    if (!c.isGameOver()) return false;
    finish(!c.isCheckmate() ? 0.5 : c.turn() === duel.color ? 0 : 1);
    return true;
  }
  function finish(score) {
    game.over = true;
    board.setInteractive(null);
    const r = { id: crypto.randomUUID(), at: new Date().toISOString(), ...duel, score, moves: game.moves, pgn: game.chess.pgn() };
    store.update((s) => { s.duels = [r, ...(Array.isArray(s.duels) ? s.duels : [])].slice(0, 50); });
    play(score === 1 ? 'win' : 'end');
    say(score === 1 ? 'feliz' : score ? 'normal' : 'triste', `${score === 1 ? 'Você ganhou' : score ? 'Empate' : 'Você perdeu'}`, h('p', {}, `${resultText(r)}. Mande para seu amigo e comparem.`));
    panel.append(h('div.row', {},
      h('button.btn.primary', { onclick: () => copy(`${resultText(r)} de ${colorName(duel.color)} contra a IA de Elo ${duel.elo} no ChessIO. Agora você: ${linkOf(duel)}`) }, 'Copiar resultado'),
      h('button.btn', { onclick: intro }, 'Jogar de novo'), h('button.btn', { onclick: () => nav('amigos') }, 'Voltar')));
  }
  return () => { game = null; board.destroy(); };
}
