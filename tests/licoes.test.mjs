// Confere toda lição: posição, linha, casa-alvo e lance certo (Stockfish).
import test from 'node:test';
import assert from 'node:assert/strict';
import { availableParallelism } from 'node:os';
import { Chess } from '../public/vendor/chess.js';
import { Engine, passTurnFen, scoreValue } from '../public/js/core/engine.js';
import { NODES, READY, UNITS, currentNode, isOpen, canSkip } from '../public/js/data/trilha.js';
import { feio } from '../public/js/pages/licao.js';
import { VIDEOS } from '../public/js/data/videos.js';
import { nodePort } from './node-port.mjs';

const TYPES = ['texto', 'lance', 'escolha', 'ameaca', 'video', 'partida'];
const GOALS = ['mate', 'vencer', 'limpa'];
const KINDS = ['ok', 'bad', 'hint', 'threat'];
const SQ = /^[a-h][1-8]$/;
const cap = (l) => Math.max(-1500, Math.min(1500, scoreValue(l)));
const go = (c, uci) => c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });

// Limpa a memória do motor antes: mesma posição, mesma resposta sempre.
const DEPTH = Number(process.env.DEPTH) || 14;
const look = (e, fen, multipv = 1) => e.analyse(fen, { depth: DEPTH, multipv, options: { 'Clear Hash': '' } });

const steps = [];
const units = {};
for (const id of READY) {
  units[id] = (await import(`../public/js/data/licoes/${id}.js`)).default;
  for (const [lesson, { steps: list }] of Object.entries(units[id])) list.forEach((s, i) => steps.push({ s, at: `${lesson} passo ${i + 1}` }));
}

// Vez do rival na mesma posição.
function rival(fen) {
  const pass = passTurnFen(new Chess(fen));
  assert.ok(pass, 'quem joga está em xeque: não serve para ameaça');
  return pass;
}

test('toda lição da trilha existe e tem tamanho certo', () => {
  for (const u of UNITS.filter((x) => READY.includes(x.id))) {
    assert.deepEqual(Object.keys(units[u.id]).sort(), u.nodes.map((n) => n.id).sort());
    for (const n of u.nodes) {
      const { xp, steps: list } = units[u.id][n.id];
      assert.ok(xp >= 10 && xp <= 40, `${n.id} xp`);
      if (n.type === 'partida') assert.equal(list.at(-1).type, 'partida', n.id);
      else {
        const k = list.filter((x) => x.type !== 'video').length; // vídeo é extra
        assert.ok(k >= 6 && k <= (n.id === 'pense-0' ? 12 : 10), `${n.id} tem ${k} passos`);
      }
    }
  }
  assert.equal(NODES.length, new Set(NODES.map((n) => n.id)).size);
});

test('o que está aberto: ordem, pulo e nivelamento', () => {
  assert.equal(currentNode({}).id, 'pense-0');
  assert.equal(currentNode({ 'pense-1': {} }).id, 'pense-2');
  assert.ok(isOpen('pense-1', {}) && !isOpen('pense-2', {}) && isOpen('pense-2', { 'pense-1': {} }));
  const jump = { lessons: {}, unlocked: { abrir: 'x' } };
  assert.equal(currentNode({}, jump).id, 'abrir-1');
  assert.ok(isOpen('mates1-5', {}, jump) && isOpen('abrir-1', {}, jump) && !isOpen('abrir-2', {}, jump));
  assert.ok(canSkip('tatica1', jump) && !canSkip('abrir', jump) && !canSkip('pense', { lessons: {} }) && !canSkip('ataque', jump));
  const placed = { lessons: {}, placement: { elo: 700 } };
  assert.equal(currentNode({}, placed).id, 'gambito1-1');
  assert.ok(isOpen('tatica2-5', {}, placed) && !isOpen('ataque-1', {}, placed));
});

test('posição legal, linha jogável, alvo real, texto completo', () => {
  for (const { s, at } of steps) {
    try {
      assert.ok(TYPES.includes(s.type), 'tipo');
      assert.doesNotMatch(JSON.stringify(s), /\p{Extended_Pictographic}/u, 'sem emoji');
      if (s.fen) {
        const c = new Chess(s.fen);
        const [king] = c.findPiece({ type: 'k', color: c.turn() === 'w' ? 'b' : 'w' });
        assert.ok(!c.isAttacked(king, c.turn()), 'rei de quem não joga está em xeque');
        if (s.last) assert.equal(c.get(s.last.slice(2, 4))?.color, c.turn() === 'w' ? 'b' : 'w', 'último lance é do rival');
      }
      for (const m of s.marks || []) assert.ok(SQ.test(m.sq) && KINDS.includes(m.kind));
      for (const a of s.arrows || []) assert.ok(SQ.test(a.from) && SQ.test(a.to) && KINDS.includes(a.kind));
      if (s.type === 'texto') assert.ok(s.title && s.text);
      else if (!['video', 'partida'].includes(s.type)) assert.ok(s.prompt?.length > 9, 'pergunta');
      if (s.type === 'lance') {
        assert.ok(s.hint && s.why?.length > 15 && s.line.length % 2 === 1, 'dica, porquê, linha ímpar');
        const c = new Chess(s.fen);
        s.line.forEach((m, i) => {
          if (i % 2 === 0) for (const a of s.alt?.[i / 2] || []) go(new Chess(c.fen()), a);
          assert.equal(go(c, m).lan, m);
        });
      }
      if (s.type === 'escolha') {
        assert.ok(s.options.length >= 2 && s.options.length <= 4);
        assert.equal(s.options.filter((o) => o.ok).length, 1, 'uma certa');
        for (const o of s.options) {
          assert.ok(o.text && o.why?.length > 10, 'opção com porquê');
          if (o.move) go(new Chess(s.fen), o.move);
          if (o.legal) go(new Chess(s.fen), o.legal);
          if (o.illegal) assert.throws(() => go(new Chess(s.fen), o.illegal), `${o.illegal} devia ser proibido`);
          if (o.stalemate) { const c = new Chess(s.fen); go(c, o.stalemate); assert.ok(c.isStalemate()); }
          if (o.loses) { const c = new Chess(s.fen); go(c, o.loses); assert.ok(c.moves().some((m) => m.endsWith('#')), 'devia levar mate em 1'); }
        }
        if (s.count) assert.equal(new Chess(s.fen).attackers(s.count.sq, s.count.by).length, s.count.n, 'conta de atacantes');
      }
      if (s.type === 'ameaca') {
        assert.ok(s.why?.length > 15 && s.targets.length);
        assert.deepEqual([...new Set(s.threat.map((m) => m.slice(2, 4)))].sort(), [...s.targets].sort());
        for (const m of s.threat) go(new Chess(rival(s.fen)), m);
      }
      if (s.type === 'partida') {
        assert.ok(GOALS.includes(s.goal) && 'wb'.includes(s.me) && s.botElo >= 200);
        if (s.goal === 'limpa') assert.ok(s.moves > 0 && s.erros >= 0);
      }
    } catch (err) {
      err.message = `${at}: ${err.message}`;
      throw err;
    }
  }
});

test('vídeo: um por unidade, da lista conferida, português ou com aviso', () => {
  const used = steps.filter(({ s }) => s.type === 'video');
  assert.equal(new Set(used.map(({ s }) => s.id)).size, used.length, 'vídeo repetido');
  assert.deepEqual(used.map(({ at }) => at.split('-')[0]).sort(), [...READY].sort());
  for (const { s, at } of used) {
    const v = VIDEOS.find((x) => x.id === s.id);
    assert.ok(v, `${at}: fora de data/videos.js`);
    assert.deepEqual([s.title, s.channel, s.lang], [v.title, v.channel, v.lang], at);
    assert.equal(v.unit, at.split('-')[0], at);
    assert.equal(s.start, undefined, `${at}: minuto sem prova`);
  }
});

test('erro feio: perde peça ou vantagem, sem aviso falso em jogo ganho', () => {
  const at = (fen, move, cp) => ({ c: new Chess(fen), reply: { move, cp, mate: null } });
  const cp = (n) => ({ cp: n, mate: null });
  const drop = at('rnb1kbnr/pppp1ppp/8/4p3/6q1/5N2/PPPP1PPP/RNB1KB1R w KQkq - 0 4', 'd2d3', -900);
  assert.ok(!feio(cp(850), drop.c, drop.reply), 'já ganho e nada tomado');
  const take = at('rnbqkbnr/ppp2ppp/8/3pp1Q1/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 0 3', 'd8g5', 900);
  assert.ok(feio(cp(50), take.c, take.reply), 'dama dada');
  assert.ok(!feio(cp(100), take.c, { move: 'd5e4', cp: 50, mate: null }), 'queda pequena');
  assert.ok(feio(cp(1000), take.c, null), 'empatar jogo ganho');
  assert.ok(!feio(cp(0), take.c, null), 'empate de igual');
  // Já perdido: dar outra peça ainda conta. Nota que só balança não conta.
  const lost = at('rnbqkbnr/ppp2ppp/8/3p2N1/8/8/PPPPPPPP/RNB1KB1R b KQkq - 0 3', 'd8g5', 1400);
  assert.ok(feio(cp(-1100), lost.c, lost.reply), 'peça dada em jogo perdido');
  assert.ok(!feio(cp(-1100), lost.c, { move: 'b8c6', cp: 1400, mate: null }), 'nada tomado');
});

async function lance(e, s) {
  const c = new Chess(s.fen);
  const end = new Chess(s.fen);
  s.line.forEach((m) => go(end, m));
  const mate = end.isCheckmate();
  for (const [i, m] of s.line.entries()) {
    if (i % 2 === 0) {
      const good = [m, ...(s.alt?.[i / 2] || [])];
      const { lines } = await look(e, c.fen(), good.length + 1);
      const n = (s.line.length - i + 1) / 2;
      if (mate) {
        assert.equal(lines.find((l) => l.move === m)?.mate, n, `${m} devia dar mate em ${n}`);
        for (const l of lines) if (!good.includes(l.move)) assert.ok(l.mate == null || l.mate < 0 || l.mate > n, `${l.move} também dá mate em ${l.mate}`);
      } else if (s.pedido) {
        // Nada muito melhor que o lance pedido.
        const c2 = new Chess(c.fen());
        go(c2, m);
        const v = -cap((await look(e, c2.fen())).lines[0]);
        assert.ok(cap(lines[0]) - v <= 50, `${m} vale ${v}, melhor vale ${cap(lines[0])}`);
      } else {
        const best = cap(lines[0]);
        assert.ok(good.includes(lines[0].move), `${m}: motor prefere ${lines[0].move}`);
        for (const g of good) {
          const l = lines.find((x) => x.move === g);
          assert.ok(l && best - cap(l) <= 120, `${g} é pior: ${l && cap(l)} contra ${best}`);
        }
        const other = lines.find((l) => !good.includes(l.move));
        if (other) assert.ok(best - cap(other) >= 100, `${other.move} também serve: ${cap(other)} contra ${best}`);
      }
    }
    go(c, m);
  }
}

async function escolha(e, s) {
  const moves = s.options.filter((o) => o.move);
  if (!moves.length) return;
  const gap = s.soft ? 25 : 100;
  const val = async (o) => {
    const c = new Chess(s.fen);
    go(c, o.move);
    if (c.isCheckmate()) return 1500;
    if (c.isDraw()) return 0;
    return -cap((await look(e, c.fen())).lines[0]);
  };
  const ok = moves.find((o) => o.ok);
  const top = ok ? await val(ok) : cap((await look(e, s.fen)).lines[0]);
  if (ok) {
    const best = cap((await look(e, s.fen)).lines[0]);
    assert.ok(best - top <= 120 || top >= 500, `certa ${ok.move} vale ${top}, melhor vale ${best}`);
  }
  for (const o of moves.filter((x) => !x.ok)) {
    const v = await val(o);
    assert.ok(top - v >= gap, `errada ${o.move} vale ${v}, certa vale ${top}`);
  }
}

async function ameaca(e, s) {
  const pass = rival(s.fen);
  const { lines } = await look(e, pass, s.threat.length + 1);
  assert.ok(s.threat.includes(lines[0].move), `rival prefere ${lines[0].move}`);
  const now = cap((await look(e, s.fen)).lines[0]);
  assert.ok(cap(lines[0]) + now >= 120, `ameaça fraca: ${cap(lines[0])} e ${now}`);
  const other = lines.find((l) => !s.targets.includes(l.move.slice(2, 4)));
  if (other) assert.ok(cap(lines[0]) - cap(other) >= 80 || (lines[0].mate === 1 && other.mate !== 1), `outra ameaça: ${other.move}`);
}

async function partida(e, s) {
  if (s.goal !== 'mate') return;
  const l = (await look(e, s.fen)).lines[0];
  const mine = s.fen.split(' ')[1] === s.me ? 1 : -1;
  assert.ok(cap(l) * mine > 400, 'posição não está ganha');
}

test('lance certo confere com o Stockfish', { timeout: 300000 }, async () => {
  const jobs = steps.filter(({ s }) => ({ lance, escolha, ameaca, partida })[s.type]);
  const bad = [];
  await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, async () => {
    const e = new Engine(nodePort);
    while (jobs.length) {
      const { s, at } = jobs.shift();
      try { await ({ lance, escolha, ameaca, partida })[s.type](e, s); } catch (err) { bad.push(`${at}: ${err.message}`); }
    }
    e.destroy();
  }));
  assert.deepEqual(bad.sort(), []);
});
