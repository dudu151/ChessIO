// Desafio por link. O link leva só cor, força da IA e posição.
// #/amigos/desafio/w/800/<fen com '.' no lugar de '/' e '_' no lugar de espaço>
import { Chess, validateFen } from '../../vendor/chess.js';
import { cleanAvatar } from './avatar.js';

export const MIN = 200;
export const MAX = 3000;
export const START = new Chess().fen();

export const duelPath = ({ color, elo, fen }) => `amigos/desafio/${color}/${elo}/${fen === START ? 'inicio' : fen.replaceAll('/', '.').replaceAll(' ', '_')}`;

// Volta FEN limpo, ou lança erro com texto para a tela.
export function checkFen(text) {
  const raw = String(text ?? '').trim();
  if (raw.length > 100 || !validateFen(raw).ok) throw new Error('Essa posição não existe no xadrez.');
  let c;
  try { c = new Chess(raw); } catch { throw new Error('Essa posição não existe no xadrez.'); }
  // Peça demais derruba o motor.
  const all = c.board().flat().filter(Boolean);
  for (const color of ['w', 'b']) {
    const n = (t) => all.filter((p) => p.color === color && p.type === t).length;
    const extra = Math.max(0, n('q') - 1) + ['r', 'b', 'n'].reduce((sum, t) => sum + Math.max(0, n(t) - 2), 0);
    if (n('p') + extra > 8) throw new Error('Essa posição tem peça demais.');
  }
  const turn = c.turn();
  const [king] = c.findPiece({ type: 'k', color: turn === 'w' ? 'b' : 'w' });
  if (c.isAttacked(king, turn)) throw new Error('Quem não joga agora está em xeque. Essa posição não pode acontecer.');
  if (c.isGameOver()) throw new Error('Nessa posição a partida já acabou.');
  return c.fen();
}

// params: pedaços do endereço depois de 'desafio'.
export function parseDuel([color, elo, code] = []) {
  if (!['w', 'b'].includes(color)) throw new Error('O link não diz a cor.');
  if (!/^\d{3,4}$/.test(elo || '') || +elo < MIN || +elo > MAX) throw new Error('O link traz uma força de IA que não existe.');
  if (!code) throw new Error('O link veio sem a posição.');
  return { color, elo: Number(elo), fen: code === 'inicio' ? START : checkFen(code.replaceAll('.', '/').replaceAll('_', ' ')) };
}

// ---- amigos, para quando a conta existir ----
// store.friends guarda uma cópia do que o servidor manda. O servidor é dono.
// { id, handle, name, avatar, elo: { play, puzzle }, status, since, seenAt }
// id: da conta, nunca muda. handle: nome único, sem @. status: abaixo. Datas em ISO ou null.
export const FRIEND_STATUS = ['enviado', 'recebido', 'amigo'];
const text = (x, max) => (typeof x === 'string' ? x.trim().slice(0, max) : '');
const num = (x) => (Number.isFinite(x) ? Math.round(x) : null);
const date = (x) => (typeof x === 'string' && !Number.isNaN(Date.parse(x)) ? new Date(x).toISOString() : null);

// Limpa um amigo vindo de fora. Sem id ou sem status certo, volta null.
export function cleanFriend(x) {
  if (!x || typeof x !== 'object' || !text(x.id, 64) || !FRIEND_STATUS.includes(x.status)) return null;
  return {
    id: text(x.id, 64),
    handle: text(x.handle, 24),
    name: text(x.name, 24) || 'Jogador',
    avatar: cleanAvatar(x.avatar),
    elo: { play: num(x.elo?.play), puzzle: num(x.elo?.puzzle) },
    status: x.status,
    since: date(x.since),
    seenAt: date(x.seenAt),
  };
}
