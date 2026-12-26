import { abertura } from './formato.js';

export default abertura({
  id: 'londres', nome: 'Sistema Londres', lado: 'w', tipo: 'abertura', primeiro: 'd4', nivel: 1,
  ideia: 'Monte sempre a mesma casa: d4, bispo em f4, e3 e c3. Pouca teoria.',
  da: 'Nada. Só abre mão de uma vantagem maior.',
  ganha: 'Posição firme e fácil de repetir.',
  risco: { tipo: 'sempre', apos: 'd4 d5 Bf4', texto: 'Sólido em qualquer nível. O motor diz: igual.' },
  plano: ['Bispo para fora antes de e3.', 'Cavalo em e5 quando puder, apoiado por d4.', 'Bispo em d3 mira h7. Dama e cavalo ajudam depois.'],
  respostas: [
    { n: '3…', san: 'c5', t: 'Bate em d4. Responda com c3.', l: 'principal' },
    { n: '4…', san: 'Qb6', t: 'Ataca b2. Responda com a dama em b3.', l: 'qb6' },
    { n: '3…', san: 'e6', t: 'Oferece troca de bispos em d6.', l: 'bd6' },
    { n: '1…', san: 'Nf6', t: 'Com g6: bispo em g7 mira seu centro.', l: 'g6' },
  ],
  erro: { linha: 'castigo', texto: 'Ele pega b2 com a dama. O cavalo entra em d5 e ameaça c7.' },
  linhas: [
    { id: 'principal', nome: 'A casa de Londres', resumo: 'O desenho padrão das peças.', lances: `
      d4 | Ocupa o centro.
      d5 | Ele também.
      Bf4 | Bispo sai antes de fechar a porta com e3. | f4c7
      Nf6 | Peça para fora.
      e3 | Firma d4.
      c5 | Bate em d4. | c5d4
      c3 | Apoia d4. Se ele trocar, você tem peão para repor.
      Nc6 | Mais pressão em d4. | c6d4
      Nd2 | Cavalo sai sem tampar o peão de c3.
      e6 | Abre o bispo dele.
      Ngf3 | Olha e5. | f3e5
      Bd6 | Quer trocar seu bispo bom. | d6f4
      Bg3 | Deixa ele trocar se quiser. Aí abre sua coluna h.
      O-O | Guarda o rei.
      Bd3 | Mira h7. | d3h7
      b6 | Prepara o bispo em b7.
      O-O | Rei seguro.
      Bb7 | O bispo controla e4. | b7e4
      Qe2 | Apoia o avanço e4. | e3e4` },
    { id: 'qb6', nome: 'Dama em b6', resumo: 'Ele ataca b2. Se errar, leva mate.', tag: 'erro', lances: `
      = principal 7
      Qb6 | Ataca b2. | b6b2
      Qb3 | Defende b2 e oferece a troca. | b3b6
      c4 | Chuta a dama. | c4b3
      Qc2 | Sai e controla e4 e f5. | c2f5
      Bf5? | Ataca sua dama. Mas quem defende f5? | f5c2
      Qxf5 | Ninguém. Bispo de graça.
      Qxb2? | Tenta a torre de a1. Esqueceu o próprio rei. | b2a1
      Qc8# | Mate. A dama dele não volta a tempo.` },
    { id: 'bd6', nome: 'Bispo em d6', resumo: 'Ele quer trocar bispos. Você não se apressa.', lances: `
      = principal 5
      e6 | Fecha o bispo de c8 e prepara d6.
      Nf3 | Controla e5. | f3e5
      Bd6 | Oferece a troca. | d6f4
      Bg3 | Se trocar, sua torre de h1 ganha a coluna.
      O-O | Guarda o rei.
      Nbd2 | Peça para fora. Apoia e4. | d2e4
      c5 | Bate em d4. | c5d4
      c3 | Apoia d4.
      Nc6 | Mais pressão em d4.
      Bd3 | Mira h7. Depois vem o roque. | d3h7` },
    { id: 'g6', nome: 'Contra bispo em g7', resumo: 'Ele deixa você no centro. Fique firme.', lances: `
      d4 | Ocupa o centro.
      Nf6 | Controla e4. Não mostra o plano ainda. | f6e4
      Bf4 | O mesmo desenho de sempre.
      g6 | O bispo vai para g7. | f8g7
      e3 | Firma d4. O bispo dele vai bater em pedra.
      Bg7 | Mira d4 e b2. | g7d4
      Nf3 | Mais uma peça em d4 e e5.
      O-O | Guarda o rei.
      Be2 | Prepara o roque.
      d6 | Quer jogar e5. | e7e5
      h3 | Faz a casa h2 para o bispo fugir. | f4h2
      Nbd7 | Apoia e5.
      O-O | Rei seguro e centro firme.` },
    { id: 'castigo', nome: 'Peão envenenado em b2', tag: 'erro', resumo: 'A dama dele come e se perde.', lances: `
      = principal 3
      c5 | Bate em d4 cedo. | c5d4
      e3 | Firma d4.
      Qb6 | Ataca b2 e d4. | b6b2
      Nc3 | Ataca d5. Deixa b2 de isca. | c3d5
      Qxb2? | Morde a isca. | b2c3
      Nxd5 | O cavalo ameaça c7, com ataque a rei e torre. | d5c7` },
  ],
});
