import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from '../public/vendor/chess.js';
import { Engine, see, takeValue, pickHuman, scoreValue } from '../public/js/core/engine.js';
import { study, freshThreat, whyGood, whyText, compare, judge, say, explain, checkInfo, options, canMate, eloWeight, review, habitOf, worst, shouldWarn, tagFor } from '../public/js/core/coach.js';
import { LINHAS, lanceDoLivro, memoria } from '../public/js/data/livro.js';
import { nodePort } from './node-port.mjs';

const e = new Engine(nodePort);
after(() => e.destroy());
const play = (txt) => { const c = new Chess(); txt.split(' ').forEach((s) => c.move(s)); return c; };

test('troca: conta quem come e quem devolve', () => {
  assert.equal(see(new Chess('4k3/8/8/3r4/8/8/3R4/4K3 w - - 0 1'), 'd5'), 500);
  assert.equal(see(new Chess('4k3/8/4p3/3n4/8/8/3R4/4K3 w - - 0 1'), 'd5'), 0); // torre por cavalo defendido
  const c = new Chess('4k3/8/4p3/3n4/8/8/3R4/4K3 w - - 0 1');
  assert.equal(takeValue(c, c.moves({ verbose: true }).find((m) => m.to === 'd5')), -200);
});

test('ameaça: mate pastor', async () => {
  const s = await study(e, play('e4 e5 Bc4 Nc6 Qh5').fen());
  assert.equal(s.threat.kind, 'mate');
  assert.equal(s.threat.uci, 'h5f7');
  assert.equal(s.threat.text, 'O rival quer dar mate: dama come em f7.');
  assert.ok(s.threat.accept.includes('f7'));
});

test('ameaça: peça solta', async () => {
  // Torre preta em e8 ataca cavalo branco solto em e4.
  const s = await study(e, '4r3/5pkp/6p1/8/4N3/8/5PPP/3R2K1 w - - 0 1');
  assert.equal(s.threat.kind, 'captura');
  assert.equal(s.threat.text, 'A torre em e8 quer comer seu cavalo em e4 de graça.');
});

test('ameaça: garfo de cavalo', async () => {
  const s = await study(e, 'r3k2r/pp3ppp/5n2/1N6/8/8/PP3PPP/R3K2R b KQkq - 0 1');
  assert.equal(s.threat.kind, 'garfo');
  assert.equal(s.threat.uci, 'b5c7');
  assert.match(s.threat.text, /quer ir para c7 e atacar seu rei e sua torre/);
});

test('sem ameaça: não inventa', async () => {
  for (const c of [new Chess(), play('e4 e5'), play('d4 d5 Nf3 Nf6')]) assert.equal((await study(e, c.fen())).threat, null, c.fen());
});

test('toda ameaça dita é lance legal do rival', async () => {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let found = 0;
  for (let g = 0; g < 12; g += 1) {
    const c = new Chess();
    for (let i = 0; i < 30 && !c.isGameOver(); i += 1) {
      const ms = c.moves();
      c.move(ms[Math.floor(rnd() * ms.length)]);
      if (i < 6 || i % 3 || c.isGameOver()) continue;
      const { threat: t } = await study(e, c.fen(), { depth: 8 });
      if (!t) continue;
      found += 1;
      const p = c.fen().split(' ');
      p[1] = p[1] === 'w' ? 'b' : 'w';
      p[3] = '-';
      const r = new Chess(p.join(' '), { skipValidation: true });
      const m = r.move({ from: t.from, to: t.to, promotion: t.uci[4] });
      if (t.kind === 'mate' && t.mate === 1) assert.ok(r.isCheckmate());
      if (t.kind === 'captura') {
        assert.equal(c.get(t.sq).type, t.victim);
        assert.equal(c.get(t.sq).color, c.turn());
        if (t.free) assert.ok(!r.moves({ verbose: true }).some((x) => x.to === m.to));
      }
      if (t.kind === 'garfo') for (const x of t.hits) assert.ok(r.attackers(x.sq, m.color).includes(m.to));
    }
  }
  assert.ok(found > 10, `só ${found} ameaças`);
});

test('erro grave: não viu a ameaça', async () => {
  const before = await study(e, play('e4 e5 Bc4 Nc6 Qh5').fen());
  const j = await judge(e, before, 'g8f6');
  assert.equal(j.tag, 'grave');
  assert.equal(j.cause, 'ameaca');
  assert.equal(j.text, 'O rival dá mate: dama come em f7.');
  assert.ok(shouldWarn(j));
  const ok = await judge(e, before, 'g7g6');
  assert.ok(['otimo', 'bom'].includes(ok.tag));
  assert.ok(!shouldWarn(ok));
});

test('erro grave: o próprio lance abriu a chance', async () => {
  const before = await study(e, play('e4 e5 Nf3 Nc6').fen());
  const j = await judge(e, before, 'f3g5');
  assert.equal(j.cause, 'abriu');
  assert.equal(j.text, 'A dama em d8 come seu cavalo em g5 de graça.');
  assert.ok(shouldWarn(j));
});

test('chance perdida não vira aviso', async () => {
  const before = await study(e, '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1');
  const j = await judge(e, before, 'h2h3');
  assert.equal(j.cause, 'perdeu');
  assert.equal(j.text, 'Você podia dar mate: torre em e8.');
  assert.ok(!shouldWarn(j));
});

test('en passant fala a casa certa', () => {
  const x = explain('4k3/8/8/8/3Pp3/8/8/4K3 b - d3 0 1', { move: 'e4d3', cp: 100, mate: null, pv: ['e4d3'] });
  assert.equal(x.sq, 'd4');
  assert.match(say(x, 'pode'), /em d4/);
});

test('xeque diz como sair', () => {
  assert.equal(checkInfo(new Chess()), null);
  assert.match(checkInfo(new Chess('4k3/8/8/8/8/3n4/8/4K3 w - - 0 1')).text, /cavalo em d3 ataca seu rei\. Dá para fugir com o rei\./);
  assert.match(checkInfo(new Chess('4r1k1/8/8/8/8/8/3P1P2/3QKB2 w - - 0 1')).text, /tapar o caminho/);
});

test('xeques, capturas e ameaças', () => {
  const o = options(play('e4 e5 Nf3 Nc6 Bc4 Nf6'));
  assert.deepEqual(o.checks.map((m) => m.from + m.to), ['c4f7']);
  assert.deepEqual(o.captures.map((m) => m.from + m.to).sort(), ['c4f7', 'f3e5']);
  assert.ok(options(play('e4 d5 exd5 Qxd5')).attacks.some((m) => m.to === 'c3'));
});

test('relógio e Elo', () => {
  assert.ok(!canMate(new Chess('4k3/8/8/8/8/8/8/4KB2 w - - 0 1'), 'w'));
  assert.ok(!canMate(new Chess('4k3/8/8/8/8/8/8/4KB2 w - - 0 1'), 'b'));
  assert.ok(canMate(new Chess('4k3/8/8/8/8/8/7P/4K3 w - - 0 1'), 'w'));
  assert.deepEqual([0, 1, 2, 3].map(eloWeight), [1, 0.5, 0.5, 0]);
  assert.equal(tagFor(0.5, true), 'otimo');
});

test('revisão da partida', async () => {
  const c = play('e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#');
  const seen = [];
  const r = await review(e, c.pgn(), 'b', { depth: 10, onProgress: (p) => seen.push(p) });
  assert.equal(r.moves.length, 7);
  assert.equal(r.evals.length, 8);
  assert.equal(seen.at(-1), 1);
  assert.ok(r.evals.at(-1) > 9000); // brancas deram mate
  assert.equal(r.moves[5].tag, 'grave');
  assert.equal(r.moves[5].reply, 'h5f7');
  assert.deepEqual(worst(r, 'b'), [5]);
  const h = habitOf(r, 'b');
  assert.deepEqual([h.errors, h.missed, h.opened], [1, 1, 0]);
  assert.equal(await review(e, c.pgn(), 'b', { stopped: () => true }), null);
});

test('livro: tudo legal e nada muito ruim', async () => {
  const seen = new Set();
  for (const [min, max, , nome, txt] of LINHAS) {
    assert.ok(min < max);
    const c = new Chess();
    for (const san of txt.split(' ')) {
      const fen = c.fen();
      const m = c.move(san);
      if (seen.has(m.after)) continue;
      seen.add(m.after);
      const a = scoreValue((await e.analyse(fen, { depth: 11 })).lines[0]);
      const b = -scoreValue((await e.analyse(m.after, { depth: 11 })).lines[0]);
      assert.ok(a - b < 130, `${nome}: ${san} perde ${a - b}`);
    }
  }
  assert.ok(lanceDoLivro(new Chess().fen(), 300));
  assert.equal(lanceDoLivro('4k3/8/8/8/8/8/8/4K3 w - - 0 1', 500), null);
  assert.ok(memoria(2000) > memoria(300));
});

test('bot fraco come peça solta quase sempre', async () => {
  let n = 0;
  for (let i = 0; i < 40; i += 1) if ((await e.botMove('r1bqkb1r/pppp1ppp/2n2n2/4p1N1/4P3/8/PPPP1PPP/RNBQKB1R b KQkq - 0 4', 400)).endsWith('g5')) n += 1;
  // Cavalo em g5 está defendido aqui; só conta quando está solto.
  let free = 0;
  for (let i = 0; i < 40; i += 1) if ((await e.botMove('r1bqkbnr/pppp1ppp/2n5/4p1N1/4P3/8/PPPP1PPP/RNBQKB1R b KQkq - 0 3', 400)) === 'd8g5') free += 1;
  assert.ok(free >= 30, `comeu ${free} de 40`);
  assert.ok(n <= free);
});

test('bot não abre com h6 e torre em h7', async () => {
  let bad = 0;
  for (let i = 0; i < 30; i += 1) {
    const c = play('e4 e5 Nf3 h5'); // fora do livro
    const m = await e.botMove(c.fen(), 400);
    if (/^h1|^a1|^e1[^g]/.test(m)) bad += 1;
  }
  assert.ok(bad <= 4, `${bad} de 30`);
  assert.equal(pickHuman([{ move: 'a', cp: 0, mate: null, weight: 0 }, { move: 'b', cp: 0, mate: null }], 100, () => 0.01), 'b');
});

test('só pergunta de ameaça que o último lance criou', async () => {
  const at = async (...moves) => { const c = new Chess(); for (const m of moves) c.move(m); return freshThreat(e, await study(e, c.fen()), c.history({ verbose: true }).at(-1)); };
  // Dama acaba de mirar f7: nova.
  assert.equal((await at('e4', 'e5', 'Bc4', 'Nc6', 'Qh5')).uci, 'h5f7');
  // A dama já mirava f7 e o rival só mexeu um peão: velha.
  assert.equal(await at('e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'a6', 'a3'), null);
  // Sem ameaça nenhuma.
  assert.equal(await at('e4', 'e5', 'Nf3', 'Nc6'), null);
});

test('explica por que o lance é melhor', () => {
  const w = (moves, uci) => whyGood(play(moves).fen(), uci);
  assert.deepEqual(w('e4 e5', 'b1c3'), ['põe o cavalo no jogo', 'cuida do centro (e4 e d5)']);
  assert.deepEqual(w('e4 e5 Nf3 Nc6 Bc4 Bc5', 'e1g1'), ['guarda o rei no canto', 'põe a torre no jogo']);
  assert.ok(w('e4 e5 Bc4 Nc6 Qh5', 'g7g6').includes('evita o mate'));
  assert.ok(w('e4 e5 Bc4 Nc6 Qh5', 'g7g6').includes('ataca a dama em h5'));
  assert.ok(w('e4 e5 Nf3', 'b8c6').includes('salva o peão em e5'));
  assert.ok(w('e4 d5 exd5 Qxd5', 'b1c3').includes('ataca a dama em d5'));
  assert.deepEqual(whyGood('4k3/8/8/8/8/8/8/4K2R w - - 0 1', 'h1h7'), ['usa a coluna h, que está aberta']);
  assert.ok(w('e4 e5 Nf3 Nc6 d4 exd4 Nxd4 h6', 'd4c6').includes('troca o cavalo pelo cavalo em c6'));
  assert.match(whyText('4k3/8/8/8/8/8/8/4K3 w - - 0 1', 'e1d2'), /Não tem um motivo simples/);
  assert.equal(compare(20, -300), 'Com ele, o jogo fica igual. Com o lance jogado, você fica bem pior.');
  assert.equal(compare(10, 0), '');
});
