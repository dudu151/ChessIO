// Leitor de lição. Um passo por vez, faixa de certo ou errado, estrelas no fim.
import { Chess } from '../../vendor/chess.js';
import { store } from '../core/store.js';
import { addXp, completeLesson } from '../core/progress.js';
import { h, svg, fill, bar, dialog } from '../core/ui.js';
import { icon, sagaz } from '../core/icons.js';
import { Board } from '../core/board.js';
import { getEngine, passTurnFen, scoreValue, takeValue } from '../core/engine.js';
import { pieceName } from '../core/pieces.js';
import { play } from '../core/sound.js';
import { calm } from '../core/anim.js';
import { obra } from '../core/obra.js';
import { acha, marca } from '../core/glossario.js';
import { cover, player, markSeen, ytLink } from './videos.js';
import { VIDEOS } from '../data/videos.js';
import { NODES, UNITS, READY, isOpen, currentNode, skipPool } from '../data/trilha.js';

const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
const other = (c) => (c === 'w' ? 'b' : 'w');
const side = (c) => (c === 'w' ? 'brancas' : 'pretas');
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
const arrowOf = (uci, kind) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), kind });
const go = (c, uci) => c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
const paras = (t) => t.split('\n').map((p) => h('p', {}, p));
const load = async (unit) => (await import(`../data/licoes/${unit}.js`)).default;

const nota = (l, max = 1000) => Math.max(-max, Math.min(max, scoreValue(l)));

// Erro feio? prev: melhor linha antes do lance. chess: depois dele. reply: melhor resposta do rival, null se acabou.
// Ganho por muito, a nota do motor balança. Só é erro se ele toma algo ou se a vantagem some.
// Perdido por muito, a nota já bateu no chão: conta a peça que ele ainda ganha.
export function feio(prev, chess, reply) {
  const was = nota(prev);
  const value = reply ? -nota(reply) : 0;
  const m = reply && go(new Chess(chess.fen()), reply.move);
  if (was - value >= 200 && (value < 300 || (m?.captured && value < 600))) return true;
  return was < -600 && !!m?.captured && nota(prev, 3000) + nota(reply, 3000) >= 200 && takeValue(chess, m) >= 200;
}

const YT = 'https://www.youtube-nocookie.com';
const SKIP_STEPS = 8;
const SKIP_ERRORS = 2;
const HABIT = ['O que o lance dele mudou?', 'Ele tem xeque, captura ou ameaça?', 'Meu lance é seguro?'];

// Termos que ficam sem sublinhado antes da resposta. true: nenhum.
// Pergunta de ideia ("o que é o centro?"): a janelinha daria a resposta. Título: o próprio texto já ensina.
export function calados(step) {
  if (step.type === 'texto') return acha(step.title).map((x) => x.termo.id);
  if (step.type !== 'escolha') return [];
  if (!step.options.some((o) => o.move || o.legal || o.illegal || o.stalemate || o.loses)) return true;
  return step.options.flatMap((o) => acha(o.text).map((x) => x.termo.id));
}

// Lance em português: "dama toma em f7, mate".
function say(m, chess) {
  if (m.san.startsWith('O-O')) return m.san.startsWith('O-O-O') ? 'roque grande' : 'roque';
  const end = chess.isCheckmate() ? ', mate' : chess.inCheck() ? ', com xeque' : '';
  const turns = m.promotion ? ` e vira ${pieceName(m.promotion).toLowerCase()}` : '';
  return `${pieceName(m.piece).toLowerCase()} ${m.captured ? 'toma em' : 'para'} ${m.to}${turns}${end}`;
}

export default function mount(el, { params, nav }) {
  const id = params[0] || '';
  const leave = () => nav('aprender');
  let dead = false;
  let stop = null;
  const s = store.get();
  const jump = /^pular-(\w+)$/.exec(id)?.[1];
  const node = NODES.find((n) => n.id === id);
  const unit = UNITS.find((u) => u.id === (jump || node?.unit));

  const notice = (body, label = 'Voltar para a trilha') => fill(el, h('div.lesson-note', {}, body, h('button.btn.primary', { onclick: leave }, label)));
  if (!unit) notice(h('div.empty', {}, sagaz('triste'), h('h1', {}, 'Lição não existe'), h('p.muted', {}, 'O endereço está errado.')));
  else if (!READY.includes(unit.id)) notice(obra(node?.title || unit.title, 'Esta lição ainda não foi escrita. Enquanto isso, refaça uma lição ou jogue uma partida.'));
  else if (node && !isOpen(id, s.lessons, s)) notice(h('div.empty', {}, sagaz('pensa'), h('h1', {}, 'Lição fechada'), h('p.muted', {}, 'Faça as lições de antes, ou passe no teste para pular.')));
  else {
    (async () => {
      try {
        const data = jump ? await skipSteps(unit.id) : (await load(unit.id))[id];
        if (!dead) stop = run(el, { id, node, unit, jump, data, nav, leave });
      } catch (err) {
        console.error(err);
        if (!dead) notice(h('div.empty', {}, sagaz('triste'), h('h1', {}, 'A lição não abriu'), h('p.muted', {}, 'Veja a internet e tente de novo.')));
      }
    })();
  }
  return () => { dead = true; stop?.(); };
}

// Teste de pular: metade do que ficou para trás, metade da seção de chegada.
async function skipSteps(unitId) {
  const { before, section } = skipPool(unitId);
  const take = async (ids) => shuffle((await Promise.all(ids.map(load))).flatMap((u) => Object.values(u).flatMap((l) => l.steps))
    .filter((x) => ['lance', 'escolha', 'ameaca'].includes(x.type) && x.fen));
  const a = (await take(before)).slice(0, SKIP_STEPS / 2);
  const b = (await take(section)).filter((x) => !a.includes(x)).slice(0, SKIP_STEPS - a.length);
  return { xp: 10, steps: [...a, ...b] };
}

function run(el, { id, node, unit, jump, data, nav, leave }) {
  const queue = data.steps.map((step) => ({ step, again: false }));
  const total = queue.length;
  let solved = 0;
  let errors = 0;
  let asked = 0;
  let missed = 0;
  let alive = true;
  let token = 0; // muda a cada passo: corta resposta atrasada
  let board = null;
  let clean = null; // limpeza do passo
  let mainBtn = null;
  let picks = []; // opções no teclado
  let hintBtn = null;

  const progress = h('div.lesson-prog');
  const boardBox = h('div.board-box');
  const panel = h('div.lesson-panel');
  const body = h('div.lesson-body', {}, h('div.lesson-in', {}, boardBox, panel));
  const strip = h('footer.lesson-foot', { role: 'status', 'aria-live': 'polite' });
  const root = h('div.lesson', {},
    h('header.lesson-top', {}, h('button.lesson-x', { onclick: exit, 'aria-label': 'Sair da lição' }, icon('fechar')), progress),
    body, strip);
  fill(el, root);

  function onKey(e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    const t = e.target;
    if (e.key === 'Enter' && !e.repeat && (t.closest?.('.option[aria-pressed="true"]') || !t.closest?.('button, a, input, .sq'))) {
      if (mainBtn && !mainBtn.disabled) { e.preventDefault(); mainBtn.click(); }
    } else if (/^[1-4]$/.test(e.key) && picks[e.key - 1]) picks[e.key - 1].click();
    else if (e.key.toLowerCase() === 'd' && hintBtn?.isConnected && !hintBtn.disabled) hintBtn.click();
    else if (e.key === 'Escape' && !t.closest?.('.board')) exit();
  }

  async function exit() {
    if (!solved && !missed) { leave(); return; }
    const ok = await dialog({ title: 'Sair da lição?', body: 'O que você fez aqui não fica salvo.', actions: [{ label: 'Sair', value: true }, { label: 'Continuar', value: false, primary: true }] });
    if (ok && alive) leave();
  }

  const drawBar = () => fill(progress, bar(solved / total, { label: 'Progresso da lição' }));

  // ---- peças da tela ----

  function setBoard(fen, opts = {}) {
    board?.destroy();
    board = null;
    root.classList.toggle('solo', !fen);
    if (fen) board = new Board(boardBox, { fen, ...opts });
    return board;
  }

  const talk = (mood, menos, ...kids) => h('div.coach-row', {}, sagaz(mood), marca(h('div.bubble', {}, kids), { menos }));
  const bubble = (mood, ...kids) => talk(mood, [], ...kids);
  // Só quando a pergunta não diz a cor.
  const turnTag = (c, prompt = '') => !/\bde (brancas|pretas)\b/.test(prompt) && h('span.turn-tag', {}, h('i', { class: c === 'w' ? 'w' : 'b' }), `Você joga de ${side(c)}`);
  const againTag = (item) => item.again && h('span.tag', {}, 'De novo');
  // Na lição das palavras a caixa some: ela usa termo que ainda vai ser ensinado.
  const box = (title, list) => !data.semCaixa && marca(h('div.habit', {}, h('b', {}, title), h('ol', {}, list.map((t) => h('li', {}, t)))));
  const habit = () => box('Antes de responder', HABIT);

  function foot(kind, content, button) {
    strip.className = `lesson-foot ${kind}`;
    mainBtn = button;
    fill(strip, h('div.lesson-foot-in', {}, content && marca(h('div.say', {}, content)), button));
  }

  const mainButton = (label, onclick, props = {}) => h('button.btn.primary.lesson-go', { onclick, ...props }, label);

  // ---- passos ----

  function next() {
    if (!alive) return;
    clean?.();
    clean = null;
    token += 1;
    picks = [];
    hintBtn = null;
    drawBar();
    const item = queue.shift();
    if (!item) { finish(); return; }
    ({ texto, lance, escolha, ameaca, video, partida })[item.step.type](item.step, item, token);
    body.scrollTop = 0;
  }

  // ok: passo certo. Errado: volta no fim da lição.
  function grade(ok, item, title, ...text) {
    asked += 1;
    if (ok) solved += 1;
    else {
      errors += 1;
      missed += 1;
      if (jump) solved += 1;
      else queue.push({ step: item.step, again: true });
    }
    drawBar();
    body.scrollTop = 0;
    play(ok ? 'right' : 'wrong');
    const btn = mainButton('Continuar', next);
    foot(ok ? 'good' : 'bad', [h('b.say-title', {}, icon(ok ? 'certo' : 'fechar'), title), ...text], btn);
    btn.focus({ preventScroll: true });
  }

  function texto(step) {
    const b = setBoard(step.fen, { orientation: step.view || 'w' });
    if (b && step.last) b.setFen(step.fen, { lastMove: [step.last.slice(0, 2), step.last.slice(2, 4)] });
    if (step.marks) b?.mark(step.marks);
    if (step.arrows) b?.arrows(step.arrows);
    fill(panel, talk('normal', calados(step), h('h2', {}, step.title), paras(step.text)));
    foot('', null, mainButton('Continuar', () => { solved += 1; next(); }));
  }

  function openPosition(step, interactive, onMove) {
    const turn = step.fen.split(' ')[1];
    const b = setBoard(step.fen, { orientation: turn, interactive: interactive ? turn : null, onMove });
    if (step.last) b.setFen(step.fen, { lastMove: [step.last.slice(0, 2), step.last.slice(2, 4)] });
    b.squares.get(b.focusSq).focus({ preventScroll: true });
    return b;
  }

  function lance(step, item, mine) {
    const game = new Chess(step.fen);
    const me = game.turn();
    let ply = 0;
    let done = false;
    const b = openPosition(step, true, (m) => {
      if (done || mine !== token) return false;
      const want = step.line[ply];
      const probe = new Chess(game.fen());
      go(probe, m.uci);
      const endsInMate = probe.isCheckmate();
      if (m.uci === want) {
        go(game, m.uci);
        ply += 1;
        if (ply >= step.line.length) { done = true; queueMicrotask(() => win(m.uci)); } else queueMicrotask(reply);
        return true;
      }
      done = true;
      if (endsInMate || step.alt?.[(ply) / 2]?.includes(m.uci)) queueMicrotask(() => win(m.uci, endsInMate ? 'Também é mate.' : 'Esse lance também serve.'));
      else queueMicrotask(() => lose(m, probe));
      return true;
    });
    const live = h('p.live', { 'aria-live': 'polite' });
    hintBtn = h('button.btn.small', { onclick: () => {
      hintBtn.disabled = true;
      marca(fill(live, step.hint));
      b.mark([{ sq: step.line[ply].slice(0, 2), kind: 'hint' }]);
    } }, 'Dica');
    fill(panel, bubble('pensa', againTag(item), h('p.ask', {}, step.prompt), live), turnTag(me, step.prompt), habit(), h('div.row', {}, hintBtn));
    foot('', h('span.muted', {}, 'Mova a peça no tabuleiro.'), null);

    async function reply() {
      b.clear();
      b.setInteractive(null);
      live.textContent = 'Boa. Veja a resposta dele e continue.';
      await wait(550);
      if (mine !== token || !alive) return;
      go(game, step.line[ply]);
      b.move(step.line[ply]);
      ply += 1;
      hintBtn.disabled = false;
      b.setInteractive(me);
    }

    function win(uci, extra) {
      b.setInteractive(null);
      b.arrows([]);
      b.mark([{ sq: uci.slice(2, 4), kind: 'ok' }]);
      hintBtn.disabled = true;
      grade(true, item, 'Certo', extra && h('p', {}, extra), h('p', {}, step.why));
    }

    function lose(m, probe) {
      const fen = game.fen();
      const want = step.line[ply];
      b.setInteractive(null);
      hintBtn.disabled = true;
      const told = h('p.refute', {});
      const right = go(new Chess(fen), want);
      const after = new Chess(fen);
      go(after, want);
      grade(false, item, 'Errou', told, h('p', {}, h('b', {}, `O certo: ${say(right, after)}. `), step.why));
      b.mark([{ sq: m.to, kind: 'bad' }]);
      // Mostra o que o rival faz com o lance errado.
      (async () => {
        const [found] = await Promise.all([refute(probe).catch(() => null), wait(900)]);
        if (mine !== token || !alive) return;
        if (found) {
          marca(fill(told, found.text));
          b.setFen(probe.fen());
          b.arrows([arrowOf(found.uci, 'bad')]);
          await wait(1900);
          if (mine !== token || !alive) return;
        }
        b.setFen(fen, { lastMove: null });
        b.mark([]);
        b.arrows([arrowOf(want, 'ok')]);
      })();
    }
  }

  // Depois de um lance errado: a melhor resposta do rival, se ela machuca.
  async function refute(after) {
    if (after.isGameOver()) return null;
    const r = await getEngine().analyse(after.fen(), { depth: 10 });
    const l = r.lines[0];
    if (!l || nota(l) < 60) return null;
    const c = new Chess(after.fen());
    const m = go(c, l.move);
    return { uci: l.move, text: `Seu lance deixa ${say(m, c)}.` };
  }

  function escolha(step, item) {
    const b = setBoard(step.fen, { orientation: step.fen?.split(' ')[1] });
    if (b && step.last) b.setFen(step.fen, { lastMove: [step.last.slice(0, 2), step.last.slice(2, 4)] });
    const moveOf = (o) => o.move || o.legal || o.illegal || o.stalemate || o.loses;
    const options = shuffle(step.options);
    let pick = null;
    let done = false;
    picks = options.map((o, i) => h('button.option', { 'aria-pressed': 'false', onclick: () => {
      if (done) return;
      pick = o;
      picks.forEach((p, k) => p.setAttribute('aria-pressed', String(k === i)));
      check.disabled = false;
      if (b) b.arrows(moveOf(o) ? [arrowOf(moveOf(o), 'hint')] : []);
    } }, h('span.key', { 'aria-hidden': 'true' }, i + 1), h('span', {}, o.text)));
    const check = mainButton('Verificar', () => {
      if (done) return;
      done = true;
      const right = options.find((o) => o.ok);
      picks.forEach((p, k) => { p.disabled = true; if (options[k] === right) p.classList.add('good'); else if (options[k] === pick) p.classList.add('bad'); });
      if (b && moveOf(right)) b.arrows([arrowOf(moveOf(right), 'ok')]);
      if (pick === right) grade(true, item, 'Certo', h('p', {}, right.why));
      else grade(false, item, 'Errou', h('p', {}, pick.why), h('p', {}, h('b', {}, `O certo: ${right.text}.`)));
    }, { disabled: true });
    fill(panel, talk('pensa', calados(step), againTag(item), h('p.ask', {}, step.prompt)), step.fen && step.options.some((o) => o.move) && turnTag(step.fen.split(' ')[1], step.prompt), h('div.options', {}, picks));
    foot('', null, check);
  }

  function ameaca(step, item) {
    const b = openPosition(step, false);
    let done = false;
    const answer = (sq) => {
      if (done || !sq) return;
      done = true;
      const ok = step.targets.includes(sq);
      b.mark([...step.targets.map((t) => ({ sq: t, kind: ok ? 'ok' : 'threat' })), ...(ok ? [] : [{ sq, kind: 'bad' }])]);
      b.arrows((step.threat || []).map((m) => arrowOf(m, 'threat')));
      grade(ok, item, ok ? 'Certo' : 'Errou', !ok && h('p', {}, h('b', {}, `O certo: ${step.targets.join(' e ')}.`)), h('p', {}, step.why));
    };
    const click = (e) => answer(e.target.closest('.sq')?.dataset.sq);
    const key = (e) => { if (e.key === 'Enter' || e.key === ' ') click(e); };
    b.el.classList.add('tap');
    b.el.addEventListener('click', click);
    b.el.addEventListener('keydown', key);
    fill(panel, bubble('pensa', againTag(item), h('p.ask', {}, step.prompt)), turnTag(step.fen.split(' ')[1], step.prompt),
      box('Procure nesta ordem', ['Xeque que ele tem', 'Captura que ele tem', 'Ameaça de mate ou de garfo']));
    foot('', h('span.muted', {}, 'Toque uma casa do tabuleiro.'), null);
  }

  // Dá para pular. Não mexe em acerto nem em estrela.
  function video(step, item, mine) {
    setBoard(null);
    const min = VIDEOS.find((v) => v.id === step.id)?.min;
    const isSeen = () => !!store.get().videos[step.id]?.seenAt;
    const seen = isSeen();
    const btn = mainButton(seen ? 'Continuar' : 'Pular vídeo', () => { solved += 1; next(); });
    const note = h('p.video-note', { role: 'status' });
    const mark = h('button.btn.small', { onclick: () => done() }, 'Já vi');
    const stage = h('div.video-box', {}, h('button.video-play', { onclick: start, 'aria-label': `Tocar: ${step.title}` }, cover(step), h('span.video-big', {}, icon('video'))));
    fill(panel,
      bubble('normal', h('h2', {}, step.title), h('p.muted', {}, step.channel, min && ` · ${min} min`), step.lang === 'en' && h('span.tag', {}, 'Vídeo em inglês')),
      stage,
      h('div.row', {}, h('a.btn.small', { href: `${ytLink(step.id)}${step.start ? `&t=${Number(step.start)}` : ''}`, target: '_blank', rel: 'noopener' }, 'Abrir no YouTube'), mark),
      note);
    foot('', h('span.muted', {}, 'O vídeo ajuda, mas não vale estrela.'), btn);
    if (seen) drawSeen();

    function drawSeen() {
      fill(mark, icon('certo'), 'Visto');
      mark.disabled = true;
      btn.textContent = 'Continuar';
    }
    function done() {
      if (mine !== token || isSeen()) return;
      markSeen(step.id);
      drawSeen();
    }
    function trouble() { note.textContent = 'O vídeo não abriu aqui. Abra no YouTube, ou siga a lição.'; }

    function start() {
      if (navigator.onLine === false) { trouble(); return; }
      note.textContent = '';
      const frame = player(step, `&enablejsapi=1&origin=${encodeURIComponent(location.origin)}${step.start ? `&start=${Number(step.start)}` : ''}`);
      // O tocador só conta o que faz depois deste aviso.
      const tell = (msg) => frame.contentWindow?.postMessage(JSON.stringify({ id: step.id, channel: 'widget', ...msg }), YT);
      const ask = setInterval(() => tell({ event: 'listening' }), 500);
      let heard = false;
      const slow = setTimeout(trouble, 9000);
      const quiet = () => { clearInterval(ask); clearTimeout(slow); };
      const hear = (e) => {
        if (e.source !== frame.contentWindow || e.origin !== YT) return;
        let d;
        try { d = JSON.parse(e.data); } catch { return; }
        quiet();
        if (!heard) for (const f of ['onStateChange', 'onError']) tell({ event: 'command', func: 'addEventListener', args: [f] });
        heard = true;
        if (d?.event === 'onError') { trouble(); return; }
        note.textContent = '';
        if ((d?.event === 'onStateChange' ? d.info : d?.info?.playerState) === 0) done(); // 0: acabou
      };
      addEventListener('message', hear);
      clean = () => { quiet(); removeEventListener('message', hear); fill(stage); };
      fill(stage, frame);
      frame.focus();
    }
  }

  // ---- partida dentro da lição ----

  function partida(step, item, mine) {
    const goalText = { mate: 'Meta: dar xeque-mate.', vencer: 'Meta: ganhar a partida.', limpa: `Meta: ${step.moves} lances com no máximo ${step.erros} ${step.erros === 1 ? 'erro feio' : 'erros feios'}.` }[step.goal];
    const coach = step.coach !== false;
    let g = null;
    const b = setBoard(step.fen, { orientation: step.me, onMove: (m) => user(m) });
    const face = h('div');
    const meter = h('div.meter');
    const acts = h('div.row');
    fill(panel, face, meter, acts, coach && habit());
    clean = () => { g = null; };
    start();

    function start() {
      g = { chess: new Chess(step.fen), n: 0, bad: 0, undo: 0, over: false, busy: false };
      b.clear();
      b.setFen(step.fen, { lastMove: null });
      coachSay('normal', goalText, coach ? 'Antes de cada lance, pergunte o que ele quer.' : 'Sem ajuda desta vez. Pense nas três perguntas.');
      foot('', h('span.muted', {}, 'Mova a peça no tabuleiro.'), null);
      draw();
      if (g.chess.turn() === step.me) b.setInteractive(step.me); else bot(g);
    }

    function coachSay(mood, title, ...lines) { fill(face, bubble(mood, h('b', {}, title), lines.map((t) => h('p', {}, t)))); }

    function draw() {
      fill(meter, step.goal === 'limpa'
        ? [h('span', {}, 'Lances ', h('b', {}, `${Math.min(g.n, step.moves)}/${step.moves}`)), h('span', { class: g.bad ? 'down' : '' }, 'Erros feios ', h('b', {}, `${g.bad}/${step.erros}`))]
        : [h('span', {}, 'Lances ', h('b', {}, g.n)), h('span', {}, `Rival com Elo ${step.botElo}`)]);
      fill(acts,
        coach && !g.over && h('button.btn.small', { onclick: ask }, 'O que ele quer?'),
        h('button.btn.small', { onclick: again }, icon('girar'), 'Recomeçar'));
    }

    async function again() {
      const now = g;
      if (now.n > 2 && !now.over && !(await dialog({ title: 'Recomeçar a partida?', body: 'Esta partida some.', actions: [{ label: 'Recomeçar', value: true }, { label: 'Continuar', value: false, primary: true }] }))) return;
      if (mine === token && now === g) start();
    }

    // Mostra a ameaça do rival, só se for de verdade.
    async function ask() {
      const now = g;
      if (now.over || now.busy || now.chess.turn() !== step.me) return;
      now.busy = true;
      const fen = now.chess.fen();
      try {
        const pass = passTurnFen(now.chess);
        if (!pass) { coachSay('pensa', 'Você está em xeque', 'Primeiro saia do xeque.'); return; }
        const threat = (await getEngine().analyse(pass, { depth: 10 })).lines[0];
        const mineNow = (await getEngine().analyse(fen, { depth: 10 })).lines[0];
        if (now !== g || mine !== token || now.chess.fen() !== fen) return;
        if (threat && nota(threat) + nota(mineNow) >= 150) {
          const c = new Chess(pass);
          const m = go(c, threat.move);
          b.arrows([arrowOf(threat.move, 'threat')]);
          coachSay('pensa', 'Ele tem uma ideia', `Se você não fizer nada: ${say(m, c)}.`);
        } else coachSay('normal', 'Nada urgente', 'Melhore uma peça, ou ataque algo solto.');
      } catch (err) { broke(now, err); } finally { now.busy = false; }
    }

    function user(m) {
      const now = g;
      if (!now || now.over || now.busy || now.chess.turn() !== step.me) return false;
      const before = now.chess.fen();
      now.chess.move(m.san);
      b.arrows([]);
      now.busy = true;
      queueMicrotask(() => judge(now, before));
      return true;
    }

    async function judge(now, before) {
      b.setInteractive(null);
      if (now.chess.isGameOver()) {
        if (now.chess.isCheckmate() || !coach) { now.busy = false; now.n += 1; end(now); return; }
      }
      try {
        const was = (await getEngine().analyse(before, { depth: 10 })).lines[0];
        const reply = now.chess.isGameOver() ? null : (await getEngine().analyse(now.chess.fen(), { depth: 10 })).lines[0];
        if (now !== g || mine !== token) return;
        now.busy = false;
        now.n += 1;
        if (feio(was, now.chess, reply)) {
          now.bad += 1;
          draw();
          if (coach) { warn(now, before, reply); return; }
        }
        after(now);
      } catch (err) { broke(now, err); }
    }

    // Erro feio: mostra a resposta dele e deixa voltar.
    function warn(now, before, reply) {
      play('wrong');
      let why = now.chess.isStalemate() ? 'Isso empata: o rei dele não tem lance.' : 'Isso empata a partida.';
      if (reply) {
        const c = new Chess(now.chess.fen());
        const m = go(c, reply.move);
        why = `Agora ele pode jogar ${say(m, c)}.`;
        b.arrows([arrowOf(reply.move, 'bad')]);
      }
      coachSay('triste', 'Espere', why, 'Quer voltar o lance?');
      const back = h('button.btn.primary', { onclick: () => {
        now.undo += 1;
        now.bad -= 1;
        now.n -= 1;
        now.chess.undo();
        b.arrows([]);
        b.setFen(before, { lastMove: null });
        b.setInteractive(step.me);
        coachSay('pensa', 'Boa. Pense de novo', 'O que ele quer? Meu lance é seguro?');
        draw();
      } }, 'Voltar lance');
      fill(acts, back, h('button.btn', { onclick: () => { b.arrows([]); draw(); after(now); } }, 'Jogar assim'));
      back.focus({ preventScroll: true });
    }

    const slips = (now) => Math.min(2, now.bad + (now.undo > 2 ? 1 : 0));
    const lost = (now) => step.goal === 'limpa' && now.bad > step.erros;

    function after(now) {
      draw();
      if (now.chess.isGameOver() || lost(now) || (step.goal === 'limpa' && now.n >= step.moves)) { end(now); return; }
      bot(now);
    }

    async function bot(now) {
      b.setInteractive(null);
      if (now.n || step.goal !== 'mate') coachSay('pensa', 'Pensando…');
      try {
        const [uci] = await Promise.all([getEngine().botMove(now.chess.fen(), step.botElo), wait(400)]);
        if (now !== g || mine !== token) return;
        const m = b.move(uci);
        now.chess.move(m.san);
        draw();
        if (now.chess.isGameOver()) { end(now); return; }
        coachSay('normal', `Ele jogou ${say(m, now.chess)}`, now.chess.inCheck() ? 'Você está em xeque.' : 'O que esse lance mudou?');
        b.setInteractive(step.me);
      } catch (err) { broke(now, err); }
    }

    function broke(now, err) {
      if (now !== g || mine !== token) return;
      console.error(err);
      now.over = true;
      b.setInteractive(null);
      coachSay('triste', 'O motor de xadrez parou', 'Toque em Recomeçar para tentar de novo.');
      draw();
    }

    async function end(now) {
      now.over = true;
      b.setInteractive(null);
      draw();
      const c = now.chess;
      // Mate: deixa ver o rei cair antes da faixa.
      if (c.isCheckmate() && !calm()) {
        coachSay('normal', 'Xeque-mate!');
        await wait(1000);
      }
      if (now !== g || mine !== token) return;
      const won = c.isCheckmate() && c.turn() !== step.me;
      const lostGame = c.isCheckmate() && !won;
      const retry = (title, text) => {
        missed += 1;
        errors += 1;
        play('wrong');
        coachSay('triste', title);
        const btn = mainButton('Tentar de novo', start);
        foot('bad', [h('b.say-title', {}, icon('fechar'), title), h('p', {}, text)], btn);
        btn.focus({ preventScroll: true });
      };
      // Só conta ao tocar em Continuar: quem recomeça joga por nota nova.
      const pass = (penalty, title, text) => {
        play(won && step.goal !== 'limpa' ? 'win' : step.goal === 'limpa' ? 'solved' : 'end'); // 'win' é só partida ganha
        coachSay(lostGame ? 'normal' : 'feliz', title);
        const btn = mainButton('Continuar', () => {
          solved += 1;
          errors += penalty;
          missed += penalty;
          next();
        });
        foot('good', [h('b.say-title', {}, icon('certo'), title), h('p', {}, text)], btn);
        btn.focus({ preventScroll: true });
      };
      const drawn = c.isStalemate() ? 'Rei afogado: sem lance e sem xeque.'
        : c.isThreefoldRepetition() ? 'A mesma posição apareceu três vezes.'
          : c.isInsufficientMaterial() ? 'Sobrou pouca peça para dar mate.' : 'Foram 50 lances sem peão andar e sem captura.';
      if (won) pass(slips(now), 'Xeque-mate. Você ganhou', `Em ${now.n} ${now.n === 1 ? 'lance' : 'lances'}.`);
      else if (step.goal === 'mate') retry(lostGame ? 'Você levou mate' : c.isStalemate() ? 'Rei afogado' : 'Empate', c.isStalemate() ? 'O rei dele ficou sem lance e sem xeque. Deixe sempre uma casa para ele, até o mate.' : lostGame ? 'Antes de cada lance, procure o xeque que ele tem.' : drawn);
      else if (lost(now)) retry('Erros demais', 'Tudo bem. Toque em "O que ele quer?" quando ficar na dúvida.');
      else if (lostGame && step.goal === 'limpa') retry('Você levou mate', 'Antes de cada lance, procure o xeque que ele tem.');
      else if (lostGame) pass(3, 'Você jogou até o fim', 'Desta vez ele ganhou. Vale uma estrela. Toque em Recomeçar para tentar outra vez.');
      else if (step.goal === 'vencer') pass(1, 'Empate', `${drawn} Dá para ganhar: toque em Recomeçar para tentar outra vez.`);
      else if (now.n < step.moves) retry('Empate cedo demais', `${drawn} A meta são ${step.moves} lances.`);
      else pass(slips(now), 'Meta batida', now.bad ? `Erros feios: ${now.bad}.` : 'Nenhum erro feio. Você pensou no rival.');
    }
  }

  // ---- fim ----

  function finish() {
    token += 1;
    setBoard(null);
    root.classList.add('ended');
    if (jump) { finishJump(); return; }
    const stars = errors === 0 ? 3 : errors <= 2 ? 2 : 1;
    const redo = !!store.get().lessons[id];
    const xp = redo ? Math.round(data.xp / 2) : data.xp;
    const right = asked ? Math.round(((asked - Math.min(asked, missed)) / asked) * 100) : null;
    completeLesson(id, stars, xp);
    play('lesson');
    const todo = currentNode(store.get().lessons, store.get());
    const after = todo && todo.id !== id && READY.includes(todo.unit) ? todo : null;
    fill(panel, party(), h('div.end', {}, sagaz('feliz'),
      h('h1', {}, stars === 3 ? 'Perfeito' : 'Lição completa'),
      h('div.end-stars', { role: 'img', 'aria-label': `${stars} de 3 estrelas` }, [1, 2, 3].map((n) => star(n <= stars, n))),
      h('p.muted', {}, stars === 3 ? 'Nenhum erro.' : stars === 2 ? 'Quase tudo certo. Refaça sem erro para ganhar 3 estrelas.' : 'Você chegou ao fim. Refaça para ganhar mais estrelas.'),
      h('div.end-nums', {}, h('div.num', {}, h('b', {}, `+${xp}`), h('span', {}, redo ? 'XP de revisão' : 'XP')), right != null && h('div.num', {}, h('b', {}, `${right}%`), h('span', {}, 'de acerto')))));
    const btn = mainButton(after ? 'Próxima lição' : 'Voltar para a trilha', () => (after ? nav(`licao/${after.id}`) : leave()));
    foot('', after && h('button.btn', { onclick: leave }, 'Ver a trilha'), btn);
    btn.focus({ preventScroll: true });
  }

  function finishJump() {
    const ok = errors <= SKIP_ERRORS;
    if (ok) {
      store.update((d) => { (d.unlocked ??= {})[unit.id] = new Date().toISOString(); });
      addXp(data.xp, 'Teste');
    }
    play(ok ? 'lesson' : 'wrong');
    fill(panel, ok && party(), h('div.end', {}, sagaz(ok ? 'feliz' : 'triste'),
      h('h1', {}, ok ? 'Você pulou para cá' : 'Ainda não'),
      h('p.big', {}, `${total - errors} de ${total}`),
      h('p.muted', {}, ok ? `A unidade "${unit.title}" está aberta. As de antes também.` : `Precisa de ${total - SKIP_ERRORS} certas. As lições de antes ensinam o que faltou.`)));
    const first = unit.nodes[0].id;
    const btn = ok ? mainButton('Começar a unidade', () => nav(`licao/${first}`)) : mainButton('Voltar para a trilha', leave);
    foot('', ok && h('button.btn', { onclick: leave }, 'Ver a trilha'), btn);
    btn.focus({ preventScroll: true });
  }

  addEventListener('keydown', onKey);
  next();
  return () => {
    alive = false;
    token += 1;
    clean?.();
    removeEventListener('keydown', onKey);
    board?.destroy();
  };
}

const star = (on, n) => {
  const s = svg(`<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9Z"/></svg>`);
  s.style.setProperty('--n', n);
  return s;
};

// Papel picado.
const party = () => h('div.party', { 'aria-hidden': 'true' }, Array.from({ length: 28 }, (_, i) => h('i', {
  style: { '--x': `${(i * 37) % 100}%`, '--d': `${(i % 7) * 0.11}s`, '--r': `${(i * 67) % 360}deg`, '--c': ['var(--brand)', 'var(--gold)', 'var(--orange)', 'var(--blue)', 'var(--ok)'][i % 5] },
})));
