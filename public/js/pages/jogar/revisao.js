// Revisão da partida: gráfico, lances marcados, porquê e treino dos piores erros.
import { Chess } from '../../../vendor/chess.js';
import { store } from '../../core/store.js';
import { addXp } from '../../core/progress.js';
import { h, svg, fill, bar, dialog } from '../../core/ui.js';
import { icon, sagaz } from '../../core/icons.js';
import { Board } from '../../core/board.js';
import { Engine } from '../../core/engine.js';
import { review, habitOf, worst, judge, chance, moveName, whyGood, whyText, compare, sealsOffline } from '../../core/coach.js';
import { SELOS, seloSvg } from '../../core/selos.js';
import { anim, sparkle } from '../../core/anim.js';
import { play } from '../../core/sound.js';
import { marca } from '../../core/glossario.js';
import { rivalById } from './rivais.js';
import { copyPgn } from './registro.js';

// Elogio que merece dizer o motivo do próprio lance.
const PRAISE = ['brilhante', 'muitobom', 'unico', 'melhor'];

const explica = (id) => dialog({ title: SELOS[id].nome, body: h('div.center', {}, seloSvg(id, 'selo-grande'), h('p', {}, SELOS[id].frase)), actions: [{ label: 'Entendi', value: true, primary: true }] });

const arrow = (uci, kind) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), kind });

export function mountRevisao(el, id, nav) {
  const rec = store.get().games.find((g) => g.id === id);
  if (!rec) {
    fill(el, h('div.empty', {}, sagaz('triste'), h('h1', {}, 'Partida não achada'), h('p.muted', {}, 'Ela não está neste navegador.'), h('button.btn.primary', { onclick: () => nav('jogar') }, 'Jogar')));
    return null;
  }
  const chess = new Chess();
  chess.loadPgn(rec.pgn);
  const hist = chess.history({ verbose: true });
  const fens = hist.length ? [hist[0].before, ...hist.map((m) => m.after)] : [chess.fen()];
  const nome = rec.rivalName || rivalById(rec.rival, rec.botElo).nome;
  const mineAt = (i) => (i % 2 ? 'b' : 'w') === rec.me;

  const boardBox = h('div.board-box');
  const graph = h('div.graph');
  const navRow = h('div.row.steps');
  const top = h('div');
  const note = h('div.why', { 'aria-live': 'polite' });
  const movesEl = h('ol.moves.tagged', { 'aria-label': 'Lances' });
  const sum = h('div');
  const panel = h('div.panel', {}, top, note, movesEl, sum, h('div.row.acts', {},
    h('button.btn.small', { onclick: () => { board.setOrientation(board.orientation === 'w' ? 'b' : 'w'); drawSeal(false); } }, icon('girar'), 'Girar'),
    h('button.btn.small', { onclick: () => copyPgn(rec.pgn) }, 'Copiar PGN'),
    h('button.btn.small', { onclick: () => nav('jogar') }, 'Nova partida')));
  el.append(h('div.play.review', {}, h('div.board-col', {}, boardBox, navRow, graph), panel));
  const board = new Board(boardBox, { orientation: rec.me, onMove: (m) => tried(m) });
  const sealBox = h('div.selo-camada'); // por cima do tabuleiro
  boardBox.append(sealBox);

  let rev = rec.review || null;
  let seals = []; // um por lance. null = só havia esse lance
  let at = hist.length;
  let drill = null; // { list, k, solved, first, busy }
  let gone = false;
  const engine = new Engine();
  addEventListener('keydown', onKey);
  drawSteps();
  if (!hist.length) fill(top, h('p', {}, 'Esta partida acabou sem lances.'));
  else if (rev) ready();
  else run();
  show(at);

  async function run() {
    const prog = h('div.goal');
    const paint = (p) => fill(prog, bar(p, { label: 'Análise' }), h('b', {}, `${Math.round(p * 100)}%`));
    paint(0);
    fill(top, h('div.coach-row', {}, sagaz('pensa'), h('div.bubble', {}, h('b', {}, 'Revendo a partida'), h('p', {}, 'Pode ir passando os lances.'), prog)));
    try {
      rev = await review(engine, rec.pgn, rec.me, { onProgress: paint, stopped: () => gone });
    } catch (err) {
      if (gone) return;
      console.error(err);
      fill(top, h('div.coach-row', {}, sagaz('triste'), h('div.bubble', {}, h('b', {}, 'A análise parou'), h('p', {}, 'O motor de xadrez não respondeu. Abra a revisão de novo.'))));
      return;
    }
    if (gone || !rev) return;
    store.update((s) => { const g = s.games.find((x) => x.id === id); if (g) g.review = rev; });
    ready();
    show(at);
  }

  function ready() {
    seals = sealsOffline(rev, hist);
    const hab = habitOf(rev, rec.me);
    const bad = worst(rev, rec.me);
    const n = hab.errors;
    const lines = [
      n ? `${n} ${n === 1 ? 'erro' : 'erros'} nesta partida.` : 'Nenhum erro grande. Muito bem!',
      hab.missed > 0 && `Em ${hab.missed}, a ameaça do rival já estava no tabuleiro.`,
      hab.opened > 0 && `Em ${hab.opened}, seu lance deu a chance para ele.`,
      n - hab.missed - hab.opened > 0 && `Em ${n - hab.missed - hab.opened}, você tinha lance melhor.`,
    ];
    fill(top,
      h('div.coach-row', {}, sagaz(n ? 'normal' : 'feliz'), marca(h('div.bubble', {}, h('b', {}, rec.score === 1 && [seloSvg('vitoria'), ' '], `${rec.score === 1 ? 'Vitória' : rec.score ? 'Empate' : 'Derrota'} contra ${nome}`), lines.filter(Boolean).map((t) => h('p', {}, t)), hab.missed > 0 && h('p', {}, h('b', {}, 'Antes de jogar, pergunte: o que ele quer?'))))),
      bad.length > 0 && h('button.btn.primary.wide', { onclick: () => startDrill(bad) }, `Tente de novo: ${bad.length} ${bad.length === 1 ? 'posição' : 'posições'}`));
    fill(sum, drawTally());
    drawGraph();
  }

  // Quantos de cada selo, do aluno e do rival. Linha sem nenhum não aparece.
  function drawTally() {
    const n = (id, mine) => seals.filter((s, i) => s === id && mineAt(i) === mine).length;
    const num = (v) => h('b', { class: v ? '' : 'zero' }, v);
    return h('div.tally.selos', {}, h('div.linha.topo', {}, h('span', {}, 'Você'), h('span', {}, 'Toque para saber mais'), h('span', {}, 'Rival')),
      Object.entries(SELOS).map(([id, { nome: name }]) => {
        const [me, he] = [n(id, true), n(id, false)];
        return me + he > 0 && h('button.linha', { 'data-selo': id, 'aria-label': `${name}. Você: ${me}. Rival: ${he}.`, onclick: () => explica(id) }, num(me), h('span.meio', {}, seloSvg(id), name), num(he));
      }));
  }

  // ---- navegar ----

  function drawSteps() {
    const b = (t, label, to) => h('button.btn.small', { 'aria-label': label, onclick: () => { stopDrill(); show(to()); } }, t);
    fill(navRow, b('«', 'Começo', () => 0), b('‹', 'Lance anterior', () => at - 1), h('span.grow.center.muted'), b('›', 'Próximo lance', () => at + 1), b('»', 'Fim', () => hist.length));
  }

  function onKey(e) {
    if (drill || e.target.dataset?.sq || /INPUT|TEXTAREA/.test(e.target.tagName) || document.querySelector('dialog[open]')) return;
    if (e.key === 'ArrowLeft') show(at - 1);
    else if (e.key === 'ArrowRight') show(at + 1);
    else return;
    e.preventDefault();
  }

  function show(i) {
    at = Math.max(0, Math.min(hist.length, i));
    const m = hist[at - 1];
    board.clear();
    board.setInteractive(null);
    board.setFen(fens[at], { lastMove: m ? [m.from, m.to] : null });
    navRow.querySelector('span').textContent = `${at} de ${hist.length}`;
    drawMoves();
    drawNote(m, rev?.moves[at - 1]);
    drawSeal();
    graph.querySelector('.cursor')?.style.setProperty('left', `${(at / Math.max(1, hist.length)) * 100}%`);
  }

  // Selo no canto da casa do lance. Entra depois que a peça pousa.
  function drawSeal(enter = true) {
    const m = hist[at - 1];
    const id = seals[at - 1];
    fill(sealBox);
    if (drill || !m || !id) return;
    const white = board.orientation === 'w';
    const f = m.to.charCodeAt(0) - 97;
    const x = white ? f : 7 - f;
    const y = white ? 8 - m.to[1] : m.to[1] - 1;
    // Na borda entra um pouco, para não sair da tela.
    const el = h('button.selo-casa', { 'data-selo': id, 'aria-label': `${SELOS[id].nome}. O que é?`, style: { left: `${Math.min(97, (x + 0.9) * 12.5)}%`, top: `${Math.max(3, (y + 0.1) * 12.5)}%` }, onclick: () => explica(id) }, seloSvg(id));
    sealBox.append(el);
    if (!enter) return;
    anim(el.firstElementChild, [{ transform: 'scale(.2) rotate(-25deg)', opacity: 0 }, { transform: 'scale(1.3) rotate(6deg)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: 240, fill: 'backwards', easing: 'ease-out' });
    if (id === 'brilhante') sparkle(sealBox, x + 0.4, y - 0.4, 420);
  }

  function drawNote(m, r) {
    if (!m) { fill(note, h('p.muted', {}, 'Começo da partida.')); return; }
    const who = mineAt(at - 1) ? 'Você' : nome;
    const id = r && seals[at - 1];
    const kids = [h('p', {}, `${who}: ${moveName(m)}. `, id && h('button.selo-nome', { 'data-selo': id, onclick: () => explica(id) }, seloSvg(id), SELOS[id].nome))];
    if (r && !id) kids.push(h('p', {}, 'Só havia esse lance.'));
    // Erro com castigo na frase de baixo não repete.
    if (id && (!r.text || id === 'chance')) kids.push(h('p', {}, SELOS[id].frase, PRAISE.includes(id) && whyGood(m.before, m.lan).length > 0 && ` ${whyText(m.before, m.lan)}`));
    // Resposta calma do rival não explica nada: o porquê do melhor lance basta.
    if (r?.text && !/^A melhor resposta do rival é (?!.* come )/.test(r.text)) kids.push(h('p', {}, r.text, r.cause === 'ameaca' && ' Essa ameaça já estava lá.'));
    if (r?.best && r.drop >= 0.1 && id !== 'livro') {
      const best = new Chess(m.before).move({ from: r.best.slice(0, 2), to: r.best.slice(2, 4), promotion: r.best[4] });
      const s = m.color === 'w' ? 1 : -1;
      kids.push(h('p', {}, h('b', {}, `Melhor: ${moveName(best)}. `), whyText(m.before, r.best)));
      const diff = compare(rev.evals[at - 1] * s, rev.evals[at] * s, mineAt(at - 1) ? 'você' : nome);
      if (diff) kids.push(h('p', {}, diff));
      kids.push(h('p.muted', {}, `Seta verde: o melhor.${r.reply ? ' Seta vermelha: o castigo.' : ''}`));
      board.arrows([arrow(r.best, 'ok'), ...(r.reply ? [arrow(r.reply, 'bad')] : [])]);
    }
    marca(fill(note, kids));
  }

  function drawMoves() {
    const cell = (i) => {
      if (!hist[i]) return h('span');
      const t = rev?.moves[i].tag;
      const id = seals[i];
      return h('button', { class: t ? `t-${t}` : '', 'aria-current': at === i + 1 ? 'true' : null, 'aria-label': id ? `${hist[i].san}, ${SELOS[id].nome}` : hist[i].san, onclick: () => { stopDrill(); show(i + 1); } }, t && (id ? seloSvg(id) : h('span.sem-selo')), hist[i].san);
    };
    const rows = [];
    for (let i = 0; i < hist.length; i += 2) rows.push(h('li', {}, cell(i), cell(i + 1)));
    fill(movesEl, rows);
    const now = movesEl.querySelector('[aria-current]');
    if (now) movesEl.scrollTop = now.offsetTop - movesEl.offsetTop - movesEl.clientHeight / 2;
  }

  // Para cima = aluno melhor.
  function drawGraph() {
    const sign = rec.me === 'w' ? 1 : -1;
    const n = Math.max(1, hist.length);
    const y = (v) => (50 - 48 * chance(v * sign)).toFixed(1);
    const pts = rev.evals.map((v, i) => `${((i / n) * 100).toFixed(2)},${y(v)}`).join(' ');
    const dots = rev.moves.flatMap((m, i) => (mineAt(i) && (m.tag === 'grave' || m.tag === 'erro') ? [h('i', { class: `t-${m.tag}`, style: { left: `${((i + 1) / n) * 100}%`, top: `${y(rev.evals[i + 1])}%` } })] : []));
    fill(graph, h('small', {}, 'Você melhor'),
      h('div.plot', { onclick: (e) => { const b = e.currentTarget.getBoundingClientRect(); stopDrill(); show(Math.round(((e.clientX - b.left) / b.width) * n)); } },
        svg(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Vantagem durante a partida"><polygon points="0,100 ${pts} 100,100"/><line x1="0" y1="50" x2="100" y2="50"/><polyline points="${pts}"/></svg>`),
        dots, h('span.cursor', { style: { left: `${(at / n) * 100}%` } })),
      h('small', {}, 'Rival melhor'));
  }

  // ---- tente de novo ----

  function startDrill(list) {
    drill = { list, k: 0, solved: 0, first: true, busy: false };
    pose();
  }

  function stopDrill() {
    if (!drill) return;
    drill = null;
    ready();
  }

  function pose() {
    const i = drill.list[drill.k];
    drill.first = true;
    drill.done = false;
    fill(sealBox);
    board.clear();
    board.setOrientation(rec.me);
    const prev = hist[i - 1];
    board.setFen(hist[i].before, { lastMove: prev ? [prev.from, prev.to] : null });
    board.setInteractive(rec.me);
    talk('pensa', `Posição ${drill.k + 1} de ${drill.list.length}`, `${prev ? `Ele jogou ${moveName(prev)}. O que ele quer? ` : ''}Ache um lance melhor que ${moveName(hist[i])}.`, [['Ver resposta', answer], ['Sair', leave]]);
    fill(note);
  }

  const talk = (mood, title, text, acts) => marca(fill(top, h('div.coach-row', {}, sagaz(mood), h('div.bubble', { 'aria-live': 'polite' }, h('b', {}, title), h('p', {}, text), h('div.row', {}, acts.map(([t, fn, cls]) => h('button.btn.small', { class: cls || '', onclick: fn }, t)))))));
  const leave = () => { stopDrill(); show(at); };

  function tried(m) {
    if (!drill || drill.busy || drill.done) return false;
    check(drill, m.uci);
    return true;
  }

  async function check(d, uci) {
    const i = d.list[d.k];
    const r = rev.moves[i];
    d.busy = true;
    let ok = uci === r.best;
    let text = `É o melhor. ${whyText(hist[i].before, r.best)}`;
    if (!ok) {
      const value = rev.evals[i] * (rec.me === 'w' ? 1 : -1);
      try {
        const j = await judge(engine, { fen: hist[i].before, value, line: { move: r.best, pv: [r.best], cp: value, mate: null }, threat: null }, uci, { depth: 12 });
        ok = j.drop < 0.1;
        text = ok ? `Também serve. ${whyText(hist[i].before, uci)}` : j.cause === 'abriu' ? j.text : 'Ainda perde muito. Olhe o que o rival quer.';
      } catch (err) { console.error(err); text = 'O motor não respondeu. Tente de novo.'; }
    }
    if (gone || drill !== d) return;
    d.busy = false;
    if (ok) {
      play('right');
      if (d.first) d.solved += 1;
      solved('Isso!', text);
      return;
    }
    play('wrong');
    d.first = false;
    talk('triste', 'Não foi dessa vez', text, [['Ver resposta', answer], ['Sair', leave]]);
    setTimeout(() => { if (!gone && drill === d && !d.done && !d.busy) { board.setFen(hist[i].before, { lastMove: null }); board.setInteractive(rec.me); } }, 700);
  }

  function answer() {
    const i = drill.list[drill.k];
    if (drill.busy) return;
    drill.first = false;
    board.setFen(hist[i].before, { lastMove: null });
    board.arrows([arrow(rev.moves[i].best, 'ok')]);
    const best = new Chess(hist[i].before).move({ from: rev.moves[i].best.slice(0, 2), to: rev.moves[i].best.slice(2, 4), promotion: rev.moves[i].best[4] });
    solved('A resposta', `Era ${moveName(best)}. ${whyText(hist[i].before, rev.moves[i].best)} No jogo: ${rev.moves[i].text || 'esse lance perdia muito.'}`);
  }

  function solved(title, text) {
    drill.done = true;
    board.setInteractive(null);
    const last = drill.k + 1 >= drill.list.length;
    talk('feliz', title, text, [[last ? 'Terminar' : 'Próxima', last ? end : () => { drill.k += 1; pose(); }, 'primary']]);
  }

  function end() {
    const n = drill.solved;
    const g = store.get().games.find((x) => x.id === id);
    if (n && g && !g.redo) {
      store.update((s) => { s.games.find((x) => x.id === id).redo = true; });
      addXp(5 * n, 'Revisão');
    }
    leave();
  }

  return () => {
    gone = true;
    removeEventListener('keydown', onKey);
    engine.destroy();
    document.querySelectorAll('dialog.dialog').forEach((d) => d.remove());
    board.destroy();
  };
}
