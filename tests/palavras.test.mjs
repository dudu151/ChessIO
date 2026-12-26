// Palavras do xadrez: o glossário está certo, e nenhuma lição usa palavra antes de ensinar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from '../public/vendor/chess.js';
import { Engine, scoreValue } from '../public/js/core/engine.js';
import { TERMOS, acha, termoDe } from '../public/js/core/glossario.js';
import { calados } from '../public/js/pages/licao.js';
import { NODES, READY, LATE, currentNode, isOpen } from '../public/js/data/trilha.js';
import { nodePort } from './node-port.mjs';

// ---- onde cada termo é ensinado ----
// termo: [lição, começo da explicação]. A explicação tem de estar num texto que todo aluno vê.
// null: nenhuma lição ensina ainda. Usou numa lição? Ensine lá e ponha aqui.
const AULA = {
  captura: ['pense-0', /Captura é tomar/],
  solta: ['pense-0', /Peça solta é peça sem defesa/],
  ameaca: ['pense-0', /Ameaça é o que o rival vai fazer/],
  xeque: ['pense-0', /Xeque é ataque ao rei/],
  mate: ['pense-0', /Xeque-mate, ou só mate, é xeque sem saída/],
  garfo: ['pense-0', /Garfo é uma peça atacando duas/],
  diagonal: ['pense-1', /diagonal, a linha inclinada/],
  fileira: ['pense-2', /Fileira é a linha deitada/],
  coluna: ['pense-2', /Coluna é a linha em pé/],
  roque: ['pense-roque', /No roque o rei anda duas casas/],
  troca: ['graca-2', /Troca é cada um tomar/],
  leve: ['graca-3', /Cavalo e bispo são as peças leves/],
  promocao: ['graca-4', /chegar no fim e virar dama: é a promoção/],
  'mate-em': ['mates1-1', /Mate em 1 é mate com um lance só|Mate em 2 é mate com dois lances/],
  afogado: ['mates1-2', /rei afogado é rei sem xeque e sem lance/],
  corredor: ['mates1-3', /Os próprios peões prendem o rei/],
  respiro: ['mates1-3', /Isso se chama abrir um respiro/],
  abertura: ['abrir-1', /Abertura é o começo da partida/],
  centro: ['abrir-1', /centro, as quatro casas do meio/],
  desenvolvimento: ['abrir-1', /Isso se chama desenvolver/],
  'coluna-aberta': ['abrir-2', /Coluna sem peão é coluna aberta/],
  pastor: ['abrir-3', /Dama e bispo contra f7/],
  abafado: ['abrir-4', /mate abafado: as peças pretas fecham/],
  cravada: ['abrir-4', /cravada: atrás da dama está o rei/],
  gambito: ['gambito1-1', /Gambito é dar um peão/],
  tempo: ['gambito1-1', /ganha tempo \(o rival gasta lances\)/],
  calmo: ['plano-4', /não toma nem dá xeque. É o lance calmo/],
  final: ['plano-4', /Final é quando sobram poucas peças/],
  espeto: ['tatica2-1', /Espeto é a cravada ao contrário/],
  descoberto: ['tatica2-2', /ataque descoberto a peça da frente sai/],
  desvio: ['tatica2-3', /Desvio é obrigar essa peça a sair/],
  'raio-x': null, duplo: null, sacrificio: null, ala: null, 'en-passant': null, passado: null, isolado: null,
};
// Fora do glossário e também precisam de explicação antes.
const MAIS = { pontos: [/\bpontos? (?!frac)|\b\d pontos?\b/i, 'graca-2', /cavalo vale 3, peão vale 1/] };
// Palavra difícil que nenhuma lição ensina: troque por palavra comum.
const DIFICIL = /\b(material|iniciativa|qualidade|oposição|zugzwang|fianqueto|tática|posicional|passiv[oa]|tensão|profilaxia|variante|lado d[ao] (?:dama|rei) (?:fica|abre)|bateria)\b/i;

const DATA = {};
for (const u of READY) Object.assign(DATA, (await import(`../public/js/data/licoes/${u}.js`)).default);
const ORDEM = NODES.filter((n) => DATA[n.id]).map((n) => n.id);

// Textos de um passo, na ordem em que aparecem. todos: todo aluno vê (dica e porquê de opção, não).
function falas(s) {
  if (s.type === 'video') return []; // título de vídeo é do canal
  const o = s.options || [];
  return [[s.title, 1], [s.text, 1], [s.prompt, 1], ...o.map((x) => [x.text, 1]), [s.hint, 0], [s.why, 1], ...o.map((x) => [x.why, 0])]
    .filter(([t]) => t).map(([texto, todos]) => ({ texto, todos: !!todos }));
}
const TEXTOS = ORDEM.flatMap((id) => DATA[id].steps.flatMap((s, i) => falas(s).map((f, k) => ({ ...f, id, passo: i, k, at: `${id} passo ${i + 1}` }))));

// Volta as falhas: termo usado antes da explicação. O próprio texto pode explicar.
function cedo(textos, nome, usa, [aula, explica]) {
  const onde = textos.findIndex((t) => t.id === aula && explica.test(t.texto) && t.todos);
  const titulo = (t) => t.id === aula && t.k === 0 && t.passo === textos[onde].passo && DATA[aula].steps[t.passo].type === 'texto'; // logo em cima da explicação
  const ok = (t, i) => explica.test(t.texto) || (onde >= 0 && (i >= onde || titulo(t)));
  return textos.flatMap((t, i) => (usa(t.texto) && !ok(t, i) ? [`${t.at}: "${nome}" em "${t.texto.slice(0, 80)}"`] : []));
}
const usos = (id) => (texto) => acha(texto).some((x) => x.termo.id === id);

test('todo termo do glossário tem a sua lição, e ela existe', () => {
  assert.deepEqual(Object.keys(AULA).sort(), TERMOS.map((t) => t.id).sort());
  for (const [id, a] of Object.entries(AULA)) if (a) assert.ok(TEXTOS.some((t) => t.id === a[0] && a[1].test(t.texto)), `${id}: ${a[0]} não explica`);
});

test('nenhuma lição usa termo antes de ensinar', () => {
  const bad = Object.entries(AULA).flatMap(([id, a]) => (a ? cedo(TEXTOS, id, usos(id), a) : TEXTOS.filter((t) => usos(id)(t.texto)).map((t) => `${t.at}: "${id}" sem lição`)));
  for (const [id, [re, aula, explica]] of Object.entries(MAIS)) bad.push(...cedo(TEXTOS, id, (t) => re.test(t), [aula, explica]));
  bad.push(...TEXTOS.filter((t) => DIFICIL.test(t.texto)).map((t) => `${t.at}: palavra difícil em "${t.texto.slice(0, 80)}"`));
  assert.deepEqual(bad, []);
});

test('o teste acusa mesmo: palavra solta no começo da trilha', () => {
  const fake = [{ texto: 'Olhe o espeto.', todos: true, id: 'pense-1', passo: 0, k: 0, at: 'x' }, ...TEXTOS];
  assert.equal(cedo(fake, 'espeto', usos('espeto'), AULA.espeto).length, 1);
});

// ---- a primeira lição ----

test('Palavras do xadrez: primeira, curta, cada palavra explicada e depois feita', () => {
  assert.deepEqual(NODES.slice(0, 3).map((n) => n.id), [...LATE, 'pense-1']);
  const { steps, semCaixa } = DATA['pense-0'];
  assert.ok(steps.length >= 8 && steps.length <= 12 && semCaixa);
  steps.forEach((s, i) => assert.equal(s.type === 'texto', i % 2 === 0, `passo ${i + 1}`));
  for (const s of steps) assert.ok(s.fen && (s.type !== 'texto' || s.arrows.length));
});

test('O roque: explica, faz o pequeno e o grande, e pergunta quando pode', () => {
  const { steps } = DATA['pense-roque'];
  const feitos = steps.filter((s) => s.type === 'lance').map((s) => s.line[0]);
  assert.deepEqual(feitos, ['e1g1', 'e1c1']);
  const perguntas = steps.filter((s) => s.type === 'escolha').map((s) => s.options.find((o) => o.ok));
  assert.ok(perguntas.some((o) => o.illegal) && perguntas.some((o) => o.legal), 'um que não pode e um que pode');
  assert.ok(steps.find((s) => s.type === 'lance').prompt.includes('mova só o rei'));
});

// ---- glossário ----

const sinal = (c) => (c === 'w' ? 1 : -1);
const go = (c, uci) => c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
const VALE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const saldo = (c) => c.board().flat().filter(Boolean).reduce((a, p) => a + VALE[p.type] * sinal(p.color), 0);

test('glossário: frase curta, posição legal, desenho no lugar', () => {
  assert.equal(new Set(TERMOS.map((t) => t.id)).size, TERMOS.length);
  const jogo = new Set(ORDEM.flatMap((id) => DATA[id].steps.filter((s) => s.type !== 'texto' && s.fen).map((s) => s.fen.split(' ')[0])));
  jogo.delete('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR');
  for (const t of TERMOS) {
    const c = new Chess(t.fen);
    const [king] = c.findPiece({ type: 'k', color: c.turn() === 'w' ? 'b' : 'w' });
    assert.ok(!c.isAttacked(king, c.turn()), `${t.id}: rei errado em xeque`);
    assert.ok(t.frase.length < 120 && /^[^.]+\.$/.test(t.frase), `${t.id}: uma frase só`);
    assert.ok(t.ver.length > 10 && t.ver.length < 90, `${t.id}: legenda`);
    assert.doesNotMatch(JSON.stringify(t), /\p{Extended_Pictographic}/u);
    for (const a of t.arrows) assert.ok(c.get(a.from), `${t.id}: seta sai de casa vazia ${a.from}`);
    if (t.joga) go(new Chess(t.fen), t.joga);
    assert.ok(!jogo.has(t.fen.split(' ')[0]), `${t.id}: igual a um passo de lição, entrega a resposta`);
    assert.equal(acha(t.nome)[0]?.termo.id, t.id, `${t.id}: não acha o próprio nome`);
  }
  const em = (id) => new Chess(termoDe(id).fen);
  for (const id of ['mate', 'corredor', 'pastor', 'abafado']) assert.ok(em(id).isCheckmate(), id);
  assert.ok(em('afogado').isStalemate());
  assert.ok(em('xeque').isCheck() && !em('xeque').isCheckmate());
  assert.equal(em('duplo').attackers('e8', 'w').length, 2);
  assert.equal(em('solta').attackers('h5', 'b').length, 0);
  assert.equal(em('solta').attackers('a5', 'b').length, 1);
  const m1 = em('mate-em'); go(m1, termoDe('mate-em').joga); assert.ok(m1.isCheckmate());
});

test('golpe de exemplo ganha de verdade, no material e no Stockfish', { timeout: 120000 }, async () => {
  const e = new Engine(nodePort);
  try {
    for (const t of TERMOS.filter((x) => x.ganha)) {
      const c = new Chess(t.fen);
      const antes = saldo(c);
      for (const m of t.ganha) {
        if (c.turn() === 'w') {
          const { lines } = await e.analyse(c.fen(), { depth: 14, multipv: 2, options: { 'Clear Hash': '' } });
          assert.equal(lines[0].move, m, `${t.id}: motor prefere ${lines[0].move}`);
          assert.ok(scoreValue(lines[0]) >= 300, `${t.id}: só ${scoreValue(lines[0])}`);
        }
        go(c, m);
      }
      assert.ok(c.isCheckmate() || saldo(c) - antes >= 3, `${t.id}: ganhou ${saldo(c) - antes}`);
    }
    for (const id of ['garfo', 'solta', 'espeto', 'descoberto', 'desvio', 'sacrificio']) assert.ok(termoDe(id).ganha, id);
  } finally { e.destroy(); }
});

test('acha: uma vez cada, o maior ganha, palavra inteira', () => {
  const ids = (t, menos) => acha(t, menos).map((x) => x.termo.id);
  assert.deepEqual(ids('Garfo aqui, garfo ali. Xeque-mate e xeque.'), ['garfo', 'mate', 'xeque']);
  assert.deepEqual(ids('O mate do corredor, o ataque descoberto e a coluna aberta.'), ['corredor', 'descoberto', 'coluna-aberta']);
  assert.deepEqual(ids('Mate em 2. Mate em f7.'), ['mate-em', 'mate']);
  assert.deepEqual(ids('Tomate, centroavante, desespeto.'), []);
  assert.deepEqual(ids('Garfo e cravada', ['garfo']), ['cravada']);
  const [x] = acha('A peça solta caiu.');
  assert.equal('A peça solta caiu.'.slice(x.i, x.fim), 'peça solta');
});

test('termo não entrega a resposta do passo', () => {
  for (const id of ORDEM) {
    for (const s of DATA[id].steps.filter((x) => x.type === 'escolha')) {
      const fora = calados(s);
      if (fora === true) continue;
      for (const o of s.options) for (const { termo } of acha(o.text)) assert.ok(fora.includes(termo.id), `${id}: ${termo.id}`);
    }
  }
  const centro = DATA['abrir-1'].steps.find((s) => /quatro casas do centro/.test(s.prompt));
  assert.equal(calados(centro), true);
});

// ---- quem já começou ----

// Regra de antes da lição nova, copiada: serve para comparar.
const VELHOS = NODES.filter((n) => !LATE.includes(n.id));
test('salvo antigo: mesma lição atual, mesmas abertas, nada some', () => {
  const feitas = (n) => Object.fromEntries(VELHOS.slice(0, n).map((x) => [x.id, { stars: 1 + (n % 3), doneAt: '2026-01-01' }]));
  for (const n of [1, 2, 4, 5, 7, 23, 40, VELHOS.length]) {
    const lessons = feitas(n);
    const s = { lessons };
    assert.equal(currentNode(lessons, s)?.id, VELHOS[n]?.id, `${n} feitas`);
    assert.deepEqual(VELHOS.filter((x) => isOpen(x.id, lessons, s)).map((x) => x.id), VELHOS.slice(0, n + 1).map((x) => x.id));
    for (const id of LATE) assert.ok(isOpen(id, lessons, s), `${id} aberta`);
    assert.deepEqual(lessons, feitas(n), 'salvo intacto');
  }
  // Zero lições: a nova é a atual, e a que já estava aberta continua aberta.
  assert.equal(currentNode({}).id, 'pense-0');
  assert.ok(isOpen('pense-1', {}) && !isOpen('pense-2', {}) && !isOpen('pense-roque', {}));
  // Aluno novo: palavras, roque, e depois a primeira de antes.
  const um = { 'pense-0': { stars: 3 } };
  const dois = { ...um, 'pense-roque': { stars: 3 } };
  assert.equal(currentNode(um).id, 'pense-roque');
  assert.ok(isOpen('pense-roque', um) && !isOpen('pense-2', um));
  assert.equal(currentNode(dois).id, 'pense-1');
  assert.ok(!isOpen('pense-2', dois));
  // Fora de ordem, pulo e nivelamento.
  const pulo = { lessons: { 'pense-1': {} }, unlocked: { abrir: 'x' } };
  assert.equal(currentNode(pulo.lessons, pulo).id, 'abrir-1');
  const nivel = { lessons: { 'gambito1-1': {} }, placement: { elo: 700 } };
  assert.equal(currentNode(nivel.lessons, nivel).id, 'gambito1-2');
});
