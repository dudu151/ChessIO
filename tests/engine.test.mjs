import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from '../public/vendor/chess.js';
import { parseInfo, pickHuman, temperature, passTurnFen, Engine } from '../public/js/core/engine.js';
import { nodePort } from './node-port.mjs';

test('lê linha do motor', () => {
  const i = parseInfo('info depth 8 seldepth 12 multipv 2 score mate -3 nodes 1 nps 1 hashfull 4 time 36 pv e2e4 e7e6');
  assert.deepEqual([i.rank, i.mate, i.cp, i.move], [2, -3, null, 'e2e4']);
  assert.equal(parseInfo('info depth 8 multipv 1 score cp 20 lowerbound nodes 1 pv e2e4'), null);
});

test('Elo baixo erra mais', () => {
  assert.ok(temperature(400) > temperature(800) && temperature(800) > temperature(1300));
  const lines = [{ move: 'bom', cp: 100, mate: null }, { move: 'ruim', cp: -200, mate: null }];
  const bad = (elo) => { let n = 0; for (let i = 0; i < 1000; i += 1) if (pickHuman(lines, temperature(elo), () => (i + 0.5) / 1000) === 'ruim') n += 1; return n; };
  assert.ok(bad(300) > bad(900));
});

test('motor acha mate em 1 e ameaça do rival', async () => {
  const e = new Engine(nodePort);
  try {
    const mate = await e.analyse('6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1', { depth: 8 });
    assert.equal(mate.bestmove, 'e1e8');
    assert.equal(mate.lines[0].mate, 1);
    // Mate pastor armado: pretas jogam, brancas querem h5f7.
    const c = new Chess('r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3');
    const threat = await e.analyse(passTurnFen(c), { depth: 8 });
    assert.equal(threat.bestmove, 'h5f7');
    // Duas buscas juntas entram na fila.
    const both = await Promise.all([e.botMove(new Chess().fen(), 500), e.botMove(new Chess().fen(), 1800)]);
    both.forEach((m) => assert.match(m, /^[a-h][1-8][a-h][1-8]$/));
  } finally {
    e.destroy();
  }
});
