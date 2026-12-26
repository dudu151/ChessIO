import { abertura } from './formato.js';

export default abertura({
  id: 'doiscavalos', nome: 'Dois Cavalos', lado: 'b', tipo: 'abertura', primeiro: 'e4', nivel: 2,
  ideia: 'Contra a Italiana, ataque e4 na hora em vez de copiar.',
  da: 'Às vezes um peão, se ele vier com cavalo em g5.',
  ganha: 'Iniciativa. Ele tem que responder a você.',
  risco: { tipo: 'sempre', apos: 'e4 e5 Nf3 Nc6 Bc4 Nf6', texto: 'Defesa de primeira. Só precisa saber a resposta ao cavalo em g5.' },
  plano: ['Bata com d5 sempre que ele deixar.', 'Se ganhar tempos, tire as peças. Não corra atrás do peão.', 'Faça o roque cedo.'],
  respostas: [
    { n: '4.', san: 'Ng5', t: 'Ataca f7. Responda d5.', l: 'g5' },
    { n: '4.', san: 'd3', t: 'Calmo. Desenvolva e faça o roque.', l: 'd3' },
    { n: '4.', san: 'Nc3', t: 'Natural e comum. Tem truque para você.', l: 'nc3' },
    { n: '4.', san: 'd4', t: 'Abre o centro. Pegue e contra-ataque.', l: 'd4' },
  ],
  erro: { linha: 'castigo', texto: 'Ele vem com o cavalo em g5 e pega d5 com o bispo. O cavalo fica solto e sua dama come.' },
  linhas: [
    { id: 'g5', nome: 'Cavalo em g5', resumo: 'Ele ataca f7. Você dá um peão e ganha tempo.', lances: `
      e4 | Ele ocupa o centro.
      e5 | Você também.
      Nf3 | Ataca e5. | f3e5
      Nc6 | Defende e5 com uma peça.
      Bc4 | Mira f7. | c4f7
      Nf6 | Ataca e4. Não fica esperando. | f6e4
      Ng5 | Dois ataques em f7: cavalo e bispo. | g5f7 c4f7
      d5 | Fecha a linha do bispo e abre o seu. | d5c4
      exd5 | Pega e olha seu cavalo. | d5c6
      Na5 | Ataque o bispo. Não pegue d5 com o cavalo. | a5c4
      Bb5+ | Xeque para guardar o bispo. | b5e8
      c6 | Tampa e ataca o bispo. Dá um peão. | c6b5
      dxc6 | Pega.
      bxc6 | Pega de volta e ataca o bispo de novo. | c6b5
      Be2 | Volta. Ele perdeu tempo.
      h6 | Expulsa o cavalo. | h6g5
      Nf3 | Recua.
      e4 | Expulsa outra vez. | e4f3
      Ne5 | Procura uma casa no centro.
      Bd6 | Tira peça atacando o cavalo. | d6e5` },
    { id: 'd3', nome: 'Jogo calmo com d3', resumo: 'Ninguém briga. Você se desenvolve igual.', lances: `
      = g5 6
      d3 | Defende e4.
      Bc5 | Mira f2. | c5f2
      c3 | Prepara d4. | d3d4
      d6 | Segura e5 e abre o bispo.
      O-O | Guarda o rei.
      O-O | Você também.
      Re1 | Apoia e4.
      a6 | Faz a casa a7 para seu bispo.
      Bb3 | Guarda o bispo.
      Ba7 | Guarda o seu também. Segue mirando f2. | a7f2` },
    { id: 'nc3', nome: 'Truque do garfo', resumo: 'Você dá o cavalo e recebe de volta com d5.', lances: `
      = g5 6
      Nc3 | Defende e4. Mas dá o truque.
      Nxe4 | Pega! Se ele pegar, d5 faz garfo. | d7d5
      Nxe4 | Pega o cavalo.
      d5 | Garfo de peão: bispo e cavalo. | d5c4 d5e4
      Bd3 | Tenta salvar valor.
      dxe4 | Peça de volta. | e4d3 e4f3
      Bxe4 | Pega o peão.
      Bd6 | Defende e5 e prepara o roque. O centro é seu.` },
    { id: 'd4', nome: 'Centro aberto com d4', resumo: 'Contra-ataque o bispo, não fuja.', lances: `
      = g5 6
      d4 | Abre o centro. | d4e5
      exd4 | Pega.
      e5 | Ataca seu cavalo. | e5f6
      d5 | Ataque o bispo em vez de fugir. | d5c4
      Bb5 | Salva o bispo e crava. | b5e8
      Ne4 | Cavalo na casa forte. | e4f2
      Nxd4 | Pega o peão e bate em c6. | d4c6 b5c6
      Bc5 | Ataca d4 e olha f2. | c5d4 e4f2
      O-O | Guarda o rei.
      O-O | Você também. Peças todas ativas.` },
    { id: 'd4oo', nome: 'd4 e roque', resumo: 'Ele dá e4 e recupera com truque. Fique firme.', lances: `
      = g5 6
      d4 | Abre o centro. | d4e5
      exd4 | Pega.
      O-O | Deixa e4 e quer a coluna do rei. | f1e1
      Nxe4 | Pega. Dá para segurar.
      Re1 | Crava o cavalo. | e1e4
      d5 | Defende e ataca o bispo. | d5c4
      Bxd5 | Pega: seu cavalo cravado não ajuda.
      Qxd5 | Pega de volta.
      Nc3 | Ataca a dama. O peão de d4 está cravado. | c3d5
      Qa5 | A dama sai e segue ativa.
      Nxe4 | Recupera a peça.
      Be6 | Tampa a coluna do rei. Agora roque grande.` },
    { id: 'castigo', nome: 'Bispo pega d5', tag: 'erro', resumo: 'O cavalo de g5 fica sem dono.', lances: `
      = g5 8
      Bxd5? | Pega com a peça errada.
      Nxd5 | Troque. A linha da sua dama até g5 abre. | d8g5
      exd5 | Pega e ataca seu cavalo. | d5c6
      Qxg5 | O cavalo dele era a peça solta. | g5g2
      dxc6 | Pega o outro cavalo.
      Qxg2 | Ataca a torre de h1. Você está ganhando. | g2h1` },
  ],
});
