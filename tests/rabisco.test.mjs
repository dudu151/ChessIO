import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from '../public/vendor/chess.js';
import { toneOf, toggle, drawing } from '../public/js/core/rabisco.js';

test('cor sai de quem está na casa, e continua na linha', () => {
  const c = new Chess();
  assert.equal(toneOf('g1', c, 'w', []), 'meu');
  assert.equal(toneOf('g8', c, 'w', []), 'rival');
  assert.equal(toneOf('g8', c, 'b', []), 'meu');
  assert.equal(toneOf('e4', c, 'w', []), 'livre');
  assert.equal(toneOf('f6', c, 'w', [{ from: 'g8', to: 'f6', kind: 'rival' }]), 'rival');
});

test('repetir a seta apaga', () => {
  const a = { from: 'e2', to: 'e4', kind: 'meu' };
  assert.deepEqual(toggle([], a), [a]);
  assert.deepEqual(toggle([a], { ...a }), []);
});

test('cavalo dobra, resto vai reto, mesma casa vira círculo', () => {
  const xy = (s) => ['abcdefgh'.indexOf(s[0]), 8 - s[1]];
  const points = (from, to) => /polyline points="([^"]+)"/.exec(drawing({ from, to, kind: 'meu' }, xy))[1].split(' ').length;
  assert.equal(points('g1', 'f3'), 3);
  assert.equal(points('b1', 'd2'), 3);
  assert.equal(points('d1', 'h5'), 2);
  assert.match(drawing({ from: 'e4', to: 'e4', kind: 'livre' }, xy), /^<circle/);
});
