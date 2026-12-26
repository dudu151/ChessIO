// Revisão espaçada. Conta pura em cima, store embaixo.
// Guarda em store.openings['italiana:legal'] = { reps, due, ease, dias }.
import { store } from '../../core/store.js';
import { addXp, dayKey } from '../../core/progress.js';
import { ABERTURAS } from '../../data/aberturas/index.js';

export function diaMais(dia, n) {
  const [y, m, d] = dia.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + n));
}

export const venceu = (c, hoje = dayKey()) => !!c && c.due <= hoje;

// erros: quantos lances o aluno errou ou pediu dica.
export function proxima(c, erros, hoje = dayKey()) {
  const velho = { reps: 0, ease: 2.5, dias: 0, ...c };
  const ease = Math.min(3, Math.max(1.3, velho.ease + (erros === 0 ? 0.1 : erros <= 2 ? -0.15 : -0.3)));
  if (erros > 2) return { reps: 0, dias: 1, due: diaMais(hoje, 1), ease };
  const reps = velho.reps + 1;
  const dias = reps === 1 ? 1 : reps === 2 ? 3 : Math.max(velho.dias + 1, Math.round(velho.dias * (erros ? 1.2 : ease)));
  return { reps, dias, due: diaMais(hoje, dias), ease };
}

const TODAS = ABERTURAS.flatMap((a) => a.linhas.map((l) => ({ a, l })));

export const estado = (l) => store.get().openings[l.key];
export const paraHoje = () => TODAS.filter(({ l }) => venceu(estado(l)));
export const sabidas = (a) => a.linhas.filter((l) => estado(l)).length;

// Terminou de aprender. Volta amanhã. XP só na primeira vez.
export function aprendeu(l) {
  if (estado(l)) return 0;
  store.update((s) => { s.openings[l.key] = { reps: 0, dias: 1, due: diaMais(dayKey(), 1), ease: 2.5 }; });
  addXp(15, 'Abertura nova');
  return 15;
}

// Terminou um treino. Só muda a data se estava vencida, era nova, ou errou muito.
export function treinou(l, erros) {
  const c = estado(l);
  const valia = !c || venceu(c);
  if (valia || erros > 2) store.update((s) => { s.openings[l.key] = proxima(c, erros); });
  const xp = valia ? Math.max(8, 15 - erros * 2) : 4;
  addXp(xp, 'Treino de abertura');
  return xp;
}

export function quando(c, hoje = dayKey()) {
  if (!c) return 'Nova';
  if (venceu(c, hoje)) return 'Revisar hoje';
  const [a, b] = [hoje, c.due].map((d) => Date.parse(`${d}T12:00:00Z`));
  const n = Math.round((b - a) / 864e5);
  return n === 1 ? 'Volta amanhã' : `Volta em ${n} dias`;
}
