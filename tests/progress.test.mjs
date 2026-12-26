import test from 'node:test';
import assert from 'node:assert/strict';
import { levelInfo, levelCost, nextElo, nextStreak, liveStreak, rankFor, goalToday, applyPuzzle, puzzleLevel } from '../public/js/core/progress.js';
import { merge, DEFAULTS, store } from '../public/js/core/store.js';

test('nível sobe no XP certo', () => {
  assert.equal(levelInfo(0).level, 1);
  assert.equal(levelInfo(levelCost(1) - 1).level, 1);
  assert.equal(levelInfo(levelCost(1)).level, 2);
  assert.equal(levelInfo(105).level, 4); // menos de 3 dias com meta de 40
});

test('Elo: ganhar de forte vale mais', () => {
  assert.ok(nextElo(500, 700, 1) - 500 > nextElo(500, 300, 1) - 500);
  assert.equal(nextElo(500, 500, 0.5), 500);
  assert.equal(nextElo(100, 100, 0), 100); // piso
});

test('dias seguidos', () => {
  const a = nextStreak({ count: 3, best: 3, last: '2026-12-31' }, '2027-01-01');
  assert.deepEqual(a, { count: 4, best: 4, last: '2027-01-01' });
  assert.equal(nextStreak(a, '2027-01-01'), a);
  assert.equal(nextStreak(a, '2027-01-03').count, 1);
  assert.equal(liveStreak(a, '2027-01-02'), 4);
  assert.equal(liveStreak(a, '2027-01-03'), 0);
});

test('faixa por Elo e meta do dia', () => {
  assert.equal(rankFor(599).id, 'peao');
  assert.equal(rankFor(600).id, 'cavalo');
  assert.equal(rankFor(2500).id, 'rei');
  assert.equal(goalToday({ day: '2026-01-01', today: 30 }, '2026-01-02'), 0);
});

test('salvo antigo ganha campo novo e guarda o resto', () => {
  const m = merge(DEFAULTS, { xp: 9, prefs: { theme: 'dark' }, lessons: { a: { stars: 2 } } });
  assert.equal(m.xp, 9);
  assert.equal(m.prefs.theme, 'dark');
  assert.equal(m.prefs.pieces, DEFAULTS.prefs.pieces);
  assert.equal(m.lessons.a.stars, 2);
});

test('só partida tira Elo: puzzle errado baixa só o nível de treino', () => {
  const start = store.get().elo.puzzle;
  assert.deepEqual(applyPuzzle(500, 0), { before: start, after: start });
  const low = puzzleLevel();
  assert.ok(low < start);
  assert.equal(store.get().elo.play, 500);
  assert.equal(applyPuzzle(low, 0.5).after, start); // subir de volta não conta ponto de novo
  while (puzzleLevel() <= start) applyPuzzle(900, 1);
  assert.equal(store.get().elo.puzzle, puzzleLevel());
});

test('Elo online nasce vazio e não apaga o de treino salvo', () => {
  const s = merge(DEFAULTS, { elo: { play: 640, puzzle: 610 } });
  assert.deepEqual(s.elo, { play: 640, online: null, puzzle: 610 });
  assert.equal(puzzleLevel(s), 610);
});
