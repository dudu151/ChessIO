// Estado do app. Hoje salva no navegador.
// Para ligar conta depois: troque o adapter com useAdapter(). Páginas não mudam.

const KEY = 'chessio:v1';

export const DEFAULTS = {
  v: 1,
  profile: { name: 'Jogador', avatar: { piece: 'n', color: '#00C795' }, bio: '', createdAt: null },
  prefs: {
    theme: 'auto', // auto | light | dark
    pieces: 'chiclete',
    board: 'menta',
    coords: true,
    sound: true,
    motion: 'auto', // auto | on | off. Ver core/anim.js
    coach: 'guiado', // guiado | aviso | livre
  },
  xp: 0,
  // play: Elo de treino, contra a IA. online: contra pessoas, null até a primeira partida.
  // puzzle: nível de puzzle mostrado, nunca desce. Só partida tira Elo.
  elo: { play: 500, online: null, puzzle: 500 },
  puzzleLevel: null, // nível de treino, sobe e desce. Escolhe a dificuldade. null = elo.puzzle
  streak: { count: 0, best: 0, last: null },
  goal: { daily: 40, day: null, today: 0 },
  lessons: {}, // id -> { stars, best, doneAt }
  basico: {}, // id -> { niveis: [estrelas], stars, doneAt }. Ver data/basico.js
  unlocked: {}, // unidade -> data. Aberta pelo teste de pular
  puzzles: {}, // id -> { ok, tries, at }
  puzzleExtra: {}, // { best, daily }
  mates: {}, // id -> { done, at }
  openings: {}, // id -> { reps, due, ease }
  videos: {}, // id -> { seenAt }
  badges: {}, // id -> data ISO
  current: null, // partida aberta
  games: [], // mais nova primeiro
  placement: null, // { elo, at }
  duels: [], // ver core/desafio.js
  friends: [], // vazio até ter conta
};

const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);

// Junta o salvo com os padrões. Campo novo ganha valor padrão.
export function merge(base, saved) {
  if (!isObj(base)) return saved === undefined ? base : saved;
  const out = { ...base };
  if (!isObj(saved)) return out;
  for (const k of Object.keys(saved)) {
    out[k] = isObj(base[k]) ? merge(base[k], saved[k]) : saved[k];
  }
  return out;
}

const localAdapter = {
  load() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || 'null');
    } catch {
      return null;
    }
  },
  save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  },
};

let adapter = localAdapter;
let state = null;
const subs = new Set();

export const store = {
  get() {
    if (!state) {
      state = merge(structuredClone(DEFAULTS), adapter.load());
      state.profile.createdAt ??= new Date().toISOString();
    }
    return state;
  },
  // fn muda o rascunho. Depois salva e avisa quem escuta.
  update(fn) {
    const draft = structuredClone(this.get());
    fn(draft);
    draft.games = draft.games.slice(0, 200);
    state = draft;
    const saved = adapter.save(state);
    subs.forEach((cb) => cb(state));
    return saved;
  },
  on(cb) {
    subs.add(cb);
    return () => subs.delete(cb);
  },
  exportJson() {
    return JSON.stringify(this.get(), null, 2);
  },
  importJson(text) {
    const data = JSON.parse(text);
    if (!isObj(data) || data.v !== 1) throw new Error('Arquivo não é do ChessIO');
    this.update((s) => Object.assign(s, merge(structuredClone(DEFAULTS), data)));
  },
  reset() {
    this.update((s) => {
      for (const k of Object.keys(s)) delete s[k];
      Object.assign(s, structuredClone(DEFAULTS));
      s.profile.createdAt = new Date().toISOString();
    });
  },
};

export function useAdapter(next) {
  adapter = next;
  state = null;
  subs.forEach((cb) => cb(store.get()));
}
