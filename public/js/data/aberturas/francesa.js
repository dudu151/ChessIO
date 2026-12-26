import { abertura } from './formato.js';

export default abertura({
  id: 'francesa', nome: 'Defesa Francesa', lado: 'b', tipo: 'abertura', primeiro: 'e4', nivel: 2,
  ideia: 'Faça uma parede em e6 e d5. Depois bata no peão de d4 com c5.',
  da: 'Espaço. O bispo de c8 demora a sair.',
  ganha: 'Um alvo claro: o peão de d4.',
  risco: { tipo: 'sempre', apos: 'e4 e6', texto: 'Firme em qualquer nível. Tenha paciência com o bispo de c8.' },
  plano: ['Bata com c5 e ponha o cavalo em c6.', 'Dama em b6 olha d4 e b2.', 'Se ele tiver peão em e5, quebre com f6 depois do roque.'],
  respostas: [
    { n: '3.', san: 'e5', t: 'Avanço. Bata com c5 na hora.', l: 'avanco' },
    { n: '3.', san: 'exd5', t: 'Troca. Seu bispo de c8 fica livre.', l: 'troca' },
    { n: '3.', san: 'Nc3', t: 'Defende e4. Ataque com cavalo em f6.', l: 'nc3' },
    { n: '3.', san: 'Nd2', t: 'Defende sem deixar cravar.', l: 'nd2' },
  ],
  erro: { linha: 'castigo', texto: 'Ele ataca seu bispo com b4 e esquece f2. O bispo entra com xeque.' },
  cuidado: { seq: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Nxd4 Nxd4 Qxd4 Bb5+', texto: 'Com o bispo dele em d3, d4 é isca. Se sua dama pegar, bispo em b5 dá xeque e a dama cai. Jogue bispo em d7 antes.' },
  linhas: [
    { id: 'avanco', nome: 'Avanço', resumo: 'Tudo contra d4.', lances: `
      e4 | Ele ocupa o centro.
      e6 | Prepara d5. | d7d5
      d4 | Centro cheio.
      d5 | Bate em e4. | d5e4
      e5 | Fecha. Tira f6 do seu cavalo.
      c5 | Bata na base da cadeia: d4. | c5d4
      c3 | Apoia d4.
      Nc6 | Mais um em d4. | c6d4
      Nf3 | Mais defesa em d4.
      Qb6 | Olha d4 e b2. | b6d4 b6b2
      Be2 | Prepara o roque.
      cxd4 | Troca para fixar o alvo.
      cxd4 | Pega de volta.
      Nh6 | O cavalo vai a f5. | h6f5
      Nc3 | Ataca d5 e quer a4 contra sua dama. | c3a4
      Nf5 | Três peças olham d4: dama e dois cavalos. | f5d4 c6d4` },
    { id: 'milner', nome: 'Isca em d4', resumo: 'Ele deixa d4 com truque. Você prepara antes.', lances: `
      = avanco 10
      Bd3 | Deixa d4 parecer solto. Quer bispo em b5 com xeque. | d3b5
      cxd4 | Troca primeiro.
      cxd4 | Pega de volta.
      Bd7 | Tira o xeque de b5. Agora d4 está mesmo atacado. | b6d4
      O-O | Dá o peão por ataque.
      Nxd4 | Agora pode pegar.
      Nxd4 | Troca.
      Qxd4 | Um peão a mais.
      Nc3 | Quer b5 atacando a dama. | c3b5
      a6 | Tira b5 do cavalo. Fique firme e guarde o peão.` },
    { id: 'troca', nome: 'Troca', resumo: 'Calmo. Seu bispo ruim ficou bom.', lances: `
      = avanco 4
      exd5 | Troca.
      exd5 | O bispo de c8 agora respira. | c8g4
      Nf3 | Peça para fora.
      Nf6 | Você também.
      Bd3 | Mira h7. | d3h7
      Bd6 | Mira h2. | d6h2
      O-O | Guarda o rei.
      O-O | Você também.
      Bg5 | Crava seu cavalo. | g5d8
      Bg4 | Crava o dele. Igual por igual. | g4d1` },
    { id: 'nc3', nome: 'Cavalo em c3 e bispo em g5', resumo: 'Ele crava. Você desfaz e bate com c5.', lances: `
      = avanco 4
      Nc3 | Defende e4. | c3e4
      Nf6 | Ataca e4 de novo. | f6e4
      Bg5 | Crava o cavalo. | g5d8
      Be7 | Desfaz a cravada.
      e5 | Ataca o cavalo. | e5f6
      Nfd7 | Recua e olha e5 e c5. | d7e5
      Bxe7 | Troca seu bispo bom.
      Qxe7 | Pega. Dama pronta.
      f4 | Segura e5.
      O-O | Guarda o rei.
      Nf3 | Peça para fora.
      c5 | O golpe de sempre: bata em d4. | c5d4` },
    { id: 'nd2', nome: 'Cavalo em d2', resumo: 'Ele evita a cravada. Você abre o jogo.', lances: `
      = avanco 4
      Nd2 | Defende e4 sem ser cravado.
      c5 | Bate em d4 já. | c5d4
      exd5 | Troca.
      Qxd5 | Pega com a dama. O cavalo de d2 não a ataca.
      Ngf3 | Defende d4.
      cxd4 | Pega.
      Bc4 | Ataca a dama. | c4d5
      Qd6 | Casa boa. Segura d4.
      O-O | Guarda o rei. Vai recuperar d4.
      Nf6 | Peça para fora.
      Nb3 | Ataca d4. | b3d4
      Nc6 | Defende d4.
      Nbxd4 | Pega.
      Nxd4 | Troca uma peça.
      Nxd4 | Pega.
      a6 | Tira b5 do cavalo e do bispo. Posição firme. | b7b5` },
    { id: 'castigo', nome: 'f2 esquecido', tag: 'erro', resumo: 'Ele ataca o bispo e perde o rei de vista.', lances: `
      = avanco 10
      dxc5 | Pega. Larga o centro.
      Bxc5 | Bispo e dama miram f2. | c5f2 b6f2
      b4? | Ataca o bispo, mas não olha f2. | b4c5
      Bxf2+ | Peão de graça com xeque. | f2e1
      Ke2 | Foge. O roque acabou.
      f6 | Abra linhas contra o rei no centro. | f6e5` },
  ],
});
