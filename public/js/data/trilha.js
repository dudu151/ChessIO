// Mapa da trilha. Só títulos e ordem.
// O conteúdo de cada lição mora em data/licoes/<unidade>.js
// type: licao | treino | puzzle | partida | bau

const U = (id, title, desc, names) => ({
  id,
  title,
  desc,
  nodes: names.map(([type, t], i) => ({ id: `${id}-${i + 1}`, type, title: t })),
});

export const SECTIONS = [
  { rank: 'peao', title: 'Peão', units: [
    U('pense', 'Pare e pense', 'O que o rival quer? Pergunte antes de cada lance.', [['licao', 'Xeque, captura, ameaça'], ['treino', 'Ache a ameaça'], ['licao', 'Seu lance é seguro?'], ['puzzle', 'O rival armou algo'], ['partida', 'Partida pensada']]),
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

// Primeiro nó não feito. Tudo antes dele está aberto.
export function currentNode(lessons) {
  return NODES.find((n) => !lessons[n.id]) || null;
}
export function isOpen(id, lessons) {
  const cur = currentNode(lessons);
  return !cur || !!lessons[id] || NODES.findIndex((n) => n.id === id) <= NODES.indexOf(cur);
}
