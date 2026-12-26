// Conquistas. Cada regra é pura: olha o estado e diz quanto já fez.
import { store } from './store.js';
import { levelInfo } from './progress.js';
import { SHAPES, SETS, BOARDS } from './pieces.js';
import { PARTS } from './avatar.js';
import { svg, toast } from './ui.js';
import { play } from './sound.js';

const list = (x) => (Array.isArray(x) ? x.filter((i) => i && typeof i === 'object') : []);
const vals = (x) => (x && typeof x === 'object' ? Object.values(x).filter(Boolean) : []);
const wins = (s) => list(s.games).filter((g) => g.score === 1);
// '#' só aparece no PGN quando teve mate. Cabeçalho entre [] não conta.
const moves = (g) => String(g.pgn || '').replace(/\[[^\]]*\]/g, '').replace(/\{[^}]*\}/g, '');
const mates = (s) => wins(s).filter((g) => moves(g).includes('#'));
const mateMove = (g) => Number([...moves(g).matchAll(/(\d+)\.+/g)].at(-1)?.[1] || Infinity);

export function bestRun(games) {
  let run = 0;
  let best = 0;
  for (const g of list(games)) {
    run = g.score === 1 ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

// Faixa vale só com partida jogada. O teste de nível sozinho não dá medalha.
const playedElo = (s) => (s.games?.length >= 5 ? s.elo?.play || 0 : 0);
// Mate em 1: o registro diz mateIn: 1 (ou kind 'mate1'), ou o id começa com mate1 ou m1.
export const isMate1 = (id, p) => !!p?.ok && (p.mateIn === 1 || p.kind === 'mate1' || /^(mate-?1|m1)(?!\d)/.test(id));
const puzzlesOk = (s) => vals(s.puzzles).filter((p) => p.ok).length;
const mate1 = (s) => Object.entries(s.puzzles || {}).filter(([id, p]) => isMate1(id, p)).length;
const days = (s) => Math.max(s.streak?.best || 0, s.streak?.count || 0);

// art: letra de peça ou nome em ART. tier: 1 bronze, 2 prata, 3 ouro.
const B = (id, name, desc, goal, value, art, tier = 1) => ({ id, name, desc, goal, value, art, tier });
export const BADGES = [
  B('primeira-partida', 'Peão na rua', 'Termine uma partida.', 1, (s) => list(s.games).length, 'p'),
  B('primeira-vitoria', 'Primeira vitória', 'Ganhe uma partida.', 1, (s) => wins(s).length, 'trofeu'),
  B('primeiro-mate', 'Xeque-mate', 'Ganhe uma partida com mate.', 1, (s) => mates(s).length, 'k'),
  B('mate-rapido', 'Mate rápido', 'Dê mate em até 20 lances.', 1, (s) => mates(s).filter((g) => mateMove(g) <= 20).length, 'raio', 2),
  B('gigante', 'Derruba gigante', 'Ganhe de alguém 200 de Elo acima de você.', 1, (s) => wins(s).filter((g) => g.botElo - g.eloBefore >= 200).length, 'montanha', 3),
  B('trio', 'Três seguidas', 'Ganhe três partidas seguidas.', 3, (s) => bestRun(s.games), 'tres', 2),
  B('pretas-5', 'Força das pretas', 'Ganhe 5 partidas de pretas.', 5, (s) => wins(s).filter((g) => g.me === 'b').length, 'q', 2),
  B('vitorias-10', 'Dez vitórias', 'Ganhe 10 partidas.', 10, (s) => wins(s).length, 'trofeu', 2),
  B('vitorias-50', 'Cinquenta vitórias', 'Ganhe 50 partidas.', 50, (s) => wins(s).length, 'trofeu', 3),
  B('partidas-25', 'Joga sempre', 'Termine 25 partidas.', 25, (s) => list(s.games).length, 'r', 2),
  B('dias-3', 'Pegou o ritmo', 'Estude 3 dias seguidos.', 3, days, 'fogo'),
  B('dias-7', 'Semana cheia', 'Estude 7 dias seguidos.', 7, days, 'fogo', 2),
  B('dias-30', 'Mês de ferro', 'Estude 30 dias seguidos.', 30, days, 'fogo', 3),
  B('meta', 'Meta batida', 'Bata a meta de XP de um dia.', 1, (s) => (s.goal?.today >= s.goal?.daily ? 1 : 0), 'alvo'),
  B('mate1-10', 'Caça-mate', 'Resolva 10 mates em 1.', 10, mate1, 'alvo', 2),
  B('puzzles-50', 'Olho de águia', 'Resolva 50 puzzles.', 50, puzzlesOk, 'olho', 3),
  B('licao-1', 'Primeira lição', 'Termine uma lição.', 1, (s) => vals(s.lessons).length, 'livro'),
  B('licoes-10', 'Bom aluno', 'Termine 10 lições.', 10, (s) => vals(s.lessons).length, 'livro', 2),
  B('estrelas-10', 'Tudo brilhando', 'Ganhe 3 estrelas em 10 lições.', 10, (s) => vals(s.lessons).filter((l) => l.stars >= 3).length, 'estrela', 3),
  B('nivel-5', 'Nível 5', 'Chegue ao nível 5.', 5, (s) => levelInfo(s.xp || 0).level, 'raio'),
  B('elo-600', 'Faixa Cavalo', 'Chegue a 600 de Elo de partida, com 5 partidas ou mais.', 600, playedElo, 'n', 2),
  B('elo-1000', 'Faixa Bispo', 'Chegue a 1000 de Elo de partida, com 5 partidas ou mais.', 1000, playedElo, 'b', 3),
];
export const badgeById = (id) => BADGES.find((b) => b.id === id);

// Volta { done, now, goal, pct, at }. Conquista ganha não volta atrás.
export function badgeState(b, s) {
  const at = s.badges?.[b.id] || null;
  const now = at ? b.goal : Math.max(0, Math.min(b.goal, b.value(s) || 0));
  return { done: !!at || now >= b.goal, now, goal: b.goal, pct: now / b.goal, at };
}
export const newBadges = (s) => BADGES.filter((b) => !s.badges?.[b.id] && badgeState(b, s).done);

// ---- o que abre ----
export function isUnlocked(need, s) {
  if (!need) return true;
  if (need.level) return levelInfo(s.xp || 0).level >= need.level;
  const b = badgeById(need.badge);
  return !!b && badgeState(b, s).done;
}
export const needText = (need) => (need.level ? `Abre no nível ${need.level}` : `Abre com a conquista ${badgeById(need.badge).name}`);

const GROUPS = [['Peças', SETS], ['Tabuleiro', BOARDS], ['Cor da peça', PARTS.tint], ['Fundo', PARTS.back], ['Moldura', PARTS.frame], ['Acessório', PARTS.extra]];
export const openItems = (s) => GROUPS.flatMap(([group, items]) =>
  Object.values(items).filter((i) => i.need && isUnlocked(i.need, s)).map((i) => `${group}: ${i.name}`));

// ---- medalha ----
const ART = {
  trofeu: '<path d="M30 22H70V42Q70 60 50 62Q30 60 30 42Z"/><path d="M30 28H18Q18 46 32 48M70 28H82Q82 46 68 48" fill="none" stroke="currentColor" stroke-width="6"/><path d="M45 60h10v12h-10ZM32 72h36v8H32Z"/>',
  raio: '<path d="M56 14L26 56H47L42 88L75 42H54Z"/>',
  montanha: '<path d="M8 80L40 24L56 52L64 40L92 80Z"/><path d="M40 24V8L58 15L40 21Z"/>',
  tres: '<g transform="translate(-6 18) scale(.6)">P</g><g transform="translate(46 18) scale(.6)">P</g><g transform="translate(15 4) scale(.7)">P</g>'.replaceAll('P', SHAPES.p),
  fogo: '<path d="M52 8C54 24 76 34 76 58A26 28 0 0 1 24 58C24 46 29 40 33 34C35 40 38 43 42 44C40 30 44 16 52 8Z"/>',
  alvo: '<path fill-rule="evenodd" d="M50 14a36 36 0 1 0 .1 0ZM50 26a24 24 0 1 1-.1 0ZM50 38a12 12 0 1 0 .1 0Z"/>',
  olho: '<path fill-rule="evenodd" d="M6 50Q50 8 94 50Q50 92 6 50ZM50 32a18 18 0 1 0 .1 0Z"/><circle cx="50" cy="50" r="9"/>',
  livro: '<path d="M47 28Q30 16 10 22V76Q30 70 47 82ZM53 28Q70 16 90 22V76Q70 70 53 82Z"/>',
  estrela: '<path d="M50 10L62 36L90 40L69 59L75 87L50 73L25 87L31 59L10 40L38 36Z"/>',
};
const METAL = [null, ['#D89560', '#9C5727', '#F0C6A0', '#5E2F0E'], ['#C2CBC4', '#7F8C83', '#EBEFE8', '#38443C'], ['#F2BC34', '#B57F08', '#FBE7A6', '#634300']];
const scallop = `M${Array.from({ length: 24 }, (_, i) => {
  const r = i % 2 ? 37 : 42;
  const a = (i * Math.PI) / 12;
  return `${(50 + r * Math.sin(a)).toFixed(1)} ${(46 - r * Math.cos(a)).toFixed(1)}`;
}).join('L')}Z`;

export function medal(b, done = true) {
  const [f, deep, light, ink] = done ? METAL[b.tier] : ['var(--off)', 'var(--off-deep)', 'var(--off)', 'var(--off-ink)'];
  const ribbon = done ? ['#2F7A59', '#1D4A36'] : ['var(--off-deep)', 'var(--off-deep)'];
  return svg(`<svg class="medal" viewBox="0 0 100 112" aria-hidden="true">
    <path d="M30 74L22 108L37 100L46 110L52 78Z" fill="${ribbon[0]}"/><path d="M70 74L78 108L63 100L54 110L48 78Z" fill="${ribbon[1]}"/>
    <path d="${scallop}" transform="translate(0 5)" fill="${deep}" stroke="${deep}" stroke-width="5" stroke-linejoin="round"/>
    <path d="${scallop}" fill="${f}" stroke="${f}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="50" cy="46" r="30" fill="${light}" stroke="${deep}" stroke-width="2.5"/>
    <g transform="translate(29 25) scale(.42)" fill="${ink}" color="${ink}">${SHAPES[b.art] || ART[b.art]}</g></svg>`);
}

// ---- aviso ----
// Escuta o store. Ganhou: guarda a data e avisa. Volta função que desliga.
export function watchBadges() {
  let queued = false;
  let open = new Set(openItems(store.get()));
  const check = () => {
    queued = false;
    const got = newBadges(store.get());
    if (got.length) {
      const at = new Date().toISOString();
      store.update((s) => { s.badges ??= {}; got.forEach((b) => { s.badges[b.id] = at; }); });
      // Cópia aberta ou primeiro uso pode dar muitas de uma vez.
      if (got.length > 3) toast(`${got.length} conquistas novas. Veja no perfil.`, { kind: 'level', ms: 4500 });
      else got.forEach((b) => toast(`Conquista: ${b.name}`, { kind: 'level', ms: 4500 }));
      play('badge');
    }
    const now = openItems(store.get());
    const fresh = now.filter((x) => !open.has(x));
    open = new Set(now);
    if (fresh.length) toast(fresh.length > 2 ? `Abriu ${fresh.length} itens de estilo no perfil.` : `Abriu ${fresh.join(' e ')}`, { ms: 4500 });
  };
  // Espera a página acabar de gravar: Elo, partida e XP vêm em sequência.
  const ask = () => {
    if (queued) return;
    queued = true;
    queueMicrotask(check);
  };
  ask();
  return store.on(ask);
}
