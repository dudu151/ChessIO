import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Chess } from '../public/vendor/chess.js';
import { Engine } from '../public/js/core/engine.js';
import * as bank from '../public/js/data/puzzles/bank.js';
import { explain } from '../public/js/data/puzzles/solver.js';
import { MATES, LEVELS } from '../public/js/data/mates.js';
import { nodePort } from './node-port.mjs';

const read = (name) => JSON.parse(readFileSync(new URL(`../public/js/data/puzzles/${name}.json`, import.meta.url)));
const go = (c, u) => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
// Posição com o rei de quem não joga em xeque é impossível. E derruba o motor.
function legal(fen) {
  const c = new Chess(fen);
  const p = fen.split(' ');
  p[1] = p[1] === 'w' ? 'b' : 'w';
  p[3] = '-';
  const o = new Chess();
  o.load(p.join(' '), { skipValidation: true });
  assert.ok(!o.inCheck(), `posição impossível ${fen}`);
  return c;
}

test('banco: tamanho, faixas, temas e nenhum repetido', () => {
  const all = bank.BANDS.flatMap((b) => read(b).map((r) => ({ ...bank.unpack(r), band: b })));
  assert.ok(all.length >= 3800, String(all.length));
  assert.equal(new Set(all.map((p) => p.id)).size, all.length);
  assert.ok(all.filter((p) => p.elo < 1200).length > all.length / 2);
  for (const p of all) assert.equal(bank.bandOf(p.elo), p.band, p.id);
  for (const t of bank.THEMES) assert.ok(all.filter((p) => p.themes.includes(t.c)).length >= 100, t.id);
});

for (const band of bank.BANDS) {
  test(`banco ${band}: posição legal, solução jogável, mate é mate, ameaça existe`, () => {
    for (const p of read(band).map(bank.unpack)) {
      const c = legal(p.fen);
      const me = c.turn() === 'w' ? 'b' : 'w';
      go(c, p.moves[0]);
      assert.equal(c.turn(), me);
      if (p.threats.length) {
        const f = c.fen().split(' ');
        f[1] = f[1] === 'w' ? 'b' : 'w';
        f[3] = '-';
        for (const t of p.threats) go(new Chess(f.join(' ')), t);
      }
      p.moves.slice(1).forEach((u) => go(c, u));
      assert.equal(p.moves.length % 2, 0, p.id);
      if (bank.isMate(p)) assert.ok(c.isCheckmate(), p.id);
      for (const n of '123') if (p.themes.includes(n)) assert.equal(p.moves.length, 2 * n, p.id);
    }
  });
}

test('escolha: perto do Elo, no tema, sem repetir', async () => {
  const load = async (b) => read(b).map(bank.unpack);
  const a = await bank.pick(500, { load });
  assert.ok(Math.abs(a.elo - 500) < 150);
  const g = await bank.pick(900, { load, theme: 'garfo', seen: { [a.id]: {} } });
  assert.ok(g.themes.includes('g'));
  assert.ok((await bank.pick(50, { load })).elo < 600);
  assert.ok((await bank.pick(3000, { load })).elo > 2200);
  for (const t of bank.THEMES) assert.ok(await bank.pick(400, { load, theme: t.id }), t.id);
});

test('puzzle do dia muda por dia e repete no mesmo dia', () => {
  const list = read(bank.DAILY_BAND);
  assert.equal(bank.dailyOf(list, '2026-12-26'), bank.dailyOf(list, '2026-12-26'));
  assert.notEqual(bank.dailyOf(list, '2026-12-26'), bank.dailyOf(list, '2026-12-27'));
});

test('erro volta amanhã, depois em dias espaçados', () => {
  const d0 = bank.dayNumber('2026-12-30');
  let r = bank.nextReview(null, false, '2026-12-30', 600);
  assert.equal(r.due, d0 + 1);
  assert.deepEqual(bank.dueList({ a: r }, '2026-12-30'), []);
  assert.deepEqual(bank.dueList({ a: r }, '2026-12-31'), [{ id: 'a', band: 600 }]);
  r = bank.nextReview(r, true, '2026-12-31', 600);
  assert.equal(r.due, d0 + 1 + 3);
  assert.equal(bank.nextReview(r, true, '2027-01-01', 600).due, r.due); // antes da hora não conta
  r = bank.nextReview(r, true, '2027-01-03', 600);
  r = bank.nextReview(r, true, '2027-01-10', 600);
  r = bank.nextReview(r, true, '2027-01-31', 600);
  assert.equal(r.due, undefined);
  assert.equal(bank.nextReview(null, true, '2026-12-30', 600).due, undefined);
});

test('teste de nível chega perto do Elo certo', () => {
  let s = 7;
  const rnd = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
  for (const real of [450, 700, 1100, 1700]) {
    let sum = 0;
    for (let k = 0; k < 200; k += 1) {
      const a = [];
      while (!bank.testDone(a)) {
        const elo = Math.min(2400, Math.max(400, bank.estimate(a).elo));
        a.push({ elo, ok: rnd() < 1 / (1 + 10 ** ((elo - real) / 400)) });
      }
      assert.ok(a.length >= 12 && a.length <= 15);
      sum += bank.estimate(a).elo;
    }
    assert.ok(Math.abs(sum / 200 - real) < 120, `${real} deu ${sum / 200}`);
  }
});

test('erro explica o castigo', () => {
  // Dama vai para casa atacada pelo peão.
  const before = '6k1/5ppp/8/8/8/3Q4/5PPP/6K1 w - - 0 1';
  const c = new Chess(before);
  go(c, 'd3g6');
  const lost = explain(c.fen(), [{ move: 'h7g6', pv: ['h7g6'], cp: 900, mate: null }], { mate: true });
  assert.match(lost.text, /captura sua dama em g6/);
  assert.equal(lost.reply, 'h7g6');
  assert.match(explain('7k/5Q2/8/8/8/8/8/6K1 b - - 0 1', [], {}).text, /empate/);
  assert.match(explain(c.fen(), [{ move: 'h7g6', pv: ['h7g6'], cp: null, mate: 2 }], {}).text, /mate em 2/);
});

test('guia: padrões são mate, passos são legais, treinos fecham', () => {
  assert.equal(new Set(MATES.map((m) => m.id)).size, 14);
  const real = read('mates');
  for (const m of MATES) {
    assert.ok(LEVELS.some((l) => l.id === m.level));
    assert.ok(legal(m.pattern.fen).isCheckmate(), `${m.id} padrão`);
    const c = legal(m.steps.fen);
    for (const s of m.steps.list) (s.moves || '').split(' ').filter(Boolean).forEach((x) => assert.ok(c.move(x), `${m.id} ${x}`));
    if (m.id !== 'pastor') assert.ok(c.isCheckmate(), `${m.id} passos`);
    if (m.kind === 'final') { for (const f of m.train.starts) assert.ok(!legal(f).isGameOver()); continue; }
    if (m.real) assert.ok(real[m.real].length >= 4, `${m.real} ${real[m.real]?.length}`);
    for (const t of m.train) {
      const g = legal(t.fen);
      t.moves.forEach((u) => go(g, u));
      assert.equal(t.moves.length % 2, 1);
      if (!t.defend) assert.ok(g.isCheckmate(), `${m.id} ${t.fen}`);
    }
    for (const p of (real[m.real] || []).map(bank.unpack)) {
      const g = legal(p.fen);
      p.moves.forEach((u) => go(g, u));
      assert.ok(g.isCheckmate(), p.id);
    }
  }
});

test('guia: o Stockfish confirma cada treino', async () => {
  const e = new Engine(nodePort);
  try {
    for (const m of MATES) {
      if (m.kind === 'final') {
        for (const f of m.train.starts) {
          const [l] = (await e.analyse(f, { depth: 14 })).lines;
          assert.ok(l.mate > 0 || l.cp > 150, `${m.id} ${f}`);
        }
        continue;
      }
      for (const t of m.train) {
        const { lines } = await e.analyse(t.fen, { depth: 14, multipv: 3 });
        if (t.defend) {
          const mine = lines.find((l) => l.move === t.moves[0]);
          assert.ok(mine && mine.cp > lines[0].cp - 60, `${m.id} defesa`);
        } else {
          assert.ok(lines[0].mate > 0, `${m.id} ${t.fen}`);
          assert.equal(lines[0].mate, (t.moves.length + 1) / 2, `${m.id} ${t.fen}`);
        }
      }
    }
  } finally { e.destroy(); }
});
