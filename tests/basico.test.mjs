// O básico: todo nível dá para resolver, a meta é a menor possível, e o lance certo é o certo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from '../public/vendor/chess.js';
import { Engine, scoreValue, see, takeValue } from '../public/js/core/engine.js';
import { acha } from '../public/js/core/glossario.js';
import { SECOES, LICOES, castigo, denovo, estado, estrelas, faltam, media, motivo, podeMover, proibido, proxima, toma } from '../public/js/data/basico.js';
import { nodePort } from './node-port.mjs';

const NIVEIS = LICOES.flatMap((l) => l.niveis.map((n, i) => ({ l, n, at: `${l.id} ${i + 1}` })));
const de = (modo) => NIVEIS.filter((x) => x.n.modo === modo);
const novo = (fen) => new Chess(fen, { skipValidation: true });

// Menor número de lances para juntar todos os alvos. livre: ignora casa atacada.
function busca(l, n, { livre = false, max = 8 } = {}) {
  let fila = [{ fen: denovo(n.fen), falta: n.alvos }];
  const vi = new Set();
  for (let d = 1; d <= max; d += 1) {
    const prox = [];
    for (const s of fila) {
      for (const m of novo(s.fen).moves({ verbose: true })) {
        if (!podeMover(l, m.piece) || (!livre && toma(m.after, m.to))) continue;
        const falta = s.falta.filter((a) => a !== m.to);
        if (!falta.length) return d;
        const fen = denovo(m.after);
        const k = fen + falta;
        if (!vi.has(k)) { vi.add(k); prox.push({ fen, falta }); }
      }
    }
    fila = prox;
  }
  return Infinity;
}

test('lista: três seções e mais uma, 5 a 8 níveis, id único', () => {
  assert.deepEqual(SECOES.map((s) => s.licoes.length), [6, 6, 5, 3]);
  assert.equal(new Set(LICOES.map((l) => l.id)).size, 20);
  for (const l of LICOES) assert.ok(l.niveis.length >= 5 && l.niveis.length <= 8, l.id);
  assert.equal(new Set(NIVEIS.map((x) => x.n.fen)).size, NIVEIS.length, 'posição repetida');
  for (const { n, at } of NIVEIS) {
    assert.ok(n.fala.length > 15 && n.fala.length < 130, `${at}: fala ${n.fala.length}`);
    assert.doesNotMatch(JSON.stringify(n), /\p{Extended_Pictographic}/u);
  }
});

test('alvos: a meta é a menor possível', () => {
  for (const { l, n, at } of de('alvos')) {
    for (const a of n.alvos) assert.notEqual(novo(n.fen).get(a)?.color, 'w', `${at}: alvo em cima de peça`);
    assert.equal(busca(l, n), n.meta, at);
  }
});

// Rei sem ninguém no caminho.
const longe = (n) => { const [k] = novo(n.fen).findPiece({ type: 'k', color: 'w' }); const [a] = n.alvos; return Math.max(Math.abs(k.charCodeAt(0) - a.charCodeAt(0)), Math.abs(k[1] - a[1])); };
test('peças: obstáculo e casa atacada mudam o caminho no fim', () => {
  for (const id of ['torre', 'bispo', 'dama', 'rei', 'cavalo']) {
    const l = LICOES.find((x) => x.id === id);
    const duro = l.niveis.slice(-2).filter((n) => id === 'rei' ? longe(n) < n.meta : busca(l, n, { livre: true }) < n.meta);
    assert.ok(duro.length === 2, id);
    assert.ok(l.niveis.some((n) => /P/.test(n.fen.split(' ')[0])), `${id} sem obstáculo`);
  }
});

test('casas: a solução é legal e cada peça fora do lugar pede um lance', () => {
  for (const { l, n, at } of de('casas')) {
    assert.equal(faltam(n, n.fen).length, n.meta, at); // uma peça por lance: não dá em menos
    let fen = n.fen;
    for (const u of n.sol) {
      const m = novo(fen).moves({ verbose: true }).find((x) => x.lan === u);
      assert.ok(m && podeMover(l, m.piece), `${at}: ${u}`);
      fen = denovo(m.after);
    }
    assert.deepEqual(faltam(n, fen), [], at);
  }
});

// Posições em que o aluno joga: { c, certos, i }.
function vezes(n, at) {
  const c = new Chess(n.fen);
  assert.ok(!c.isAttacked(c.findPiece({ type: 'k', color: c.turn() === 'w' ? 'b' : 'w' })[0], c.turn()), `${at}: rei errado em xeque`);
  if (n.antes) c.move(n.antes);
  assert.equal(c.turn(), 'w', at);
  const out = [];
  n.lances.forEach((x, i) => {
    if (i % 2) { c.move(x); return; }
    out.push({ fen: c.fen(), certos: x, i });
    // Toda escolha certa aceita a mesma resposta.
    for (const u of x) { const d = new Chess(c.fen()); d.move(u); if (n.lances[i + 1]) d.move(n.lances[i + 1]); }
    c.move(x[0]);
  });
  return out;
}

test('lance: legal do começo ao fim, com a meta certa', () => {
  for (const { n, at } of de('lance')) {
    assert.equal(vezes(n, at).length, n.meta, at);
    assert.ok(n.bom && n.erro, at);
  }
});

test('mate é mate, e todo mate vale', () => {
  for (const { l, n, at } of de('lance').filter((x) => x.l.tipo === 'mate')) {
    const all = new Chess(n.fen).moves({ verbose: true });
    assert.deepEqual(all.filter((m) => m.san.includes('#')).map((m) => m.lan).sort(), [...n.lances[0]].sort(), at);
    if (l.id === 'afogado') assert.ok(all.some((m) => new Chess(m.after).isStalemate()), `${at}: nada afoga`);
  }
  const fim = (id, i) => { const n = LICOES.find((l) => l.id === id).niveis[i]; const v = vezes(n, id).at(-1); const c = new Chess(v.fen); c.move(v.certos[0]); return c; };
  assert.ok(fim('en-passant', 4).isCheckmate() && fim('promocao', 2).isCheckmate() && fim('promocao', 4).isCheckmate());
});

test('xeque: valem todos os xeques seguros, e só eles', () => {
  for (const { n, at } of de('lance').filter((x) => x.l.tipo === 'xeque')) {
    const bons = new Chess(n.fen).moves({ verbose: true }).filter((m) => /[+#]/.test(m.san) && !toma(m.after, m.to));
    assert.deepEqual(bons.map((m) => m.lan).sort(), [...n.lances[0]].sort(), at);
  }
});

test('sair: começa em xeque, com os três jeitos', () => {
  const jeitos = new Set();
  for (const { n, at } of de('lance').filter((x) => x.l.tipo === 'sair')) {
    const [v] = vezes(n, at);
    const c = new Chess(v.fen);
    assert.ok(c.inCheck() && !c.isCheckmate(), at);
    const m = c.move(v.certos[0]);
    jeitos.add(m.piece === 'k' ? 'foge' : m.captured ? 'toma' : 'tapa');
  }
  assert.equal(jeitos.size, 3);
});

test('proteção: valem todos os lances que defendem, e só eles', () => {
  for (const { n, at } of de('lance').filter((x) => x.l.tipo === 'protege')) {
    const c = new Chess(n.fen);
    const p = new Chess(n.fen.replace(' w ', ' b '));
    assert.ok(see(p, n.alvo) >= 100, `${at}: nada em perigo`);
    const bons = c.moves({ verbose: true }).filter((m) => {
      const d = new Chess(m.after);
      return m.from !== n.alvo && !see(d, n.alvo) && !d.moves({ verbose: true }).some((k) => k.san.includes('#') || (k.captured && takeValue(d, k) > 0));
    });
    assert.deepEqual(bons.map((m) => m.lan).sort(), [...n.lances[0]].sort(), at);
  }
});

test('lances especiais são mesmo especiais', () => {
  const tem = (id, ok) => { for (const { n, at } of de('lance').filter((x) => x.l.id === id)) assert.ok(vezes(n, at).some((v) => new Chess(v.fen).moves({ verbose: true }).filter((m) => v.certos.includes(m.lan)).every(ok)), at); };
  tem('roque', (m) => m.isKingsideCastle() || m.isQueensideCastle());
  tem('en-passant', (m) => m.isEnPassant());
  tem('promocao', (m) => m.promotion);
  for (const { n, at } of NIVEIS.filter((x) => x.n.nao)) for (const to of Object.keys(n.nao)) assert.ok(!new Chess(vezes(n, at)[0].fen).moves({ verbose: true }).some((m) => 'kp'.includes(m.piece) && m.to === to), `${at}: ${to} é legal`);
});

const errados = (l, n, at) => vezes(n, at).flatMap((v) => new Chess(v.fen).moves({ verbose: true }).filter((m) => !v.certos.includes(m.lan)).map((m) => ({ m, passo: v.i / 2 })));

test('todo erro tem uma frase, e o castigo é legal', () => {
  for (const { l, n, at } of de('lance')) {
    for (const { m, passo } of errados(l, n, at)) {
      const x = motivo(l, n, m, passo);
      assert.ok(x.texto.length > 10 && !/undefined|null/.test(x.texto), `${at} ${m.san}: ${x.texto}`);
      if (x.lance) assert.ok(new Chess(m.after).moves({ verbose: true }).some((r) => r.lan === x.lance), `${at} ${m.san}`);
    }
  }
  const fen = LICOES.find((l) => l.id === 'roque').niveis[3];
  assert.match(proibido(fen, fen.fen, 'e1', 'g1'), /f1/);
  assert.match(proibido({}, '8/8/8/8/5b2/8/8/4K3 w - - 0 1', 'e1', 'd2'), /atacada/);
  assert.match(proibido({}, '8/8/8/8/3R4/8/8/8 w - - 0 1', 'd4', 'e5'), /reto/);
});

// Certo perto do melhor; errado bem pior. Roque e as três lições de regra têm folga própria.
test('Stockfish concorda com o lance certo', { timeout: 170000 }, async () => {
  const SEM = ['roque', 'en-passant', 'promocao', 'protecao']; // aqui outro lance também pode ser bom
  const lista = de('lance').filter((x) => !['mate', 'xeque', 'afogado'].includes(x.l.id));
  const roda = async (parte) => {
    const e = new Engine(nodePort);
    const bad = [];
    try {
      for (const { l, n, at } of parte) {
        for (const v of vezes(n, at)) {
          const { lines } = await e.analyse(v.fen, { depth: 12, multipv: 80, options: { 'Clear Hash': '' } });
          const top = scoreValue(lines[0]);
          for (const u of v.certos) { const d = top - scoreValue(lines.find((x) => x.move === u)); if (d > (l.id === 'roque' ? 160 : l.id === 'promocao' && Math.abs(top) > 800 ? 99999 : 120)) bad.push(`${at} ${u}: ${d} pior que ${lines[0].move}`); }
          if (!SEM.includes(l.id)) for (const x of lines) if (!v.certos.includes(x.move) && top - scoreValue(x) < 120) bad.push(`${at}: ${x.move} também é bom (${top - scoreValue(x)})`);
        }
      }
    } finally { e.destroy(); }
    return bad;
  };
  const meio = Math.ceil(lista.length / 2);
  assert.deepEqual((await Promise.all([roda(lista.slice(0, meio)), roda(lista.slice(meio))])).flat(), []);
});

test('rival: a ameaça existe de verdade', () => {
  for (const { l, n, at } of de('lance').filter((x) => x.l.tipo === 'rival')) {
    const [v] = vezes(n, at);
    assert.ok(castigo(v.fen.replace(' w ', ' b ').replace(/ [a-h][36] /, ' - ')), `${at}: sem ameaça`);
    assert.ok(errados(l, n, at).filter((x) => motivo(l, n, x.m).lance).length >= 4, at);
  }
});

// ---- palavras: ensine antes de usar ----
const AULA = {
  coluna: ['torre 2', /Coluna é a linha em pé/], fileira: ['torre 2', /Fileira é a linha deitada/], diagonal: ['bispo 1', /Diagonal é a linha inclinada/],
  captura: ['captura 1', /Captura é parar/], solta: ['captura 4', /Peça solta é peça sem defesa/], xeque: ['xeque 1', /Xeque é ataque ao rei/],
  mate: ['mate 1', /Xeque-mate é xeque sem saída/], 'mate-em': ['mate 1', /Mate em 1 é/], roque: ['roque 1', /No roque o rei anda/], 'en-passant': ['en-passant 1', /En passant: o peão/],
  promocao: ['promocao 1', /Promoção: o peão que chega/], afogado: ['promocao 5', /sem lance e empata/], garfo: ['ganhar 1', /Garfo é/], ameaca: ['rival 1', /Ameaça é/],
};
test('nenhuma palavra aparece antes de ser ensinada', () => {
  const ordem = NIVEIS.map((x) => x.at);
  const bad = [];
  for (const { n, at } of NIVEIS) {
    for (const t of [n.fala, n.erro, n.bom, ...Object.values(n.nao || {})].filter(Boolean)) {
      for (const { termo } of acha(t)) {
        const x = AULA[termo.id];
        if (!x || ordem.indexOf(at) < ordem.indexOf(x[0])) bad.push(`${at}: ${termo.id} em "${t}"`);
      }
    }
  }
  for (const [id, [at, re]] of Object.entries(AULA)) assert.match(NIVEIS.find((x) => x.at === at).n.fala, re, id);
  assert.deepEqual(bad, []);
});

test('estrelas, estado e próxima', () => {
  assert.deepEqual([estrelas(3, 3), estrelas(4, 3), estrelas(5, 3), estrelas(9, 3)], [3, 2, 2, 1]);
  assert.deepEqual([media([3, 3, 3]), media([3, 3, 1]), media([1, 1, 1])], [3, 2, 1]);
  const [torre, bispo] = LICOES;
  assert.equal(estado(torre).nome, 'nova');
  assert.deepEqual(estado(torre, { niveis: [3, 2] }), { feitos: 2, stars: 0, nome: 'andamento' });
  assert.equal(proxima().id, torre.id);
  assert.equal(proxima({ torre: { doneAt: 'x' } }).id, bispo.id);
});
