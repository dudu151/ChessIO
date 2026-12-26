import { abertura } from './formato.js';

export default abertura({
  id: 'dama', nome: 'Gambito da Dama', lado: 'w', tipo: 'gambito', primeiro: 'd4', nivel: 1,
  ideia: 'Ofereça o peão de c para tirar o peão dele de d5.',
  da: 'Quase nada. O peão de c4 volta fácil.',
  ganha: 'Mais centro e pressão calma.',
  risco: { tipo: 'sempre', apos: 'd4 d5 c4', texto: 'O gambito mais seguro que existe. Campeões mundiais jogam.' },
  plano: ['Tire as peças, faça o roque e ponha a torre em c1.', 'Procure o avanço e4 na hora certa.', 'Se ele pegar c4, recupere com o bispo.'],
  respostas: [
    { n: '2…', san: 'e6', t: 'Recusa e segura d5.', l: 'recusado' },
    { n: '2…', san: 'c6', t: 'Eslava. Segura d5 e deixa o bispo livre.', l: 'eslava' },
    { n: '2…', san: 'dxc4', t: 'Aceita. Você recupera com e3.', l: 'aceito' },
    { n: '2…', san: 'Nf6', t: 'Erro leve e comum. Você ganha o centro.', l: 'nf6' },
  ],
  erro: { linha: 'castigo', texto: 'Ele tenta segurar o peão de c4 com b5. Você quebra com a4 e a dama em f3 ganha peça.' },
  cuidado: { seq: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8 Bb4+', texto: 'O cavalo de f6 parece cravado. Se você pegar d5 com o cavalo, ele larga a dama, dá xeque e fica com uma peça a mais.' },
  linhas: [
    { id: 'recusado', nome: 'Gambito recusado', resumo: 'O jogo mais clássico.', lances: `
      d4 | Ocupa o centro com um peão defendido pela dama.
      d5 | Ele também.
      c4 | O gambito. Bate no peão de d5. | c4d5
      e6 | Defende d5. Fecha o próprio bispo de c8.
      Nc3 | Mais pressão em d5. | c3d5
      Nf6 | Mais defesa em d5.
      Bg5 | Crava o cavalo que defende d5. | g5d8
      Be7 | Desfaz a cravada.
      e3 | Firma d4 e abre o bispo de f1.
      O-O | Guarda o rei.
      Nf3 | Peça para fora, controle de e5. | f3e5
      Nbd7 | Prepara c5. | c7c5
      Rc1 | Torre na coluna que vai abrir. | c1c7
      c6 | Reforça d5.
      Bd3 | Bispo mira h7. | d3h7
      dxc4 | Espera seu bispo mexer para pegar. Quer ganhar um tempo.
      Bxc4 | Pega de volta. Falta só o roque.` },
    { id: 'eslava', nome: 'Defesa Eslava', resumo: 'Ele pega c4 depois. Você recupera com calma.', lances: `
      = recusado 3
      c6 | Defende d5 sem fechar o bispo de c8.
      Nf3 | Peça para fora.
      Nf6 | Ele também.
      Nc3 | Pressiona d5. | c3d5
      dxc4 | Agora pega. Quer segurar com b5. | b7b5
      a4 | Impede b5. | a4b5
      Bf5 | Tira o bispo antes de fechar com e6. Controla e4. | f5e4
      e3 | Abre o bispo para pegar c4. | f1c4
      e6 | Abre o outro bispo.
      Bxc4 | Peão de volta.
      Bb4 | Crava seu cavalo. | b4c3
      O-O | Rei seguro. O próximo sonho é e4. | e3e4` },
    { id: 'aceito', nome: 'Gambito aceito', resumo: 'Ele pega. Você recupera e joga solto.', lances: `
      = recusado 3
      dxc4 | Aceita. Larga o centro.
      e3 | Abre o bispo para pegar c4. | f1c4
      Nf6 | Tira peça. Não tenta segurar o peão.
      Bxc4 | Peão de volta e bispo ativo.
      e6 | Abre o bispo e tampa a diagonal até f7.
      Nf3 | Peça para fora.
      c5 | Bate no seu centro. | c5d4
      O-O | Rei seguro primeiro.
      a6 | Quer b5 para atacar o bispo. | b7b5
      Nc3 | Todas as peças saem. Depois e4. | e3e4` },
    { id: 'nf6', nome: 'Cavalo em f6 cedo', resumo: 'Ele deixa trocar em d5. O centro é seu.', lances: `
      = recusado 3
      Nf6 | Defende d5 com peça. Devia ser com peão.
      cxd5 | Troca seu peão de lado pelo do centro.
      Nxd5 | O cavalo pega, mas vai ser chutado por e4. | e2e4
      Nf3 | Peça para fora. Prepara e4.
      Bf5 | Impede e4. | f5e4
      Nbd2 | Apoia e4 outra vez. O peão vai andar. | e2e4 d2e4` },
    { id: 'albin', nome: 'Contra-gambito Albin', resumo: 'Ele dá um peão. Você fica com ele e joga bem.', lances: `
      = recusado 3
      e5 | Contra-gambito. Quer um peão chato em d4. | e5d4
      dxe5 | Pega o peão.
      d4 | O peão avança e aperta. Cuidado com e3 agora. | d4e3
      Nf3 | Ataca d4. Não jogue e3 já: tem armadilha. | f3d4
      Nc6 | Defende d4 e ataca e5. | c6e5
      g3 | O bispo vai para g2, na diagonal longa. | f1g2
      Bg4 | Quer trocar o cavalo que defende e5. | g4f3
      Bg2 | Bispo forte na diagonal. | g2b7
      Qd7 | Prepara roque grande e bispo em h3. | d7h3
      O-O | Rei seguro. Você tem um peão a mais.` },
    { id: 'castigo', nome: 'Ele segura c4 com b5', tag: 'erro', resumo: 'Ganância de peão. Você ganha uma peça.', lances: `
      = aceito 5
      b5 | Protege c4. Parece bom.
      a4 | Bate na base da cadeia. | a4b5
      c6? | Segura b5, mas abre a diagonal até a torre.
      axb5 | Troca.
      cxb5? | Pega de volta. A torre de a8 ficou exposta.
      Qf3 | Ataca a torre de a8 na diagonal limpa. | f3a8
      Nc6 | Dá o cavalo para salvar a torre.
      Qxc6+ | Cavalo de graça e com xeque. | c6e8 c6a8` },
  ],
});
