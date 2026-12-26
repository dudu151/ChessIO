// Mapa da trilha. Só títulos e ordem.
// O conteúdo de cada lição mora em data/licoes/<unidade>.js
// type: licao | treino | puzzle | partida | bau

// O id fica salvo no navegador do aluno: nunca renumere. Nó que entra no meio traz o seu id no terceiro lugar.
const U = (id, title, desc, names) => ({
  id,
  title,
  desc,
  nodes: names.map(([type, t, own], i) => ({ id: own || `${id}-${i + 1 - names.filter((n) => n[2]).length}`, type, title: t })),
});

export const SECTIONS = [
  { rank: 'peao', title: 'Peão', units: [
    U('pense', 'Pare e pense', 'O que o rival quer? Pergunte antes de cada lance.', [['licao', 'Palavras do xadrez', 'pense-0'], ['licao', 'O roque', 'pense-roque'], ['licao', 'Xeque, captura, ameaça'], ['treino', 'Ache a ameaça'], ['licao', 'Seu lance é seguro?'], ['puzzle', 'O rival armou algo'], ['partida', 'Partida pensada']]),
    U('graca', 'Nada de graça', 'Conte quem ataca e quem defende.', [['licao', 'Peça solta'], ['treino', 'Conte atacantes'], ['licao', 'Troca boa, troca ruim'], ['puzzle', 'Pegue a peça solta'], ['partida', 'Não perca peça']]),
    U('mates1', 'Primeiros mates', 'Feche a partida quando está ganhando.', [['licao', 'Escada de torres'], ['licao', 'Dama e rei'], ['treino', 'Mate do corredor'], ['puzzle', 'Mate em 1'], ['partida', 'Ganhe do rei só']]),
    U('abrir', 'Abra bem', 'Centro, peças para fora, rei seguro.', [['licao', 'Três regras da abertura'], ['treino', 'Rei seguro'], ['licao', 'Pare o mate pastor'], ['puzzle', 'Puna a abertura ruim'], ['partida', 'Dez lances bons']]),
    U('tatica1', 'Garfo e cravada', 'Um lance, dois problemas para o rival.', [['licao', 'Garfo'], ['licao', 'Cravada'], ['treino', 'Cavalo que garfa'], ['puzzle', 'Ache o golpe'], ['partida', 'Chefe: Peão']]),
  ] },
  { rank: 'cavalo', title: 'Cavalo', units: [
    U('gambito1', 'Seu primeiro gambito', 'Dê um peão. Ganhe tempo e centro.', [['licao', 'O que é gambito'], ['licao', 'Gambito da Dama'], ['licao', 'Gambito Escocês'], ['treino', 'Aceito ou recusado'], ['partida', 'Jogue o gambito']]),
    U('plano', 'Jogue com plano', 'Ache a pior peça. Melhore ela.', [['licao', 'Pior peça'], ['licao', 'Coluna aberta'], ['treino', 'Escolha o plano'], ['puzzle', 'Lance calmo'], ['partida', 'Partida com plano']]),
    U('tatica2', 'Golpes escondidos', 'Espeto, descoberto e desvio.', [['licao', 'Espeto'], ['licao', 'Ataque descoberto'], ['licao', 'Desvio'], ['puzzle', 'Dois em dois lances'], ['partida', 'Chefe: Cavalo']]),
  ] },
  { rank: 'bispo', title: 'Bispo', units: [
    U('ataque', 'Ataque ao rei', 'Traga mais peças que a defesa.', [['licao', 'Sacrifício em h7'], ['licao', 'Gambito Evans'], ['treino', 'Conte atacantes'], ['puzzle', 'Mate em 3'], ['partida', 'Ataque de verdade']]),
    U('finais1', 'Finais que ganham', 'Rei ativo e oposição.', [['licao', 'Oposição'], ['licao', 'Regra do quadrado'], ['treino', 'Coroe o peão'], ['puzzle', 'Ganhe ou empate'], ['partida', 'Chefe: Bispo']]),
  ] },
  { rank: 'torre', title: 'Torre', units: [
    U('calculo', 'Cálculo', 'Lances candidatos e linha até o fim.', [['licao', 'Lances candidatos'], ['treino', 'Veja sem mexer'], ['licao', 'Lance do meio'], ['puzzle', 'Conta longa'], ['partida', 'Partida lenta']]),
    U('peoes', 'Estrutura de peões', 'O peão manda no plano.', [['licao', 'Peão isolado'], ['licao', 'Casa fraca'], ['treino', 'Qual ruptura'], ['puzzle', 'Pressione a fraqueza'], ['partida', 'Chefe: Torre']]),
  ] },
  { rank: 'dama', title: 'Dama', units: [
    U('profilaxia', 'Tire o plano do rival', 'Pare a ideia antes que ela nasça.', [['licao', 'Profilaxia'], ['treino', 'Ache a ideia dele'], ['licao', 'Duas fraquezas'], ['puzzle', 'Só um lance salva'], ['partida', 'Chefe: Dama']]),
  ] },
  { rank: 'rei', title: 'Rei', units: [
    U('mestre', 'Rumo a mestre', 'Repertório, finais de torre e torneio de verdade.', [['licao', 'Monte seu repertório'], ['licao', 'Lucena e Philidor'], ['treino', 'Analise sem motor'], ['puzzle', 'Estudo de mestre'], ['partida', 'Chefe: Rei']]),
  ] },
];

export const UNITS = SECTIONS.flatMap((s) => s.units.map((u) => ({ ...u, rank: s.rank })));
export const NODES = UNITS.flatMap((u) => u.nodes.map((n) => ({ ...n, unit: u.id })));

// Unidades com conteúdo em data/licoes/. O resto mostra "Em obra".
export const READY = ['pense', 'graca', 'mates1', 'abrir', 'tatica1', 'gambito1', 'plano', 'tatica2'];

// O que está aberto. s = store.get(): sem ele, vale só a ordem das lições.
// Teste de pular guarda em s.unlocked[unidade]. Nivelamento guarda em s.placement.elo.
function jumpUnit(s) {
  const elo = s.placement?.elo ?? -1;
  const secs = SECTIONS.map((x) => x.rank);
  return UNITS.findLastIndex((u) => s.unlocked?.[u.id] || (READY.includes(u.id) && u.id === firstUnit(u.rank) && RANK_MIN[secs.indexOf(u.rank)] <= elo));
}
const firstUnit = (rank) => SECTIONS.find((x) => x.rank === rank).units[0].id;
const RANK_MIN = [0, 600, 1000, 1400, 1800, 2200]; // igual a RANKS em progress.js

// Entraram depois, no começo. Ficam abertas para quem já tinha começado, sem mudar o lugar dele.
export const LATE = ['pense-0', 'pense-roque'];
export const started = (lessons) => Object.keys(lessons).some((id) => !LATE.includes(id));

// Onde o aluno está: primeiro nó não feito a partir da unidade mais alta que ele abriu.
export function currentNode(lessons, s = {}) {
  const from = Math.max(0, jumpUnit(s));
  const todo = (n) => !lessons[n.id] && (!LATE.includes(n.id) || !started(lessons));
  return NODES.find((n) => todo(n) && UNITS.findIndex((u) => u.id === n.unit) >= from) || NODES.find(todo) || null;
}
export function isOpen(id, lessons, s = {}) {
  if (lessons[id] || id === 'pense-1') return true; // pense-1 sempre foi aberta
  if (LATE.includes(id) && started(lessons)) return true;
  const i = NODES.findIndex((n) => n.id === id);
  if (i < 0) return false;
  const u = UNITS.findIndex((x) => x.id === NODES[i].unit);
  const min = RANK_MIN[SECTIONS.findIndex((x) => x.rank === UNITS[u].rank)];
  if (min <= (s.placement?.elo ?? -1) || u < jumpUnit(s) || i === 0) return true;
  if (s.unlocked?.[UNITS[u].id] && NODES[i].id === UNITS[u].nodes[0].id) return true;
  return !!lessons[NODES[i - 1].id];
}

// Teste de pular. Só para unidade fechada e pronta, que não é a primeira.
export function canSkip(unitId, s) {
  const i = UNITS.findIndex((u) => u.id === unitId);
  return i > 0 && READY.includes(unitId) && !isOpen(UNITS[i].nodes[0].id, s.lessons, s);
}
// De onde saem as perguntas: o que fica para trás e a seção de chegada.
export function skipPool(unitId) {
  const i = UNITS.findIndex((u) => u.id === unitId);
  const { rank } = UNITS[i];
  const ready = (list) => list.filter((u) => READY.includes(u.id));
  const same = ready(UNITS.slice(0, i).filter((u) => u.rank === rank));
  const before = same.length ? same : ready(UNITS.slice(0, i));
  return { before: before.map((u) => u.id), section: ready(UNITS.filter((u) => u.rank === rank)).map((u) => u.id) };
}
