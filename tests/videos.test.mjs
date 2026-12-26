import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from '../public/vendor/chess.js';
import { VIDEOS, QUIZ, TOPICS, LEVELS, LANGS } from '../public/js/data/videos.js';
import { UNITS, NODES } from '../public/js/data/trilha.js';
import { filterVideos, videosForNow } from '../public/js/pages/videos.js';

test('vídeos: formato, sem repetir, unidade existe', () => {
  assert.ok(VIDEOS.length >= 40);
  assert.equal(new Set(VIDEOS.map((v) => v.id)).size, VIDEOS.length);
  const units = new Set(UNITS.map((u) => u.id));
  for (const v of VIDEOS) {
    assert.match(v.id, /^[\w-]{11}$/);
    assert.ok(v.title && v.channel && v.min > 0, v.id);
    assert.ok(LANGS[v.lang] && TOPICS[v.topic] && LEVELS[v.level], v.id);
    assert.ok(units.has(v.unit), `${v.id}: unidade ${v.unit}`);
    assert.ok(QUIZ[v.quiz], `${v.id}: quiz ${v.quiz}`);
    assert.ok(v.why.length > 10 && v.why.length <= 120, `${v.id}: why`);
  }
  for (const u of units) assert.ok(VIDEOS.some((v) => v.unit === u), `${u} sem vídeo`);
});

test('perguntas: 1 a 3, opções diferentes, lição existe', () => {
  for (const [id, z] of Object.entries(QUIZ)) {
    assert.ok(z.ask.length >= 1 && z.ask.length <= 3, id);
    assert.ok(NODES.some((n) => n.id === z.lesson), `${id}: ${z.lesson}`);
    assert.ok(VIDEOS.some((v) => v.quiz === id), `${id} sem uso`);
    for (const a of z.ask) assert.equal(new Set([a.q, a.right, ...a.wrong, a.why]).size, 5, id);
  }
});

// Peças em português viram inglês para o chess.js.
const EN = { C: 'N', B: 'B', T: 'R', D: 'Q', R: 'K' };
const sans = (line) => line.split(/\s+/).filter((w) => !/^\d+\.+$/.test(w)).map((w) => w.replace(/^[CBTDR]/, (p) => EN[p]));
const run = (line) => { const c = new Chess(); for (const m of sans(line)) c.move(m); return c; };

test('linhas de lance valem no chess.js', () => {
  for (const [id, z] of Object.entries(QUIZ)) if (z.moves) assert.doesNotThrow(() => run(z.moves), id);
  // Mate pastor: as respostas erradas levam mate. A certa não.
  const start = '1. e4 e5 2. Dh5 Cc6 3. Bc4';
  for (const bad of ['Cf6', 'd6']) assert.ok(run(`${start} ${bad} 4. Dxf7`).isCheckmate(), bad);
  assert.throws(() => run(`${start} g6 4. Dxf7`));
  run('1. e4 e5 2. Cc3 Cf6 3. f4 d5');
  // Armadilha: as pretas pegam a dama de volta e ficam com peça a mais.
  run(`${QUIZ.armadilha.moves} 8. Dd2 Bxd2+ 9. Rxd2 Rxd8`);
  // Gambito aceito: Df3 ataca a8.
  run(`${QUIZ.gaceito.moves} Cc6 7. Dxc6+`);
});

test('filtro: tema, nível, língua e texto sem acento', () => {
  const all = { q: '', topic: '', level: '', lang: '' };
  assert.equal(filterVideos(all).length, VIDEOS.length);
  assert.ok(filterVideos({ ...all, lang: 'en' }).every((v) => v.lang === 'en'));
  assert.ok(filterVideos({ ...all, q: 'escoces' }).length >= 2);
  assert.ok(filterVideos({ ...all, topic: 'gambito', level: 'facil' }).every((v) => v.topic === 'gambito' && v.level === 'facil'));
  assert.deepEqual(filterVideos({ ...all, q: 'zzzz' }), []);
});

test('para você agora: unidade atual, não vistos primeiro', () => {
  const a = videosForNow({ lessons: {}, videos: {} });
  assert.equal(a.unit.id, 'pense');
  assert.ok(a.list.every((v) => v.unit === 'pense'));
  const b = videosForNow({ lessons: {}, videos: { [a.list[0].id]: { seenAt: 'x' } } });
  assert.notEqual(b.list[0].id, a.list[0].id);
  const done = Object.fromEntries(NODES.map((n) => [n.id, { stars: 1 }]));
  assert.equal(videosForNow({ lessons: done, videos: {} }).unit.id, 'mestre');
});
