import { abertura } from './formato.js';

export default abertura({
  id: 'viena', nome: 'Gambito de Viena', lado: 'w', tipo: 'gambito', primeiro: 'e4', nivel: 1,
  ideia: 'Cavalo em c3 primeiro, f4 depois. É o Gambito do Rei com o centro protegido.',
  da: 'Um peão em f4, que quase sempre volta.',
  ganha: 'O avanço e5, que expulsa o cavalo dele.',
  risco: { tipo: 'sempre', apos: 'e4 e5 Nc3 Nf6 f4', texto: 'Seguro para um gambito. Com a melhor defesa fica igual.' },
  plano: ['Se ele pegar f4, empurre e5 na hora.', 'Peões em d4 e e5, bispo em f4.', 'Roque e coluna f aberta para a torre.'],
  respostas: [
    { n: '3…', san: 'd5', t: 'A melhor. Bate no centro.', l: 'd5' },
    { n: '3…', san: 'exf4', t: 'A mais comum entre iniciantes. Boa para você.', l: 'aceito' },
    { n: '3…', san: 'd6', t: 'Segura e5 com calma.', l: 'd6' },
    { n: '3…', san: 'Nc6', t: 'Parece natural, mas perde tempo.', l: 'nc6' },
  ],
  erro: { linha: 'castigo', texto: 'Ele crava e5 com a dama em e7 e depois joga d6. O cavalo pula em d5 e pega c7.' },
  linhas: [
    { id: 'd5', nome: 'Ele bate com d5', resumo: 'A resposta certa. Jogo igual e ativo.', lances: `
      e4 | Ocupa o centro.
      e5 | Ele também.
      Nc3 | Defende e4 antes de tudo. | c3e4
      Nf6 | Ataca e4. | f6e4
      f4 | O gambito. Ataca e5. | f4e5
      d5 | Responde no centro. É o melhor. | d5e4
      fxe5 | Pega e ataca o cavalo. | e5f6
      Nxe4 | O cavalo vai para o centro.
      Nf3 | Impede a dama em h4 com xeque. | f3h4
      Be7 | Prepara o roque.
      d4 | Firma e5 e abre o bispo.
      O-O | Guarda o rei.
      Bd3 | Mira o cavalo e o rei. | d3e4
      f5 | Protege o cavalo.
      exf6 | Pega de passagem. Tira o apoio dele.
      Nxf6 | Pega de volta.
      O-O | Rei seguro. Torre na coluna f.` },
    { id: 'aceito', nome: 'Ele pega f4', resumo: 'O cavalo dele volta para casa.', lances: `
      = d5 5
      exf4 | Pega o peão. Agora e5 está livre.
      e5 | Expulsa o cavalo. Esse é o motivo do gambito. | e5f6
      Ng8 | Volta para casa. Ele perdeu dois tempos.
      Nf3 | Impede dama em h4. | f3h4
      d6 | Tenta quebrar seu centro. | d6e5
      d4 | Segura e5 e ataca f4. | c1f4
      dxe5 | Troca.
      Qe2 | Crava o peão de e5 no rei. | e2e8
      Bb4 | Crava seu cavalo. | b4e1
      Qxe5+ | Pega com xeque. | e5e8
      Qe7 | Tampa e quer trocar damas.
      Bxf4 | Peão de volta e peças fora.` },
    { id: 'd6', nome: 'Ele segura com d6', resumo: 'Jogo calmo. Você tem mais espaço.', lances: `
      = d5 5
      d6 | Defende e5. Fecha o próprio bispo.
      Nf3 | Mais pressão em e5. | f3e5
      Nc6 | Mais defesa em e5.
      Bb5 | Crava o defensor. | b5e8
      exf4 | Agora ele pega.
      d4 | Toma o centro. | c1f4
      Be7 | Prepara o roque.
      Bxf4 | Peão de volta.
      O-O | Guarda o rei.
      O-O | Você também. Centro e espaço são seus.` },
    { id: 'nc6', nome: 'Cavalo em c6', resumo: 'Os cavalos dele correm sem parar.', lances: `
      = d5 5
      Nc6? | Defende e5, mas os cavalos vão ser chutados.
      fxe5 | Pega e força o cavalo ao centro.
      Nxe5 | Pega de volta.
      d4 | Primeiro chute. | d4e5
      Ng6 | Foge.
      e5 | Segundo chute. | e5f6
      Ng8 | Volta para casa.
      Nf3 | Você tira peça enquanto ele recua.
      d6 | Tenta quebrar o centro. | d6e5
      Bc4 | Mira f7. | c4f7
      dxe5 | Pega.
      Qe2 | Vai recuperar e5 com ganho de tempo. O rei dele está no meio. | e2e5 e2e8` },
    { id: 'castigo', nome: 'Garfo em c7', tag: 'erro', resumo: 'Ele crava e5 e esquece o cavalo.', lances: `
      = aceito 7
      Qe7? | Crava seu peão de e5. Quer ganhá-lo. | e7e5
      Qe2 | Desfaz a cravada. A ameaça no cavalo volta. | e5f6
      Ng8 | O cavalo volta.
      Nf3 | Defende e5 e impede dama em h4. | f3e5
      d6? | Ataca e5, mas deixa a casa d5. | d6e5
      Nd5 | Ataca a dama e c7 ao mesmo tempo. | d5e7 d5c7
      Qd8 | Volta para defender c7.
      Nxc7+ | Pega mesmo assim! Se a dama pegar, a coluna do rei abre contra ele. | c7e8 c7a8
      Qxc7 | Pega o cavalo.
      exd6+ | Xeque da dama e ataque do peão à dama. A dama dele cai. | e2e8 d6c7` },
  ],
});
