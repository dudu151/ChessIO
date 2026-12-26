// Selos: cada regra com o Stockfish, e os casos que parecem e não são.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from '../public/vendor/chess.js';
import { Engine } from '../public/js/core/engine.js';
import { review, sealsOffline, habitOf } from '../public/js/core/coach.js';
import { LINHAS, noLivro } from '../public/js/data/livro.js';
import { SELOS } from '../public/js/core/selos.js';
import { nodePort } from './node-port.mjs';

// Revê e volta o selo de cada lance. Motor novo toda vez: a memória dele mexe em número de beira de faixa.
async function run(txt, fen) {
  const c = new Chess(fen);
  txt.split(' ').forEach((s) => c.move(s));
  const e = new Engine(nodePort);
  const rev = await review(e, c.pgn(), 'w');
  e.destroy();
  return { rev, hist: c.history({ verbose: true }), seals: rev.moves.map((m) => m.selo) };
}
const last = async (txt, fen) => (await run(txt, fen)).seals.at(-1);

test('todo selo tem nome e frase, e só existe selo conhecido', () => {
  assert.deepEqual(Object.values(SELOS).map((s) => s.nome), ['Brilhante', 'Muito bom', 'Único lance', 'Melhor lance', 'Bom', 'Interessante', 'Livro', 'Impreciso', 'Chance perdida', 'Erro', 'Erro grave', 'Mate', 'Vitória']);
  for (const s of Object.values(SELOS)) assert.ok(s.frase.endsWith('.') || s.frase.endsWith('!'));
});

test('livro: abertura comum é livro, lance solto não', async () => {
  assert.deepEqual((await run('e4 e5 Nf3 Nc6 Bc4 Bc5')).seals, Array(6).fill('livro'));
  assert.notEqual(await last('e4 h5'), 'livro');
  assert.ok(noLivro(new Chess().fen(), 'e2e4'));
  assert.ok(!noLivro(new Chess().fen(), 'a2a4'));
  // Outra ordem, mesma posição.
  assert.equal(LINHAS.length > 0 && (await last('Nf3 Nc6 e4 e5 Bc4')), 'livro');
});

test('brilhante: dá a dama e ganha (Légal e Ópera)', async () => {
  const legal = await run('e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#');
  assert.equal(legal.seals[8], 'brilhante');
  assert.equal(legal.seals[11], null); // só havia Ke7
  assert.equal(legal.seals[12], 'mate');
  const opera = await run('e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#');
  assert.equal(opera.seals[30], 'brilhante');
  assert.equal(opera.seals.filter((s) => s === 'brilhante').length, 1); // é raro
});

test('não é brilhante', async () => {
  // Sacrifício ruim.
  assert.equal(await last('e4 e5 Bc4 Nc6 Bxf7+'), 'grave');
  // Comer de volta.
  assert.equal(await last('e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nxd4 Qxd4'), 'melhor');
  // Truque do garfo: a peça volta logo e o jogo fica igual.
  assert.equal(await last('e4 e5 Nf3 Nc6 Bc4 Nf6 Nc3 Nxe4'), 'melhor');
  // Já estava ganho sem dar a dama.
  assert.equal(await last('Qd8+', '2r3k1/5ppp/8/8/3Q4/8/5PPP/3R2K1 w - - 0 1'), 'melhor');
});

test('muito bom: castiga o erro que o rival acabou de fazer', async () => {
  assert.equal(await last('e4 e5 Nf3 Nc6 Bc4 h6 Ng5 hxg5'), 'muitobom');
  // Sem erro antes, a mesma ideia é só o melhor lance.
  assert.equal(await last('Rxe5', '3r2k1/5ppp/8/4p3/8/8/4RPPP/4R1K1 w - - 0 1'), 'melhor');
});

test('único: os outros perdiam muito', async () => {
  const f = '8/4k3/4P3/3K4/8/8/8/8 w - - 0 1';
  assert.equal(await last('Ke5 Ke8', f), 'unico'); // Kd8 e Kf8 perdem
  assert.equal(await last('Ke5 Kd8', f), 'grave');
  // Comer de volta é óbvio, mesmo quando é o único que presta.
  assert.notEqual(await last('e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 Bg4 h3 Bxf3 Qxf3'), 'unico');
});

test('interessante: dá peça, não é o melhor, e segue bom', async () => {
  // O bispo tapa a dama e deixa o cavalo de d4. Se a dama come, xeque de bispo ganha a dama.
  assert.equal(await last('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 f3 Qb6 Bd3'), 'interessante');
  // Bispo já perdido que come o que dá: não é presente.
  assert.equal(await last('e4 e5 Nf3 Nc6 Bc4 Bc5 c3 h6 O-O Qe7 Qe1 d6 Bd5 Bg4 Kh1 Nd8 a4 Bxf3 Ba2 Bxe4'), 'bom');
});

test('chance perdida: o rival deu e ninguém pegou', async () => {
  const { seals, rev } = await run('e4 e5 Nf3 Nc6 Bc4 h6 Ng5 a6 Nf3');
  assert.equal(seals[6], 'grave');
  assert.equal(seals[7], 'grave'); // a6 deixa f7 cair: não é só chance perdida
  assert.equal(seals[8], 'chance');
  assert.ok(['erro', 'grave'].includes(rev.moves[8].tag)); // tag não muda
  assert.equal(habitOf(rev, 'w').errors, 2);
});

test('impreciso, erro e erro grave seguem a tag; bom é bom', async () => {
  const { rev, seals } = await run('e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 d4 h6 Nxf7');
  for (const [i, m] of rev.moves.entries()) if (['impreciso', 'erro', 'grave'].includes(seals[i])) assert.equal(seals[i], m.tag);
  assert.equal(seals[9], 'erro');
  assert.equal(await last('e4 e5 Nf3 Nf6 Nxe5 d6 Nxf7'), 'impreciso');
  assert.equal(await last('e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5'), 'bom');
});

test('revisão antiga: só o que dá sem motor', async () => {
  const { rev, hist, seals } = await run('e4 e5 Nf3 Nc6 Bc4 h6 Ng5 a6 Nf3 g6');
  assert.deepEqual(sealsOffline(rev, hist), seals); // nova: usa o que está salvo
  const old = structuredClone(rev);
  old.moves.forEach((m) => delete m.selo);
  const s = sealsOffline(old, hist);
  assert.deepEqual(s.slice(0, 5), Array(5).fill('livro'));
  assert.equal(s[6], 'grave');
  assert.equal(s[8], 'chance');
  assert.ok(!s.some((x) => ['brilhante', 'muitobom', 'unico', 'melhor'].includes(x))); // não inventa elogio
});
