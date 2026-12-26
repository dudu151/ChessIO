// Guarda partida: a que está aberta e a que acabou.
import { Chess } from '../../../vendor/chess.js';
import { store } from '../../core/store.js';
import { nextElo, addXp } from '../../core/progress.js';
import { eloWeight } from '../../core/coach.js';
import { h, dialog, toast } from '../../core/ui.js';
import { rivalById } from './rivais.js';
import { TEMPOS } from './relogio.js';

export const saved = () => store.get().current || null;
export const drop = () => store.update((s) => { delete s.current; });

// g vira texto simples. Relógio parado no valor de agora.
export function keep(g) {
  const moves = g.chess.history({ verbose: true }).map((m) => m.lan);
  if (g.over || !moves.length) return;
  store.update((s) => {
    s.current = {
      id: g.id, at: g.at, me: g.me, rival: g.rival, elo: g.elo, mode: g.mode, time: g.time, helps: g.helps, habit: g.habit, moves,
      clock: g.clock ? { w: g.clock.get('w'), b: g.clock.get('b') } : null,
    };
  });
}

export function replay(moves) {
  const c = new Chess();
  moves.forEach((u) => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }));
  return c;
}

// Fecha a partida: Elo com peso da ajuda, lista e XP. Volta o registro.
export function record(g, score, why) {
  const st = store.get();
  const weight = eloWeight(g.helps);
  const before = st.elo.play;
  const after = Math.max(100, before + Math.round((nextElo(before, g.elo, score, st.games.length) - before) * weight));
  const rival = rivalById(g.rival, g.elo);
  const white = g.me === 'w';
  const t = TEMPOS[g.time];
  const head = {
    Event: 'ChessIO', Site: '?', Date: g.at.slice(0, 10).replaceAll('-', '.'), Round: '-',
    White: white ? st.profile.name : rival.nome, Black: white ? rival.nome : st.profile.name,
    Result: score === 0.5 ? '1/2-1/2' : (score === 1) === white ? '1-0' : '0-1',
    WhiteElo: String(white ? before : g.elo), BlackElo: String(white ? g.elo : before),
    TimeControl: t?.base ? `${t.base / 1000}${t.inc ? `+${t.inc / 1000}` : ''}` : '-',
  };
  for (const [k, v] of Object.entries(head)) g.chess.setHeader(k, v.replace(/["\\]/g, ''));
  const rec = {
    id: g.id, at: g.at, me: g.me, botElo: g.elo, rival: rival.id, rivalName: rival.nome, mode: g.mode, time: g.time,
    helps: g.helps, weight, habit: g.habit, score, why, pgn: g.chess.pgn(), eloBefore: before, eloAfter: after,
  };
  store.update((s) => {
    s.elo.play = after;
    s.games.unshift(rec);
    delete s.current;
  });
  if (g.chess.history().length >= 10) addXp(score === 1 ? 30 : score ? 20 : 12, 'Partida');
  return rec;
}

export async function copyPgn(pgn) {
  try {
    await navigator.clipboard.writeText(pgn);
    toast('PGN copiado.');
  } catch {
    await dialog({ title: 'Copie o PGN', body: h('textarea.pgn', { readonly: true, 'aria-label': 'PGN', onfocus: (e) => e.target.select() }, pgn) });
  }
}
