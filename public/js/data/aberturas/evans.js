import { abertura } from './formato.js';

export default abertura({
  id: 'evans', nome: 'Gambito Evans', lado: 'w', tipo: 'gambito', primeiro: 'e4', nivel: 2,
  ideia: 'Dê o peão de b para o bispo perder tempo. Use o tempo para tomar o centro.',
  da: 'Um peão, às vezes dois.',
  ganha: 'Centro grande, linhas abertas e rei rival preso no meio.',
  risco: { tipo: 'sempre', apos: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4', texto: 'É gambito de verdade. Se o rival souber tudo, fica igual.' },
  plano: ['Ponha peões em d4 e e4.', 'Faça o roque cedo. O ataque precisa da torre em e1.', 'Dama em b3 e bispo em a3 prendem o rei dele no centro.'],
  respostas: [
    { n: '4…', san: 'Bxb4', t: 'Aceita. Depois recua para a5, e7 ou c5.', l: 'a5' },
    { n: '4…', san: 'Bb6', t: 'Recusa. Você ganha espaço de graça.', l: 'recusado' },
  ],
  erro: { linha: 'castigo', texto: 'Ele pega peão atrás de peão e deixa o rei no meio. A torre em e1 abre a coluna e o bispo de a5 cai.' },
  linhas: [
    { id: 'a5', nome: 'Bispo em a5', resumo: 'A resposta mais comum. Ele fica preso na diagonal.', lances: `
      e4 | Ocupa o centro.
      e5 | Ele também.
      Nf3 | Ataca e5. | f3e5
      Nc6 | Defende e5.
      Bc4 | Mira f7. | c4f7
      Bc5 | Mira f2. Mas o bispo pode ser atacado. | c5f2
      b4 | O gambito! O peão chama o bispo para fora do lugar. | b4c5
      Bxb4 | Aceita o peão.
      c3 | Ataca o bispo e prepara d4. Dois trabalhos num lance. | c3b4 d2d4
      Ba5 | Recua e ainda crava seu peão de c3. | a5e1
      d4 | Agora o centro é seu. | d4e5
      exd4 | Quer abrir a linha até seu rei.
      O-O | Não pegue ainda. Rei seguro solta o peão de c3.
      d6 | Segura o avanço e5.
      cxd4 | Pega o peão de volta. Centro perfeito.
      Bb6 | Pressiona d4. | b6d4
      Nc3 | Todas as peças saem com um alvo. | c3d5` },
    { id: 'nge7', nome: 'Defesa com cavalo em e7', resumo: 'A melhor defesa dele. O jogo fica igual.', lances: `
      = a5 13
      Nge7 | Quer jogar d5 e devolver um peão para respirar. | d7d5
      cxd4 | Refaz o centro. Dois peões lado a lado.
      d5 | O golpe dele. Bate no bispo e no centro. | d5c4 d5e4
      exd5 | Troca e abre a coluna do rei.
      Nxd5 | Pega de volta. Ainda não fez o roque.
      Ba3 | O bispo tira a casa f8. O rei dele não consegue o roque. | a3f8` },
    { id: 'e7', nome: 'Bispo em e7', resumo: 'Ele se fecha. Você ataca a ala do rei.', lances: `
      = a5 9
      Be7 | Volta para casa. Quer um jogo sólido.
      d4 | Centro primeiro.
      Na5 | Ataca seu bispo de c4. | a5c4
      Be2 | Guarda o bispo. O cavalo dele ficou na beira.
      exd4 | Troca no centro.
      Qxd4 | A dama no centro mira g7. | d4g7
      Nf6 | Tampa g7 e ataca e4. | f6e4
      e5 | Bate no cavalo. | e5f6
      Nc6 | Responde atacando a dama. | c6d4
      Qh4 | A dama foge e segue perto do rei. | h4f6
      Nd5 | O cavalo salta para o centro e abre o bispo em você. | e7h4
      Qg3 | Sai do ataque e mira g7 outra vez. | g3g7` },
    { id: 'c5', nome: 'Bispo em c5', resumo: 'Ele volta com o bispo. Você ganha o centro todo.', lances: `
      = a5 9
      Bc5 | Volta e tenta frear d4. | c5d4
      d4 | Vem assim mesmo, atacando o bispo. | d4c5
      exd4 | Pega um peão.
      O-O | Calma. Rei seguro antes de pegar.
      d6 | Abre o bispo dele.
      cxd4 | Agora sim. O bispo é atacado de novo. | d4c5
      Bb6 | Recua e olha d4. | b6d4
      Nc3 | Cavalo sai. Centro forte. | c3d5
      Bg4 | Crava seu cavalo, defensor de d4. | g4d1
      Bb5 | Crava o cavalo dele também. O próximo é d5. | b5e8 d4d5` },
    { id: 'recusado', nome: 'Gambito recusado', resumo: 'Ele não pega. Você ganha espaço.', lances: `
      = a5 7
      Bb6 | Não aceita. Guarda o bispo mirando f2. | b6f2
      a4 | Ameaça a5 e prender o bispo. | a4a5
      a6 | Faz uma casa de fuga em a7.
      Nc3 | Peça para fora, olho em d5. | c3d5
      Nf6 | Ataca e4. | f6e4
      Nd5 | Cavalo forte no centro. Quer trocar em b6. | d5b6
      Nxd5 | Troca o cavalo chato.
      exd5 | Pega de volta atacando o outro cavalo. | d5c6` },
    { id: 'castigo', nome: 'Ele pega demais', tag: 'erro', resumo: 'Três peões na mão e o rei no meio.', lances: `
      = a5 13
      dxc3 | Pega o terceiro peão. Não tirou o rei do centro.
      Qb3 | Dama e bispo miram f7 juntos. | b3f7 c4f7
      Qf6 | Defende f7.
      e5 | Isca: ataca a dama. | e5f6
      Nxe5? | Pega o quarto peão e abre a coluna do rei.
      Re1 | Crava o cavalo no rei. | e1e8
      d6 | Defende o cavalo.
      Nxe5 | Troca o defensor.
      dxe5 | Pega de volta.
      Qb5+ | Xeque e ataque ao bispo de a5. Um dos dois cai. | b5e8 b5a5` },
  ],
});
