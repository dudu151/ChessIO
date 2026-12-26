// Treinador. Lê a posição e fala em português simples.
// Regra: só diz o que o motor e as regras confirmam.
import { Chess } from '../../vendor/chess.js';
import { scoreValue, passTurnFen, takeValue, see, VALUE } from './engine.js';
import { pieceName } from './pieces.js';
import { noLivro } from '../data/livro.js';

const DEPTH = 10;
const other = (c) => (c === 'w' ? 'b' : 'w');
const fem = (t) => t === 'q' || t === 'r';
export const the = (t) => `${fem(t) ? 'a' : 'o'} ${pieceName(t)}`;
const your = (t) => `${fem(t) ? 'sua' : 'seu'} ${pieceName(t)}`;
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const load = (fen) => new Chess(fen, { skipValidation: true });
const uciMove = (u) => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });

// Chance de ganhar, de -1 a 1. Mesma curva para tudo.
export const chance = (v) => 2 / (1 + Math.exp(-0.00368 * Math.max(-3000, Math.min(3000, v)))) - 1;

// Marca do lance pela chance perdida.
export const TAGS = { otimo: 'Ótimo', bom: 'Bom', impreciso: 'Impreciso', erro: 'Erro', grave: 'Erro grave' };
export function tagFor(drop, isBest = false) {
  if (isBest || drop <= 0.02) return 'otimo';
  if (drop < 0.1) return 'bom';
  if (drop < 0.2) return 'impreciso';
  return drop < 0.3 ? 'erro' : 'grave';
}

const material = (c, color) => c.board().flat().reduce((a, p) => (p && p.type !== 'k' ? a + (p.color === color ? 1 : -1) * VALUE[p.type] : a), 0);

// Material ganho no fim da linha. Usa o pior dos 2 últimos momentos, para não parar no meio da troca.
function lineGain(fen, pv) {
  const c = load(fen);
  const me = c.turn();
  const start = material(c, me);
  const seen = [];
  for (const u of pv.slice(0, 7)) {
    try { c.move(uciMove(u)); } catch { break; }
    seen.push(material(c, me) - start);
  }
  return seen.length < 3 ? 0 : Math.min(...seen.slice(-2));
}

// Peças que o lance passa a atacar de verdade, depois de chegar.
function forked(fen, m) {
  const c = load(fen);
  c.move(m.san);
  if (c.isGameOver()) return [];
  // O rival come quem atacou? Então não é garfo.
  if (c.moves({ verbose: true }).some((x) => x.to === m.to && takeValue(c, x) >= 0)) return [];
  const out = [];
  const king = c.findPiece({ type: 'k', color: c.turn() })[0];
  if (c.attackers(king, m.color).includes(m.to)) out.push({ type: 'k', sq: king });
  const p = c.fen().split(' ');
  p[1] = m.color;
  p[3] = '-';
  const again = load(p.join(' '));
  for (const x of again.moves({ square: m.to, verbose: true })) {
    if (x.captured && x.captured !== 'k' && x.captured !== 'p' && takeValue(again, x) >= 150) out.push({ type: x.captured, sq: x.to });
  }
  return out;
}

// Explica o lance de quem joga em fen. line vem do motor.
// Volta { kind, uci, san, from, to, piece, targets, gain, ... }. kind 'forte' = sem motivo simples.
export function explain(fen, line) {
  if (!line) return null;
  const c = load(fen);
  let m;
  try { m = c.move(uciMove(line.move)); } catch { return null; }
  const base = { uci: m.lan, san: m.san, from: m.from, to: m.to, piece: m.piece, targets: [m.to], gain: 0 };
  if (c.isCheckmate()) {
    const king = c.findPiece({ type: 'k', color: c.turn() })[0];
    return { ...base, kind: 'mate', mate: 1, gain: 10000, targets: [m.to, king] };
  }
  if (line.mate > 0 && line.mate <= 4) return { ...base, kind: 'mate', mate: line.mate, gain: 10000, king: c.findPiece({ type: 'k', color: c.turn() })[0] };
  if (m.captured) base.victim = m.captured;
  if (m.promotion) return { ...base, kind: 'promo', promotion: m.promotion, gain: takeValue(load(fen), m) };
  if (m.captured) {
    const gain = takeValue(load(fen), m);
    const sq = m.isEnPassant() ? m.to[0] + m.from[1] : m.to;
    if (gain >= 90) {
      const free = !c.moves({ verbose: true }).some((x) => x.to === m.to);
      return { ...base, kind: 'captura', victim: m.captured, sq, free, gain, targets: [m.to, sq] };
    }
  }
  const net = lineGain(fen, line.pv);
  if (net >= 200 && !m.captured) {
    const hits = forked(fen, m);
    if (hits.length > 1) return { ...base, kind: 'garfo', hits: hits.slice(0, 3), gain: net, targets: [m.to, ...hits.map((x) => x.sq)] };
  }
  if (net >= 200) return { ...base, kind: 'material', gain: net };
  return { ...base, kind: 'forte' };
}

// Lance em palavras: 'cavalo em f3', 'roque', 'peão come em d5'.
export const moveName = (m) => (/^O/.test(m.san) ? 'roque' : `${pieceName(m.piece)}${m.san.includes('x') ? ' come' : ''} em ${m.to}`);

const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} e ${a.at(-1)}`);

// voz: 'quer' (ameaça do rival), 'pode' (castigo do seu lance), 'voce' (chance sua).
export function say(x, voz = 'quer') {
  if (!x) return '';
  const P = cap(the(x.piece));
  const goes = moveName(x);
  const mine = voz === 'voce';
  const owns = mine ? the : your;
  if (x.kind === 'mate') {
    if (x.mate === 1) return { quer: `O rival quer dar mate: ${goes}.`, pode: `O rival dá mate: ${goes}.`, voce: `Você podia dar mate: ${goes}.` }[voz];
    return { quer: `O rival ameaça mate em ${x.mate}. Começa com ${goes}.`, pode: `O rival tem mate em ${x.mate}. Começa com ${goes}.`, voce: `Você tinha mate em ${x.mate}. Começava com ${goes}.` }[voz];
  }
  if (x.kind === 'promo') return { quer: `O peão quer virar ${pieceName(x.promotion)} em ${x.to}.`, pode: `O peão do rival vira ${pieceName(x.promotion)} em ${x.to}.`, voce: `Seu peão podia virar ${pieceName(x.promotion)} em ${x.to}.` }[voz];
  if (x.kind === 'captura') {
    const how = x.free ? ' de graça' : '';
    const end = x.free ? '' : mine ? ' A troca era boa para você.' : ' A troca é boa para ele.';
    return {
      quer: `${P} em ${x.from} quer comer ${owns(x.victim)} em ${x.sq}${how}.${end}`,
      pode: `${P} em ${x.from} come ${owns(x.victim)} em ${x.sq}${how}.${end}`,
      voce: `Você podia comer ${owns(x.victim)} em ${x.sq}${how}, com ${the(x.piece)} de ${x.from}.${end}`,
    }[voz];
  }
  if (x.kind === 'garfo') {
    const who = list(x.hits.map((t) => owns(t.type)));
    return { quer: `${P} quer ir para ${x.to} e atacar ${who} ao mesmo tempo.`, pode: `${P} vai para ${x.to} e ataca ${who} ao mesmo tempo.`, voce: `${P} em ${x.to} atacava ${who} ao mesmo tempo.` }[voz];
  }
  if (x.kind === 'material') return { quer: `O rival quer ${goes}. Depois disso ele ganha material.`, pode: `O rival joga ${goes} e ganha material em seguida.`, voce: `Com ${goes} você ganhava material em seguida.` }[voz];
  if (x.victim && voz === 'pode') return `O rival come ${your(x.victim)} em ${x.to}.`;
  return { quer: `O lance forte do rival é ${goes}.`, pode: `A melhor resposta do rival é ${goes}.`, voce: `Melhor era ${goes}.` }[voz];
}

// Capturas que ganham material para quem joga em c: casa -> peça.
const loose = (c) => new Map(c.moves({ verbose: true }).filter((m) => m.captured && takeValue(c, m) >= 90).map((m) => [m.to, m.captured]));
const matesIn1 = (c) => c.moves().some((s) => s.endsWith('#'));
const HOME = { n: ['b1', 'g1', 'b8', 'g8'], b: ['c1', 'f1', 'c8', 'f8'] };

// Por que o lance é bom, em até 3 motivos que o tabuleiro confirma. Não usa motor.
// Serve para os dois lados: nunca fala 'seu'. [] = sem motivo simples.
export function whyGood(fen, uci) {
  const c = load(fen);
  const m = c.move(uciMove(uci));
  const before = load(fen);
  const me = m.color;
  const out = [];
  if (c.isCheckmate()) return ['dá mate'];
  if (before.inCheck()) out.push('sai do xeque');
  if (m.promotion) out.push(`vira ${pieceName(m.promotion)}`);
  if (m.captured) {
    const gain = takeValue(before, m);
    out.push(gain >= 90 ? `ganha ${the(m.captured)} em ${m.to}` : `troca ${the(m.piece)} pel${the(m.captured)} em ${m.to}`);
  }
  // O que o rival comeria se fosse a vez dele, antes e depois.
  const pass = passTurnFen(before);
  if (pass) {
    const was = load(pass);
    if (matesIn1(was) && !matesIn1(c)) out.push('evita o mate');
    const now = loose(c);
    for (const [sq, type] of loose(was)) {
      if (sq === m.from) { if (!now.has(m.to)) out.push(`tira ${the(type)} do perigo`); } else if (!now.has(sq)) out.push(`salva ${the(type)} em ${sq}`);
    }
  }
  if (c.inCheck()) out.push('dá xeque');
  if (/^O/.test(m.san)) out.push('guarda o rei no canto', 'põe a torre no jogo');
  else {
    for (const p of m.captured ? [] : hits(before, m).slice(0, 1)) out.push(`ataca ${the(p.type)} em ${p.square}`);
    if (HOME[m.piece]?.includes(m.from) && before.moveNumber() <= 15) out.push(`põe ${the(m.piece)} no jogo`);
    const mid = ['d4', 'e4', 'd5', 'e5'];
    if (m.piece === 'p' && mid.includes(m.to)) out.push('ocupa o centro');
    else if ('nbp'.includes(m.piece) && before.moveNumber() <= 15) {
      const see = mid.filter((sq) => c.attackers(sq, me).includes(m.to));
      if (see.length) out.push(`cuida do centro (${see.join(' e ')})`);
    }
    if (m.piece === 'r' && !c.board().flat().some((p) => p?.type === 'p' && p.square[0] === m.to[0])) out.push(`usa a coluna ${m.to[0]}, que está aberta`);
  }
  return out.slice(0, 3);
}

// Frase pronta: 'Esse lance põe o cavalo no jogo e cuida do centro (e4 e d5).'
export function whyText(fen, uci) {
  const r = whyGood(fen, uci);
  return r.length ? `Esse lance ${list(r)}.` : 'Não tem um motivo simples. A vantagem dele aparece uns lances depois.';
}

const LEVEL = [[0.4, 'bem melhor'], [0.12, 'melhor'], [-0.12, 'igual'], [-0.4, 'pior'], [-2, 'bem pior']];
const level = (v) => LEVEL.find(([min]) => chance(v) > min)[1];

// Compara o jogo com o melhor lance e com o que foi jogado. Valores de quem jogou. '' = mesma faixa.
export function compare(best, played, who = 'você') {
  const [a, b] = [level(best), level(played)];
  if (a === b) return '';
  const fica = (x) => (x === 'igual' ? 'o jogo fica igual' : `${who} fica ${x}`);
  return `Com ele, ${fica(a)}. Com o lance jogado, ${fica(b)}.`;
}

// Quem dá xeque e como sair. Só para quem está em xeque.
export function checkInfo(chess) {
  if (!chess.inCheck()) return null;
  const me = chess.turn();
  const king = chess.findPiece({ type: 'k', color: me })[0];
  const from = chess.attackers(king, other(me));
  const moves = chess.moves({ verbose: true });
  const ways = [];
  if (moves.some((m) => m.piece === 'k')) ways.push('fugir com o rei');
  if (moves.some((m) => m.piece !== 'k' && (from.includes(m.to) || m.isEnPassant()))) ways.push(`comer ${from.length === 1 ? the(chess.get(from[0]).type) : 'quem ataca'}`);
  if (moves.some((m) => m.piece !== 'k' && !m.captured)) ways.push('tapar o caminho');
  const who = from.length === 1 ? `${cap(the(chess.get(from[0]).type))} em ${from[0]} ataca seu rei.` : 'Duas peças atacam seu rei.';
  const out = ways.length > 1 ? `${ways.slice(0, -1).join(', ')} ou ${ways.at(-1)}` : ways[0];
  return { king, from, text: `Xeque! ${who} Dá para ${out}.` };
}

// Olha a posição antes do lance do aluno.
// Volta { fen, value, line, threat }. threat null = nada sério.
export async function study(engine, fen, { depth = DEPTH, wantThreat = true } = {}) {
  const chess = load(fen);
  const now = (await engine.analyse(fen, { depth })).lines[0];
  const out = { fen, value: scoreValue(now), line: now, threat: null };
  const pass = wantThreat && passTurnFen(chess);
  if (!pass) return out;
  // Só conta o que dá para apontar: mate, captura boa, garfo, promoção ou xeque que ganha peça.
  const clear = (x) => ['mate', 'captura', 'garfo', 'promo'].includes(x.kind) || (x.kind === 'material' && /[+x]/.test(x.san));
  const { lines } = await engine.analyse(pass, { depth, multipv: 6 });
  const real = lines
    .map((l) => ({ x: explain(pass, l), up: scoreValue(l) + out.value }))
    .filter(({ x, up }) => x && clear(x) && (x.kind === 'mate' || (up >= 80 && x.gain >= 90)));
  if (!real.length) return out;
  const main = real[0].x;
  out.threats = real.map(({ x }) => x);
  // Outras ameaças de verdade também valem como resposta certa.
  out.threat = { ...main, accept: [...new Set(real.flatMap(({ x }) => [...x.targets, ...(x.king ? [x.king] : [])]))], text: say(main, 'quer') };
  return out;
}

// O rival já podia fazer isso antes do último lance dele? fen: posição antes do lance.
async function couldBefore(engine, fen, x, depth) {
  const c = load(fen);
  const m = c.moves({ verbose: true }).find((y) => y.lan === x.uci);
  if (!m) return false;
  if (x.kind === 'captura') return m.captured === x.victim && takeValue(c, m) >= 90;
  if (x.kind === 'garfo') return forked(fen, m).length > 1;
  if (x.kind === 'promo') return true;
  if (x.mate === 1) return load(m.after).isCheckmate();
  // Mate longo ou ganho em seguida: só o motor sabe.
  const { lines } = await engine.analyse(fen, { depth, multipv: 6 });
  return lines.some((l) => l.move === x.uci && explain(fen, l)?.kind === x.kind);
}

// Ameaça que nasceu do último lance do rival, pronta para perguntar. null = nada novo.
// Mesma vítima atacada antes por outra peça também é ameaça velha.
export async function freshThreat(engine, s, last, { depth = DEPTH } = {}) {
  if (!s.threat || !last) return null;
  const old = load(last.before);
  const hit = new Set(old.moves({ verbose: true }).filter((m) => m.captured && takeValue(old, m) >= 90).map((m) => m.to));
  for (const x of s.threats) {
    if (x.kind === 'captura' && hit.has(x.sq)) continue;
    if (!(await couldBefore(engine, last.before, x, depth))) return { ...x, accept: s.threat.accept, text: say(x, 'quer') };
  }
  return null;
}

// Julga um lance. before = study() da posição. Volta { drop, tag, reply, cause, text, ... }.
export async function judge(engine, before, uci, { depth = DEPTH } = {}) {
  const chess = load(before.fen);
  const m = chess.move(uciMove(uci));
  let value;
  let reply = null;
  if (chess.isCheckmate()) value = 100000;
  else if (chess.isStalemate() || chess.isInsufficientMaterial()) value = 0;
  else {
    reply = (await engine.analyse(chess.fen(), { depth })).lines[0];
    value = -scoreValue(reply);
  }
  const drop = Math.max(0, chance(before.value) - chance(value));
  return { value, drop, tag: tagFor(drop, m.lan === before.line?.move), reply, ...why(before, m, reply) };
}

// Por que o lance foi ruim.
// cause: 'ameaca' já estava lá e ficou | 'abriu' o lance deu a chance | 'perdeu' tinha coisa melhor | null.
export function why(before, m, reply) {
  const after = m.after;
  const hit = explain(after, reply);
  const own = m.captured ? VALUE[m.captured] : 0;
  const hurts = hit && hit.kind !== 'forte' && (hit.kind === 'mate' || hit.gain - own >= 90);
  if (hurts) {
    const t = before.threat;
    const same = !!t && (t.uci === hit.uci || (t.kind === 'mate' && hit.kind === 'mate') || (t.kind === 'captura' && hit.kind === 'captura' && t.sq === hit.sq));
    return { cause: same ? 'ameaca' : 'abriu', punish: hit, text: say(hit, 'pode') };
  }
  const best = explain(before.fen, before.line);
  if (best && best.kind !== 'forte' && best.uci !== m.lan) return { cause: 'perdeu', punish: hit, text: say(best, 'voce') };
  return { cause: null, punish: hit, text: hit ? say(hit, 'pode') : '' };
}

// Avisa durante a partida? Só quando perde muito e o rival tem castigo.
export const shouldWarn = (j) => j.tag === 'grave' && (j.cause === 'ameaca' || j.cause === 'abriu' || (j.cause === null && j.value < -150));

// Xeques, capturas e ameaças de quem joga. Conta tudo, não diz qual é bom.
export function options(chess) {
  const checks = [];
  const captures = [];
  const attacks = [];
  for (const m of chess.moves({ verbose: true })) {
    if (m.promotion && m.promotion !== 'q') continue;
    const a = { from: m.from, to: m.to };
    const check = /[+#]/.test(m.san);
    if (check) checks.push(a);
    if (m.captured) captures.push(a);
    if (!check && !m.captured && hitsBigger(chess, m)) attacks.push(a);
  }
  return { checks, captures, attacks };
}

// Lance calmo que ataca peça maior ou sem defesa, sem perder quem foi.
const hitsBigger = (chess, m) => hits(chess, m).length > 0;
function hits(chess, m) {
  const c = load(m.after);
  const foe = c.turn();
  if (c.attackers(m.to, foe).length && c.moves({ verbose: true }).some((x) => x.to === m.to && takeValue(c, x) > 0)) return [];
  return c.board().flat().filter((p) => p && p.color === foe && p.type !== 'k' && p.type !== 'p'
    && c.attackers(p.square, m.color).includes(m.to)
    && !chess.attackers(p.square, m.color).includes(m.from)
    && (VALUE[p.type] > VALUE[m.piece] || !c.attackers(p.square, foe).length));
}

// Só com rei, ou rei e uma peça leve, não dá mate.
export function canMate(chess, color) {
  const left = chess.board().flat().filter((p) => p && p.color === color && p.type !== 'k').map((p) => p.type);
  return !(left.length === 0 || (left.length === 1 && (left[0] === 'n' || left[0] === 'b')));
}

// Quanto a partida vale no Elo. Ajuda = dica ou lance voltado.
export const eloWeight = (helps) => (helps === 0 ? 1 : helps < 3 ? 0.5 : 0);

// ---- selos ---- desenho e nome em selos.js. tag continua mandando em hábito, treino e gráfico.

const GIFT = 0.2; // chance que o lance anterior jogou fora para ser presente
const HOLDS = -30; // depois de dar a peça, o jogo tem de seguir ao menos igual
const EASY = 300; // sem o lance já estava ganho

// Come de volta na casa da última captura.
const isRecapture = (m, prev) => !!(m.captured && prev?.captured && prev.to === m.to);
// O próprio tabuleiro mostra: come de volta ou ganha peça na hora.
const isObvious = (m, prev) => isRecapture(m, prev) || !!(m.captured && takeValue(load(m.before), m) >= 90);

// A peça podia ir para casa segura?
const canEscape = (c, from) => c.moves({ square: from, verbose: true })
  .some((y) => { const n = load(y.after); return !n.moves({ verbose: true }).some((x) => x.to === y.to && x.captured && takeValue(n, x) >= 90); });

// O lance oferece peça? Volta a captura do rival que mais ganha (2 pontos ou mais, já descontado o que o lance comeu), ou null.
function offered(m) {
  const before = load(m.before);
  const pass = passTurnFen(before);
  if (!pass) return null; // em xeque ninguém dá peça por gosto
  const after = load(m.after);
  const own = (m.captured ? VALUE[m.captured] : 0) + (m.promotion ? VALUE[m.promotion] - 100 : 0);
  let top = null;
  let was = null;
  for (const x of after.moves({ verbose: true })) {
    if (!x.captured || x.promotion || VALUE[x.captured] - own < 200) continue;
    const net = takeValue(after, x) - own;
    if (net < 200 || net <= (top?.net || 0)) continue;
    // Peça que já estava perdida não é presente.
    was ??= loose(load(pass));
    if (x.to === m.to ? was.has(m.from) && !canEscape(before, m.from) : was.has(x.to)) continue;
    top = { net, san: x.san };
  }
  return top;
}

// Sacrifício de verdade: aceito, o jogo segue bom e a resposta seguinte não pega a peça de volta (aí era só troca).
async function realGift(engine, m, x, depth) {
  const c = load(m.after);
  c.move(x.san);
  if (c.isStalemate() || c.isInsufficientMaterial()) return true;
  const line = (await engine.analyse(c.fen(), { depth })).lines[0];
  if (scoreValue(line) < HOLDS) return false;
  if (line.mate > 0) return true;
  const back = c.move(uciMove(line.move));
  return material(c, m.color) - see(c, back.to) - material(load(m.before), m.color) <= -200;
}

// Quanto o segundo melhor lance perde. Conta rápida primeiro: quase sempre já basta para dizer não.
async function gapToNext(engine, m, depth, min) {
  let r = null;
  for (const d of [Math.min(8, depth), depth]) {
    const { lines } = await engine.analyse(m.before, { depth: d, multipv: 2 });
    const mine = lines.find((l) => l.move === m.lan);
    const next = lines.find((l) => l.move !== m.lan);
    if (!mine || !next) return null;
    r = { gap: chance(scoreValue(mine)) - chance(scoreValue(next)), next: scoreValue(next) };
    if (r.gap < (d === depth ? min : min / 2)) return null;
  }
  return r;
}

// Selo do lance i. null = só havia esse lance: não é mérito nem erro.
async function sealOf(engine, hist, lines, i, tag, depth) {
  const m = hist[i];
  const best = lines[i].line;
  const value = -lines[i + 1].value; // de quem jogou, depois do lance
  if (m.san.endsWith('#')) return 'mate';
  if (load(m.before).moves().length === 1) return null;
  // Livro: está em data/livro.js e não perde muito.
  if (tag !== 'erro' && tag !== 'grave' && noLivro(m.before, m.lan)) return 'livro';
  // Presente: o lance anterior perdeu muito.
  const old = i > 0 ? chance(-lines[i - 1].value) : 1; // chance de quem joga, antes do presente
  const gift = chance(lines[i].value) - old >= GIFT;
  if (tag !== 'otimo' && tag !== 'bom') {
    // Chance perdida: tinha mate, captura ou garfo para pegar, e o jogo só voltou ao que era antes.
    const missed = gift && chance(value) >= old - 0.1 && why({ fen: m.before, line: best, threat: null }, m, lines[i + 1].line).cause === 'perdeu';
    return missed ? 'chance' : tag;
  }
  const isBest = m.lan === best.move;
  const x = value >= HOLDS && (isBest || lines[i].value < EASY) ? offered(m) : null;
  if (!isBest) {
    // Interessante: dá peça de verdade, não é o melhor, e o jogo não piora.
    // Se até o melhor lance perde uma peça, ela já estava perdida.
    return x && lineGain(m.before, best.pv) > -200 && (await realGift(engine, m, x, depth)) ? 'interessante' : 'bom';
  }
  // Brilhante: dá peça de verdade, é o melhor, faz diferença, e sem ele não estava ganho.
  if (x) {
    const r = await gapToNext(engine, m, depth, 0.1);
    if (r && r.next < EASY && (await realGift(engine, m, x, depth))) return 'brilhante';
  }
  const prev = hist[i - 1];
  // Muito bom: castiga o erro que o rival acabou de fazer, com algo concreto. Comer de volta é óbvio, não conta.
  if (gift && !isRecapture(m, prev) && explain(m.before, best).kind !== 'forte') return 'muitobom';
  // Único: o segundo melhor já era erro, e este mantém o jogo vivo. Captura óbvia não conta.
  if (chance(value) >= -0.3 && !isObvious(m, prev) && (await gapToNext(engine, m, depth, 0.2))) return 'unico';
  return 'melhor';
}

// Revisão antiga, sem selo guardado: só o que dá para saber sem motor.
export function sealsOffline(rev, hist) {
  return hist.map((m, i) => {
    const r = rev.moves[i];
    if (r.selo !== undefined) return r.selo;
    if (m.san.endsWith('#')) return 'mate';
    if (load(m.before).moves().length === 1) return null;
    const bad = r.tag === 'erro' || r.tag === 'grave';
    if (!bad && noLivro(m.before, m.lan)) return 'livro';
    const mine = (k) => chance(rev.evals[k] * (m.color === 'w' ? 1 : -1));
    if (r.cause === 'perdeu' && i > 0 && mine(i) - mine(i - 1) >= GIFT && mine(i + 1) >= mine(i - 1) - 0.1) return 'chance';
    return bad || r.tag === 'impreciso' ? r.tag : 'bom';
  });
}

// Revisão da partida toda. Volta { evals, moves }.
// evals: valor para as brancas antes de cada lance, e o final. moves: um por lance.
export async function review(engine, pgn, me, { depth = 12, onProgress = () => {}, stopped = () => false } = {}) {
  const game = new Chess();
  game.loadPgn(pgn);
  const hist = game.history({ verbose: true });
  const cut = (v) => Math.max(-10000, Math.min(10000, v));
  const lines = [];
  for (let i = 0; i <= hist.length; i += 1) {
    if (stopped()) return null;
    const c = load(i ? hist[i - 1].after : hist[0]?.before || game.fen());
    if (c.isCheckmate()) lines.push({ value: -100000 });
    else if (c.isStalemate() || c.isInsufficientMaterial()) lines.push({ value: 0 });
    else {
      const line = (await engine.analyse(c.fen(), { depth })).lines[0];
      lines.push({ value: scoreValue(line), line });
    }
    onProgress((i + 1) / (hist.length + 1));
  }
  const evals = lines.map((l, i) => cut((hist[i] ? hist[i].color : other(hist.at(-1)?.color || 'b')) === 'w' ? l.value : -l.value));
  const moves = [];
  for (const [i, m] of hist.entries()) {
    if (stopped()) return null;
    const drop = Math.max(0, chance(lines[i].value) - chance(-lines[i + 1].value));
    const best = lines[i].line;
    const tag = tagFor(drop, m.lan === best.move);
    const out = { tag, drop: Math.round(drop * 100) / 100 };
    if (tag !== 'otimo') {
      out.best = best.move;
      out.bestSan = load(m.before).move(uciMove(best.move)).san;
    }
    if (m.color === me && drop >= 0.1) {
      const pass = passTurnFen(load(m.before));
      const before = pass ? await study(engine, m.before) : { threat: null };
      const w = why({ fen: m.before, line: best, threat: before.threat }, m, lines[i + 1].line);
      out.text = w.text;
      out.cause = w.cause;
      if (w.cause === 'ameaca' || w.cause === 'abriu') out.reply = w.punish.uci;
    }
    moves.push(out);
  }
  // Selos por último: a conta extra não mexe no resto da revisão.
  for (const [i, r] of moves.entries()) {
    if (stopped()) return null;
    r.selo = await sealOf(engine, hist, lines, i, r.tag, depth);
  }
  return { evals, moves };
}

// Resumo do hábito. Só lances do aluno com erro ou erro grave.
export function habitOf(rev, me) {
  const mine = rev.moves.filter((m, i) => (i % 2 ? 'b' : 'w') === me);
  const errs = mine.filter((m) => m.tag === 'erro' || m.tag === 'grave');
  return {
    count: Object.fromEntries(Object.keys(TAGS).map((t) => [t, mine.filter((m) => m.tag === t).length])),
    errors: errs.length,
    missed: errs.filter((m) => m.cause === 'ameaca').length,
    opened: errs.filter((m) => m.cause === 'abriu').length,
  };
}

// Índices dos piores erros do aluno, do pior para o menos ruim.
export const worst = (rev, me, n = 3) => rev.moves
  .map((m, i) => ({ ...m, i }))
  .filter((m) => (m.i % 2 ? 'b' : 'w') === me && (m.tag === 'erro' || m.tag === 'grave'))
  .sort((a, b) => b.drop - a.drop).slice(0, n).map((m) => m.i);
