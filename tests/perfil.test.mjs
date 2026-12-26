import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEFAULTS } from '../public/js/core/store.js';
import { SETS, BOARDS, SHAPES, pieceName } from '../public/js/core/pieces.js';
import { avatarMarkup, cleanAvatar, PARTS } from '../public/js/core/avatar.js';
import { BADGES, badgeById, badgeState, newBadges, bestRun, isMate1, isUnlocked, needText } from '../public/js/core/badges.js';
import { START, checkFen, cleanFriend, duelPath, parseDuel } from '../public/js/core/desafio.js';
import { eloPoints, resultsByColor, activeDays } from '../public/js/pages/perfil.js';
import { POSITIONS } from '../public/js/pages/amigos.js';
import { Engine } from '../public/js/core/engine.js';
import { nodePort } from './node-port.mjs';

const css = readFileSync(new URL('../public/css/board.css', import.meta.url), 'utf8');
const fresh = () => structuredClone(DEFAULTS);
const game = (x = {}) => ({ id: 'a', at: '2026-12-10T15:00:00.000Z', me: 'w', botElo: 500, score: 1, pgn: '1. e4 e5 *', eloBefore: 500, eloAfter: 524, ...x });

// ---- desenho ----
const lum = (hex) => {
  const full = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join('') : hex.slice(1);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const vars = (selector) => {
  const out = {};
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!m[1].split(',').some((s) => s.trim().split('*/').at(-1).trim() === selector)) continue;
    for (const v of m[2].matchAll(/--(\w+):\s*(#[0-9A-Fa-f]{3,6})/g)) out[v[1]] = v[2];
  }
  return out;
};

test('9 jogos de peça e 10 tabuleiros. Os de sempre ficam livres', () => {
  assert.equal(Object.keys(SETS).length, 9);
  assert.equal(Object.keys(BOARDS).length, 10);
  for (const id of ['chiclete', 'classico', 'relevo', 'contorno', 'ficha']) assert.equal(SETS[id].need, undefined);
  for (const id of ['menta', 'madeira', 'oceano', 'ameixa', 'grafite', 'papel']) assert.equal(BOARDS[id].need, undefined);
  for (const [id, set] of Object.entries(SETS)) {
    for (const t of 'pnbrqk') {
      const d = set.draw(t);
      assert.ok(d.length > 50 && !/undefined|NaN/.test(d), `${id} ${pieceName(t)}`);
    }
  }
});

test('branca e preta separam em todo tabuleiro', () => {
  for (const id of Object.keys(SETS)) {
    const side = (c) => ({ ...vars(`.pc.${c}`), ...vars(`.set-${id}.${c}`) });
    const [w, b] = [side('white'), side('black')];
    const body = (v) => (id === 'ficha' ? v.d : id === 'contorno' && v === b ? v.o : v.f);
    const edge = (v) => (id === 'ficha' ? v.g : v.o);
    assert.ok(contrast(body(w), body(b)) >= 5, `${id}: branca e preta parecidas`);
    for (const board of Object.keys(BOARDS)) {
      const sq = { ...vars('.board'), ...vars(`[data-board="${board}"]`) };
      assert.ok(sq.lt && sq.dk);
      for (const v of [w, b]) {
        for (const s of [sq.lt, sq.dk]) {
          const c = Math.max(contrast(body(v), s), contrast(edge(v), s));
          assert.ok(c >= 2.8, `${id} some em ${board} ${s}: ${c.toFixed(2)}`);
        }
      }
    }
  }
});

test('avatar: dado torto vira padrão e nada entra no SVG', () => {
  const bad = { piece: '"><script>', color: 'red" onload="x', tint: '__proto__', back: 'constructor', frame: 3, extra: null };
  assert.deepEqual(cleanAvatar(bad), cleanAvatar(null));
  assert.ok(!/script|onload/.test(avatarMarkup(bad)));
  assert.equal(cleanAvatar({ piece: 'q', color: '#1CB0F6' }).color, '#1CB0F6'); // avatar velho
  for (const [k, items] of Object.entries(PARTS)) for (const v of Object.keys(items)) for (const piece of 'pnbrqk') assert.ok(!/undefined|NaN/.test(avatarMarkup({ piece, [k]: v })), `${k} ${v}`);
});

// ---- conquistas ----
test('conquistas: ids únicos, medalha certa, ninguém começa ganhando', () => {
  assert.ok(BADGES.length >= 20);
  assert.equal(new Set(BADGES.map((b) => b.id)).size, BADGES.length);
  assert.deepEqual(newBadges(fresh()), []);
  for (const need of [SETS, BOARDS, ...Object.values(PARTS)].flatMap((o) => Object.values(o)).map((i) => i.need).filter(Boolean)) {
    assert.ok(need.level || badgeById(need.badge), JSON.stringify(need));
    assert.equal(isUnlocked(need, fresh()), false);
    assert.ok(needText(need));
  }
  for (const b of BADGES) assert.ok(SHAPES[b.art] || /^[a-z]{4,}$/.test(b.art), b.id);
});

test('conquistas: cada regra', () => {
  const ids = (change) => { const s = fresh(); change(s); return newBadges(s).map((b) => b.id); };
  assert.deepEqual(ids((s) => { s.games = [game({ score: 0 })]; }), ['primeira-partida']);
  const mate = ids((s) => { s.games = [game({ botElo: 700, pgn: '[Event "#1"]\n\n1. f3 e5 2. g4 Qh4# 0-1' })]; });
  for (const id of ['primeira-vitoria', 'primeiro-mate', 'mate-rapido', 'gigante']) assert.ok(mate.includes(id), id);
  assert.ok(!ids((s) => { s.games = [game({ botElo: 699, pgn: '[Event "#1"]\n\n1. e4 *' })]; }).some((id) => ['primeiro-mate', 'gigante'].includes(id)));
  assert.ok(!ids((s) => { s.games = [game({ pgn: '21. Qh7# 1-0' })]; }).includes('mate-rapido'));
  assert.equal(bestRun([1, 1, 0.5, 1, 1, 1, 0].map((score) => game({ score }))), 3);
  assert.ok(ids((s) => { s.streak = { count: 1, best: 7, last: '2026-01-01' }; }).includes('dias-7'));
  assert.ok(ids((s) => { s.goal.today = 40; }).includes('meta'));
  assert.ok(!ids((s) => { s.elo.play = 600; }).includes('elo-600')); // só teste de nível não dá
  assert.ok(ids((s) => { s.elo.play = 600; s.games = Array.from({ length: 5 }, (_, i) => ({ id: String(i), me: 'w', score: 0, botElo: 500, at: '2026-12-01T00:00:00.000Z', pgn: '' })); }).includes('elo-600'));
  const m1 = ids((s) => { for (let i = 0; i < 10; i += 1) s.puzzles[`mate1-${i}`] = { ok: true, tries: 1 }; });
  assert.ok(m1.includes('mate1-10'));
  assert.equal(isMate1('x', { ok: true, mateIn: 1 }), true);
  assert.equal(isMate1('mate12-3', { ok: true }), false);
  assert.equal(isMate1('mate1-3', { ok: false }), false);
});

test('conquista ganha não some, e progresso não passa do fim', () => {
  const s = fresh();
  s.badges['elo-600'] = '2026-12-01T00:00:00.000Z';
  assert.equal(badgeState(badgeById('elo-600'), s).done, true);
  s.xp = 1e6;
  assert.equal(badgeState(badgeById('nivel-5'), s).pct, 1);
});

// ---- perfil ----
test('gráfico, cores e calendário saem só do que foi gravado', () => {
  assert.deepEqual(eloPoints([]), []);
  const games = [game({ eloBefore: 524, eloAfter: 500, score: 0, me: 'b' }), game({ eloBefore: null }), game()];
  assert.deepEqual(eloPoints(games).map((p) => p.elo), [500, 524, 500]);
  assert.deepEqual(resultsByColor(games), { w: { win: 2, draw: 0, loss: 0 }, b: { win: 0, draw: 0, loss: 1 } });
  const s = fresh();
  s.streak = { count: 3, best: 3, last: '2027-01-01' };
  assert.deepEqual([...activeDays(s)].sort(), ['2026-12-30', '2026-12-31', '2027-01-01']);
  s.games = [game({ at: 'lixo' })];
  assert.equal(activeDays(s).size, 3);
});

// ---- desafio ----
test('desafio: vai e volta igual', () => {
  for (const [, fen] of POSITIONS) {
    assert.equal(checkFen(fen), fen);
    const path = duelPath({ color: 'b', elo: 850, fen });
    assert.match(path, /^[\w./-]+$/);
    assert.deepEqual(parseDuel(path.split('/').slice(2)), { color: 'b', elo: 850, fen });
  }
});

test('desafio torto dá erro claro', () => {
  const ok = 'inicio';
  for (const p of [[], ['x', '800', ok], ['w', 'abc', ok], ['w', '100', ok], ['w', '9999', ok], ['w', '-5', ok], ['w', '800'], ['w', '800', 'nada'], ['w', '800', '<script>'], ['w', '800', 'x'.repeat(5000)],
    ['w', '800', '8.8.8.8.8.8.8.8_w_-_-_0_1'],
    ['w', '800', '4k3.8.8.8.8.8.4R3.4K3_w_-_-_0_1'], // rei já pode ser tomado
    ['w', '800', '7k.6Q1.6K1.8.8.8.8.8_b_-_-_0_1'], // já é mate
    ['w', '800', 'k7.8.QQQQQQQQ.QQQQQQQQ.8.8.8.K7_b_-_-_0_1']]) {
    assert.throws(() => parseDuel(p), /[a-z]/, JSON.stringify(p).slice(0, 80));
  }
});

test('posições de desafio são justas', async () => {
  const e = new Engine(nodePort);
  for (const [name, fen] of POSITIONS) {
    const r = await e.analyse(fen, { depth: 14 });
    assert.ok(r.lines[0].mate == null && Math.abs(r.lines[0].cp) < 120, `${name}: ${JSON.stringify(r.lines[0])}`);
  }
  e.destroy();
});

test('amigo de fora passa por limpeza', () => {
  assert.equal(cleanFriend({ name: 'x' }), null);
  assert.equal(cleanFriend({ id: '1', status: 'dono' }), null);
  assert.deepEqual(cleanFriend({ id: '1', status: 'amigo', name: 5, elo: { play: 612.4 }, since: 'x' }), {
    id: '1', handle: '', name: 'Jogador', avatar: cleanAvatar(null), elo: { play: 612, puzzle: null }, status: 'amigo', since: null, seenAt: null,
  });
  assert.equal(START.split(' ')[1], 'w');
});
