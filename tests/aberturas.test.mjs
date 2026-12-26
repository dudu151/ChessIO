// Aberturas: regras, coerência e nota do Stockfish.
// GRAVA=1 grava as notas em data/aberturas/notas.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { Chess } from '../public/vendor/chess.js';
import { Engine, scoreValue } from '../public/js/core/engine.js';
import { ABERTURAS, notaLinha, notaRisco, faixa } from '../public/js/data/aberturas/index.js';
import { chave, joga, livro } from '../public/js/pages/aberturas/linhas.js';
import { proxima, venceu, diaMais } from '../public/js/pages/aberturas/revisao.js';
import { nodePort } from './node-port.mjs';

const GRAVA = !!process.env.GRAVA;
const LINHAS = ABERTURAS.flatMap((a) => a.linhas.map((l) => ({ a, l })));
const nota = (l) => { const v = notaLinha(l); assert.equal(typeof v, 'number', `${l.key} sem nota`); return v; };

test('toda linha é jogável e termina no lance do aluno', () => {
  for (const { a, l } of LINHAS) {
    const c = new Chess();
    l.lances.forEach((m, i) => {
      let r;
      try { r = c.move(m.san, { strict: true }); } catch { assert.fail(`${l.key} lance ${i + 1}: ${m.san}`); }
      assert.equal(r.san, m.san, `${l.key}: ${m.san} devia ser ${r.san}`);
      assert.ok(m.why.length > 3 && m.why.length < 130, `${l.key} ${m.san}: porquê`);
      assert.ok(!(m.erro && r.color === a.lado) && !(m.aposta && r.color !== a.lado), `${l.key} ${m.san}: marca no lado errado`);
      m.setas.forEach((s) => assert.match(s.from + s.to, /^([a-h][1-8]){2}$/, `${l.key} ${m.san}: seta`));
    });
    assert.notEqual(c.turn(), a.lado, `${l.key} termina no lance do rival`);
  }
});

test('cada abertura está completa', () => {
  assert.equal(new Set(ABERTURAS.map((a) => a.id)).size, ABERTURAS.length);
  for (const a of ABERTURAS) {
    assert.ok(a.linhas.length >= 3 && a.linhas.length <= 6, `${a.id}: ${a.linhas.length} linhas`);
    assert.equal(new Set(a.linhas.map((l) => l.id)).size, a.linhas.length, a.id);
    assert.ok(a.ideia && a.da && a.ganha && a.risco.texto && a.plano.length === 3, a.id);
    assert.ok(a.linhas.some((l) => l.id === a.erro.linha && l.tag === 'erro'), `${a.id}: erro aponta para linha de castigo`);
    for (const r of a.respostas) {
      const l = a.linhas.find((x) => x.id === r.l);
      assert.ok(l, `${a.id}: ${r.l}`);
      const i = (parseInt(r.n, 10) - 1) * 2 + (r.n.includes('…') ? 1 : 0);
      assert.equal(l.lances[i].san, r.san, `${a.id}: resposta ${r.n} ${r.san}`);
    }
    assert.equal(a.linhas[0].lances[0].san, a.primeiro);
    if (a.cuidado) joga(a.cuidado.seq);
  }
});

test('mesma posição, mesmo lance do aluno', () => {
  for (const a of ABERTURAS) {
    for (const [pos, lances] of livro(a)) {
      const meu = pos.split(' ')[1] === a.lado;
      if (meu) assert.equal(new Set(lances.map((m) => m.san)).size, 1, `${a.id}: ${pos} ${lances.map((m) => m.san)}`);
    }
  }
});

test('revisão espaçada', () => {
  const hoje = '2026-12-31';
  assert.equal(diaMais(hoje, 1), '2027-01-01');
  let c = proxima(null, 0, hoje);
  assert.deepEqual([c.reps, c.due], [1, '2027-01-01']);
  c = proxima(c, 0, c.due);
  assert.deepEqual([c.reps, c.due], [2, '2027-01-04']);
  const d = proxima(c, 0, c.due);
  assert.ok(d.dias > 3);
  const ruim = proxima(d, 4, d.due);
  assert.deepEqual([ruim.reps, ruim.dias], [0, 1]);
  assert.ok(ruim.ease < d.ease && ruim.ease >= 1.3);
  assert.ok(venceu(c, '2027-01-04') && !venceu(c, '2027-01-03') && !venceu(undefined, hoje));
});

test('Stockfish confere lances, notas, castigos e textos de risco', { timeout: 280000 }, async (t) => {
  // Uma busca por posição, dividida entre alguns motores.
  const notas = new Map();
  const pede = (fen) => { if (!notas.has(fen)) notas.set(fen, null); };
  const casos = LINHAS.map(({ a, l }) => {
    const c = new Chess();
    const fens = [c.fen()];
    l.lances.forEach((m) => { c.move(m.san); fens.push(c.fen()); });
    fens.forEach(pede);
    return { a, l, fens };
  });
  const risco = ABERTURAS.map((a) => { const fen = joga(a.risco.apos).fen(); pede(fen); return { a, fen }; });
  const cuidado = ABERTURAS.filter((a) => a.cuidado).map((a) => { const fen = joga(a.cuidado.seq).fen(); pede(fen); return { a, fen }; });
  const buscar = async (fens, depth) => {
    const fila = [...fens];
    await Promise.all(Array.from({ length: Math.max(1, Math.min(4, availableParallelism())) }, async () => {
      const e = new Engine(nodePort);
      try {
        while (fila.length) {
          const fen = fila.pop();
          const c = new Chess(fen);
          let v = -9999;
          if (!c.isCheckmate()) v = Math.max(-9999, Math.min(9999, scoreValue((await e.analyse(fen, { depth })).lines[0])));
          notas.set(fen, c.turn() === 'w' ? v : -v); // sempre do lado das brancas
        }
      } finally { e.destroy(); }
    }));
  };
  await buscar(notas.keys(), GRAVA ? 16 : 13);
  const de = (fen, lado) => (lado === 'w' ? 1 : -1) * notas.get(fen);

  if (GRAVA) {
    const linhas = [...risco.map(({ a, fen }) => [a.id, de(fen, a.lado)]), ...casos.map(({ a, l, fens }) => [l.key, de(fens.at(-1), a.lado)])];
    writeFileSync(new URL('../public/js/data/aberturas/notas.js', import.meta.url),
      `// Gerado por tests/aberturas.test.mjs com GRAVA=1. Não edite.\nexport default {\n${linhas.map(([k, v]) => `  '${k}': ${v},`).join('\n')}\n};\n`);
    t.diagnostic('notas gravadas');
  }
  const perto = (a, b) => (Math.abs(a) > 500 && Math.abs(b) > 500 ? Math.sign(a) === Math.sign(b) : Math.abs(a - b) <= 90 + Math.abs(b) * 0.3);

  // Volta { txt, fens } de cada suspeita.
  const olhar = () => casos.flatMap(({ a, l, fens }) => {
    const ruins = [];
    const ok = (cond, txt, ...f) => { if (!cond) ruins.push({ txt, fens: f }); };
    l.lances.forEach((m, i) => {
      const quem = i % 2 ? 'b' : 'w';
      const par = [fens[i], fens[i + 1]];
      const perda = de(par[0], quem) - de(par[1], quem);
      const txt = `${l.key} ${i + 1} ${m.san} perde ${perda} (de ${de(par[0], a.lado)})`;
      if (quem === a.lado) ok(m.aposta ? perda >= 40 : perda <= 110 || de(par[1], a.lado) >= 400, `aluno: ${txt}`, ...par);
      else if (m.erro) ok(perda >= 60, `não é erro: ${txt}`, ...par);
      else ok(perda <= 200 || de(par[0], a.lado) >= 300, `erro do rival sem marca: ${txt}`, ...par);
    });
    if (!GRAVA) {
      const fim = fens.at(-1);
      const v = de(fim, a.lado);
      ok(perto(v, nota(l)), `${l.key}: nota gravada ${nota(l)}, motor diz ${v}`, fim);
      if (l.tag === 'erro') ok(v >= 200 && nota(l) >= 200, `${l.key}: castigo não ganha (${nota(l)}, ${v})`, fim);
    }
    return ruins;
  });
  // Busca curta às vezes se engana. Suspeita passa por busca funda antes de falhar.
  const suspeitas = olhar();
  await buscar(new Set(suspeitas.flatMap((s) => s.fens)), 18);
  const erros = olhar().map((s) => s.txt);
  const ok = (cond, txt) => { if (!cond) erros.push(txt); };
  if (!GRAVA) {
    for (const { a, fen } of risco) {
      const v = notaRisco(a);
      ok(perto(de(fen, a.lado), v), `${a.id}: risco gravado ${v}, motor diz ${de(fen, a.lado)}`);
      // sempre: não fica pior. ate: um pouco pior. armadilha: ruim de verdade.
      const { tipo, ate, texto } = a.risco;
      if (tipo !== 'sempre') assert.match(texto, /motor|perdendo|pior/, a.id);
      if (tipo === 'sempre') ok(faixa(v).id !== 'pior' && faixa(v).id !== 'perde', `${a.id}: "sempre" com nota ${v}`);
      if (tipo === 'ate') ok(ate && v < -30 && v > -150, `${a.id}: "ate" com nota ${v}`);
      if (tipo === 'armadilha') ok(v <= -90, `${a.id}: "armadilha" com nota ${v}`);
    }
  }
  for (const { a, fen } of cuidado) ok(de(fen, a.lado) <= -60, `${a.id}: cuidado não é ruim (${de(fen, a.lado)})`);
  assert.deepEqual(erros, []);
});

test('chave ignora contador de lances', () => {
  assert.equal(chave('8/8/8/8/8/8/8/K1k5 w - - 3 9'), chave('8/8/8/8/8/8/8/K1k5 w - - 0 1'));
});
