import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { Chess } from '../public/vendor/chess.js';
import { SOUNDS, climb, hz } from '../public/js/core/som/receitas.js';
import { KINDS, SLOT, FILE_RATE, pick } from '../public/js/core/som/madeira.js';
import { soundPrefs, canPlay, gainOf, pickSounds, startAt, moveSound, countRight } from '../public/js/core/som/regras.js';
import { play, preview } from '../public/js/core/sound.js';
import { merge, DEFAULTS } from '../public/js/core/store.js';

test('salvo antigo continua valendo', () => {
  const old = (sound) => merge(structuredClone(DEFAULTS), { v: 1, prefs: { sound } }).prefs;
  assert.deepEqual(soundPrefs(old(true)), { on: true, volume: 0.8, board: true, prize: true });
  assert.equal(soundPrefs(old(false)).on, false);
  assert.equal(canPlay('move', old(false)), false);
  assert.equal(soundPrefs({ soundVolume: 'x' }).volume, 0.8);
  assert.equal(soundPrefs({ soundVolume: 9 }).volume, 1);
});

test('grupos desligam separados e volume zero cala', () => {
  assert.equal(canPlay('move', { soundBoard: false }), false);
  assert.equal(canPlay('win', { soundBoard: false }), true);
  assert.equal(canPlay('win', { soundPrize: false }), false);
  assert.equal(canPlay('win', { soundVolume: 0 }), false);
  assert.equal(canPlay('toString', {}), false);
  assert.equal(gainOf(1), 1);
});

test('um de cada grupo, o mais importante', () => {
  assert.deepEqual(pickSounds(['right', 'solved', 'level', 'badge', 'check']), ['check', 'level']);
  assert.deepEqual(pickSounds(['win', 'move']), ['move', 'win']);
  assert.deepEqual(pickSounds(['right']), ['right']);
  const pris = Object.values(SOUNDS).map((s) => s.pri);
  assert.equal(new Set(pris).size, pris.length - 1); // só move e rival empatam
});

test('prêmio espera a madeira e som menor não corta fanfarra', () => {
  assert.equal(startAt(null, 'move', 5), 5);
  assert.equal(startAt({ name: 'move', at: 5 }, 'win', 5.01), 5 + SOUNDS.move.lead);
  assert.equal(startAt({ name: 'level', at: 5 }, 'move', 5.2), null);
  assert.equal(startAt({ name: 'level', at: 5 }, 'move', 6.5), 6.5);
  assert.equal(startAt({ name: 'solved', at: 5 }, 'level', 5.1), 5.1);
  assert.equal(startAt({ name: 'win', at: 5 }, 'level', 5.5), null);
});

test('som certo para cada lance', () => {
  const at = (fen, san, mine = true) => { const c = new Chess(fen); const m = c.move(san); return moveSound(m, c.inCheck(), mine); };
  assert.equal(at(undefined, 'e4'), 'move');
  assert.equal(at(undefined, 'e4', false), 'rival');
  assert.equal(at('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', 'O-O'), 'castle');
  assert.equal(at('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', 'O-O-O'), 'castle');
  assert.equal(at('4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1', 'exd5'), 'capture');
  assert.equal(at('8/P7/8/8/8/2k5/8/4K3 w - - 0 1', 'a8=N'), 'promote');
  assert.equal(at('4k3/P7/8/8/8/8/8/4K3 w - - 0 1', 'a8=Q'), 'check');
});

test('acertos seguidos sobem de tom e erro zera', () => {
  let run = { n: 0, ms: 0 };
  for (let i = 1; i <= 3; i += 1) run = countRight(run, 'right', 1000 * i);
  assert.equal(run.n, 3);
  assert.equal(countRight(run, 'win', 5000).n, 3);
  assert.equal(countRight(run, 'wrong', 5000).n, 0);
  assert.equal(countRight(run, 'right', 999999).n, 1);
  const top = (i) => climb(i).map(hz);
  for (let i = 0; i < 5; i += 1) assert.ok(top(i)[1] > top(i)[0], 'certo tem de subir');
  for (let i = 1; i < 5; i += 1) assert.ok(top(i)[0] > top(i - 1)[0] && top(i)[1] > top(i - 1)[1]);
  assert.deepEqual(climb(9), climb(4));
  assert.equal(Math.round(hz('C#5')), 554);
});

test('tudo em ré maior, como a vitória', () => {
  const code = readFileSync(new URL('../public/js/core/som/receitas.js', import.meta.url), 'utf8');
  const notes = [...code.matchAll(/'([A-G]#?)\d'/g)].map((m) => m[1]);
  assert.ok(notes.length > 60);
  assert.deepEqual([...new Set(notes)].filter((n) => !['D', 'E', 'F#', 'G', 'A', 'B', 'C#'].includes(n)), []);
});

test('código que faz a vitória não mudou', () => {
  const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8').replace(/export /g, '');
  const blocks = (s) => s.split(/\n(?=(?:const|function|\/\/) )/).map((b) => b.replace(/^ *\/\/.*$/gm, '').trim()).filter(Boolean);
  const now = (read('../public/js/core/som/instrumentos.js') + read('../public/js/core/som/receitas.js')).replace(/^ *\/\/.*$/gm, '');
  const old = blocks(read('./e2e/dados/win-aprovado.js').replace(/^.*\n/, '').replace('const SOUNDS = {\n', '// \n'));
  assert.ok(old.length > 12);
  for (const b of old) assert.ok(now.includes(b), `mudou: ${b.slice(0, 80)}`);
});

test('batida nunca repete a última e todas saem', () => {
  for (const n of Object.values(KINDS)) {
    const seen = new Set();
    let last;
    for (let i = 0; i < 400; i += 1) { const now = pick(n, last, Math.random()); assert.ok(now >= 0 && now < n && now !== last); seen.add(last = now); }
    assert.equal(seen.size, n);
  }
});

test('arquivo de madeira: leve, certo, sem estalo e com licença', () => {
  const b = readFileSync(new URL('../public/sons/madeira.wav', import.meta.url));
  assert.ok(b.length < 250 * 1024);
  assert.deepEqual([b.toString('latin1', 0, 4), b.readUInt16LE(20), b.readUInt16LE(22), b.readUInt32LE(24), b.readUInt16LE(34)], ['RIFF', 1, 1, FILE_RATE, 16]);
  const n = SLOT * FILE_RATE;
  const count = Object.values(KINDS).reduce((a, v) => a + v, 0);
  assert.equal((b.length - 44) / 2, n * count);
  const at = (i) => Math.abs(b.readInt16LE(44 + i * 2)) / 32768;
  for (let s = 0; s < count; s += 1) {
    const x = Array.from({ length: n }, (_, i) => at(s * n + i));
    const top = Math.max(...x);
    assert.ok(top > 0.3 && top < 0.89, `pico ${s}: ${top}`);
    assert.ok(x[0] < 0.01 && x.slice(-60).every((v) => v < 0.001), `estalo na ponta de ${s}`);
    assert.ok(x.findIndex((v) => v > top * 0.3) < FILE_RATE * 0.004, `batida ${s} atrasada`);
  }
  const credit = new URL('../public/sons/CREDITOS.md', import.meta.url);
  assert.ok(existsSync(credit) && /CC0/.test(readFileSync(credit, 'utf8')));
});

test('sem navegador não dá erro', async () => {
  play('move');
  play('nada');
  await preview('win');
});
