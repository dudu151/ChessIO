// Vídeos do YouTube por tema. Título e canal vêm do oembed. Confira com: node scripts/videos.mjs
// level: facil | medio | dificil. min: duração. quiz: chave de QUIZ. why: o que olhar.

export const TOPICS = {
  pensar: 'Pensar antes', pecas: 'Não dar peça', mates: 'Mates', abertura: 'Abertura', tatica: 'Tática', gambito: 'Gambitos', plano: 'Plano',
  ataque: 'Ataque', finais: 'Finais', calculo: 'Cálculo', peoes: 'Peões', profilaxia: 'Profilaxia', estudo: 'Estudo',
};
export const LEVELS = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' };
export const LANGS = { pt: 'Português', en: 'Inglês' };

export const VIDEOS = [
  { id: '264JnaF8m0s', title: 'Estas 3 Regras Simples Vão Evitar 90% dos Seus Erros no Xadrez', channel: 'GMEvandroBarbosa', lang: 'pt', topic: 'pensar', unit: 'pense', level: 'facil', min: 18, quiz: 'seguranca', why: 'Três regras para checar antes do lance. Veja qual delas você esquece mais.' },
  { id: 'FfG2zt87Wcc', title: 'A Regra de Ouro que Previne 50% dos Erros no Xadrez', channel: 'GMEvandroBarbosa', lang: 'pt', topic: 'pensar', unit: 'pense', level: 'facil', min: 16, quiz: 'ameaca', why: 'Tipos de ameaça, um por um. Pause e ache a ameaça antes da resposta.' },
  { id: 'jsFcB_Qpy6c', title: '2 princípios VITAIS do xadrez para achar facilmente os MELHORES lances (em QUALQUER posição)', channel: 'GMEvandroBarbosa', lang: 'pt', topic: 'pensar', unit: 'pense', level: 'medio', min: 18, quiz: 'seguranca', why: 'Lances que ameaçam e a pior peça. Tente o teste do meio do vídeo.' },
  { id: 'R9sFoydO8Ho', title: 'Entenda ISSO e saia dos 600 de rating! - SleepRerun S07E015', channel: 'GM Krikor', lang: 'pt', topic: 'pensar', unit: 'pense', level: 'facil', min: 34, quiz: 'ameaca', why: 'Partidas na faixa dos 600. Pause em cada lance do rival e diga o que ele quer.' },
  { id: 'GH6Be_4Typc', title: 'What Does Your Opponent Want? How to Spot Threats in Chess | Chess from Zero to Master 1.06', channel: 'ZS Chess', lang: 'en', topic: 'pensar', unit: 'pense', level: 'facil', min: 8, quiz: 'ameaca', why: 'A pergunta deste site em 8 minutos: o que o rival quer? Em inglês porque é o mais direto no tema.' },
  { id: 'WPmbUXQloHs', title: 'BUILDING HABITS to improve your chess | 500-700 ELO', channel: 'chessbrah', lang: 'en', topic: 'pensar', unit: 'pense', level: 'facil', min: 35, quiz: 'seguranca', why: 'Um mestre joga só com hábitos simples, de 500 a 700 de Elo. Copie os hábitos.' },
  { id: 'C08LB8tob-8', title: 'Como não pendurar peças no xadrez- U1200', channel: 'Ensinando xadrez!', lang: 'pt', topic: 'pecas', unit: 'graca', level: 'facil', min: 14, quiz: 'solta', why: 'Como parar de dar peça. Veja o que ele olha antes de soltar a mão.' },
  { id: '-E0wUADi9Aw', title: 'Quem está pendurando peças no Xadrez é porque ainda não aprendeu isso', channel: 'Tr. André Basso', lang: 'pt', topic: 'pecas', unit: 'graca', level: 'facil', min: 11, quiz: 'solta', why: 'Por que a gente pendura peça. Compare com a sua última derrota.' },
  { id: '6fqOhC5TwLE', title: 'Is Your Piece Safe? Count Attackers and Defenders | Chess from Zero to Master 1.02', channel: 'ZS Chess', lang: 'en', topic: 'pecas', unit: 'graca', level: 'facil', min: 8, quiz: 'contar', why: 'Conte quem ataca e quem defende. Curto e bem no ponto da lição.' },
  { id: 'dwmauJBQR1c', title: 'VOCÊ PRECISA SABER AVALIAR UMA TROCA PARA EVOLUIR NO XADREZ! - GUIA DOS 0 AOS 2000', channel: 'Miya Chess', lang: 'pt', topic: 'pecas', unit: 'graca', level: 'medio', min: 11, quiz: 'troca', why: 'Como julgar uma troca. Diga se é boa antes dele falar.' },
  { id: 'JoWG9csFTPA', title: 'Xeque Mate da ESCADINHA | Xadrez para iniciantes', channel: 'GM Krikor', lang: 'pt', topic: 'mates', unit: 'mates1', level: 'facil', min: 5, quiz: 'escada', why: 'Mate da escadinha. Veja como uma torre corta e a outra dá xeque.' },
  { id: 'mBfKCEB5ZdE', title: 'Melhor MATE DE DAMA - Xadrez para iniciantes', channel: 'GM Krikor', lang: 'pt', topic: 'mates', unit: 'mates1', level: 'facil', min: 8, quiz: 'dama', why: 'Mate de dama e rei. Repare em como evitar o afogado.' },
  { id: 'ZOgxaCo8lzs', title: 'O MELHOR mate de TORRE! | Xadrez para Iniciantes', channel: 'GM Krikor', lang: 'pt', topic: 'mates', unit: 'mates1', level: 'medio', min: 5, quiz: 'torre', why: 'Mate com uma torre só. Veja quando o rei precisa ajudar.' },
  { id: '7bZnLGHM91M', title: 'Mate do corredor', channel: 'Sistema-X Xadrez Escolar', lang: 'pt', topic: 'mates', unit: 'mates1', level: 'facil', min: 3, quiz: 'corredor', why: 'Mate do corredor em 3 minutos. Olhe os peões na frente do rei.' },
  { id: '04dNqEcKvV0', title: 'Os principais Xeques Mates do Xadrez!', channel: 'Raffael Chess', lang: 'pt', topic: 'mates', unit: 'mates1', level: 'facil', min: 12, quiz: 'corredor', why: 'Os mates que mais aparecem. Tente ver o desenho de cada um.' },
  { id: '4aca7xKaswY', title: 'Dois conceitos fundamentais pra aprender as aberturas no Xadrez', channel: 'Raffael Chess', lang: 'pt', topic: 'abertura', unit: 'abrir', level: 'facil', min: 17, quiz: 'abertura', why: 'Duas ideias que valem em toda abertura. Menos decorar, mais entender.' },
  { id: 'KXA9nwDiY0A', title: 'TODOS OS PRINCÍPIOS DA ABERTURA NO XADREZ EM 8 MINUTOS', channel: 'Xeque!', lang: 'pt', topic: 'abertura', unit: 'abrir', level: 'facil', min: 8, quiz: 'abertura', why: 'As regras da abertura em 8 minutos. Conte quantas você já usa.' },
  { id: '1bvIXsYNe5M', title: 'Xadrez - Os 5 requisitos para fazer o Roque # 15', channel: 'Xadrez Prof. Ailton', lang: 'pt', topic: 'abertura', unit: 'abrir', level: 'facil', min: 6, quiz: 'roque', why: 'Quando o roque pode e quando não pode.' },
  { id: 'vt_jQgt5V4o', title: 'Aprenda a PUNIR quem tenta o MATE DO PASTOR!!', channel: 'Gato Mexicano', lang: 'pt', topic: 'abertura', unit: 'abrir', level: 'facil', min: 10, quiz: 'pastor', why: 'Como punir o mate pastor. Ganhe tempo atacando a dama.' },
  { id: 'UXWtNrm6a0w', title: 'Ataque duplo e Garfo no xadrez - Tema Tático', channel: 'Xadrez Nobre', lang: 'pt', topic: 'tatica', unit: 'tatica1', level: 'facil', min: 6, quiz: 'garfo', why: 'Ataque duplo e garfo. Procure as duas peças antes da seta.' },
  { id: 'lgVYvHN0p6Y', title: 'Xadrez - Cravada # 32', channel: 'Xadrez Prof. Ailton', lang: 'pt', topic: 'tatica', unit: 'tatica1', level: 'facil', min: 11, quiz: 'cravada', why: 'Cravada absoluta e relativa, com exercícios. Pause e resolva.' },
  { id: '67aLX1JshEA', title: 'TODAS AS TÁTICAS DE XADREZ EXPLICADAS EM 9 MINUTOS - GOLPES TÁTICOS', channel: 'Xeque!', lang: 'pt', topic: 'tatica', unit: 'tatica1', level: 'facil', min: 10, quiz: 'taticas', why: 'Todos os golpes em 9 minutos. Bom para saber o nome de cada um.' },
  { id: 'a8iIhzII4GI', title: 'O que é um Gambito no jogo de Xadrez?', channel: 'Xadrez Nobre', lang: 'pt', topic: 'gambito', unit: 'gambito1', level: 'facil', min: 10, quiz: 'gambito', why: 'O que é gambito, sem decorar lance. Comece por aqui.' },
  { id: '4XqFOq3j99U', title: 'Aprenda o Gambito da Dama - Aberturas de Xadrez', channel: 'GMEvandroBarbosa', lang: 'pt', topic: 'gambito', unit: 'gambito1', level: 'medio', min: 29, quiz: 'gdama', why: 'Aula completa do Gambito da Dama. Foque nos planos depois da abertura.' },
  { id: 'd8COyZHUv_w', title: '4 ARMADILHAS PRA VENCER RÁPIDO NO GAMBITO DA DAMA', channel: 'Gato Mexicano', lang: 'pt', topic: 'gambito', unit: 'gambito1', level: 'facil', min: 12, quiz: 'armadilha', why: 'Quatro armadilhas no Gambito da Dama. Antes de cada uma, diga o que as brancas querem.' },
  { id: 'X1eR1r59DFY', title: 'O Gambito da Rainha (Dama) aceito. Abertura do xadrez', channel: 'Xadrez Nobre', lang: 'pt', topic: 'gambito', unit: 'gambito1', level: 'facil', min: 12, quiz: 'gaceito', why: 'O rival tomou o peão. Veja como as brancas pegam de volta.' },
  { id: 'Oj_4NOrVJKU', title: 'Gambito da Rainha (dama) Recusado. Parte 1', channel: 'Xadrez Nobre', lang: 'pt', topic: 'gambito', unit: 'gambito1', level: 'medio', min: 11, quiz: 'grecusado', why: 'O rival não tomou. Repare no bispo de c8 das pretas.' },
  { id: 'oT8XyzBAjgk', title: 'Aprenda de uma vez a Jogar contra o Gambito da Dama!!', channel: 'Gato Mexicano', lang: 'pt', topic: 'gambito', unit: 'gambito1', level: 'medio', min: 12, quiz: 'grecusado', why: 'O outro lado: como jogar de pretas contra o Gambito da Dama.' },
  { id: 'sUzByPtTjlU', title: 'Aprenda Aberturas de Xadrez - Gambito Escocês', channel: 'GMEvandroBarbosa', lang: 'pt', topic: 'gambito', unit: 'gambito1', level: 'medio', min: 24, quiz: 'escoces', why: 'Aula do Gambito Escocês. Olhe a pressão em f7.' },
  { id: '2M5bNYmGEl4', title: 'CONHEÇA AS ARMADILHAS DO GAMBITO ESCOCÊS!!', channel: 'Gato Mexicano', lang: 'pt', topic: 'gambito', unit: 'gambito1', level: 'facil', min: 10, quiz: 'escoces', why: 'Três armadilhas no Gambito Escocês. Pense no lance do rival antes.' },
  { id: 'oKv4T1EinGA', title: 'A Abertura MAIS FORTE até os 2000 de Rating!! Aprenda o GAMBITO DINAMARQUÊS!!', channel: 'Gato Mexicano', lang: 'pt', topic: 'gambito', unit: 'gambito1', level: 'medio', min: 18, quiz: 'dinamarques', why: 'Dois peões por dois bispos fortes. Veja para onde eles olham.' },
  { id: '3xqw1J_Rc-A', title: 'O Gambito do Rei explicado!! Temas e armadilhas!', channel: 'Gato Mexicano', lang: 'pt', topic: 'gambito', unit: 'gambito1', level: 'medio', min: 17, quiz: 'grei', why: 'Gambito do Rei com uma partida de Morphy. Olhe a coluna f.' },
  { id: '6oTNaPQ65-M', title: 'APRENDA A JOGAR CONTRA O GAMBITO DO REI!!', channel: 'Gato Mexicano', lang: 'pt', topic: 'gambito', unit: 'gambito1', level: 'medio', min: 7, quiz: 'grei', why: 'Como se defender do Gambito do Rei. Curto.' },
  { id: 'C2yisvJyaCU', title: 'APRENDA O GAMBITO VIENNA EM 10 MINUTOS!!', channel: 'Gato Mexicano', lang: 'pt', topic: 'gambito', unit: 'gambito1', level: 'medio', min: 10, quiz: 'viena', why: 'Gambito Viena em 10 minutos. Veja o que o peão em e5 faz com o cavalo.' },
  { id: 'SJZ7NMZBuhQ', title: 'Aprenda a jogar a ABERTURA GAMBITO MORRA e nunca mais perca para a siciliana!!', channel: 'Gato Mexicano', lang: 'pt', topic: 'gambito', unit: 'gambito1', level: 'medio', min: 10, quiz: 'morra', why: 'Gambito contra a Siciliana. Veja as colunas que abrem.' },
  { id: 'Ek5tl4CjJBE', title: '3 Regras de Ouro Para o Meio Jogo no Xadrez!!!', channel: 'Gato Mexicano', lang: 'pt', topic: 'plano', unit: 'plano', level: 'medio', min: 17, quiz: 'plano', why: 'Três regras para o meio jogo. Use uma na próxima partida.' },
  { id: 'J_TLd81LV08', title: 'Como encontrar o plano certo no meio-jogo? 3 passos simples!', channel: 'GMEvandroBarbosa', lang: 'pt', topic: 'plano', unit: 'plano', level: 'medio', min: 16, quiz: 'plano', why: 'Três passos para achar o plano. Pause e escolha o seu primeiro.' },
  { id: '2bzSWsjYgnw', title: 'Aprenda a Jogar Corretamente com as Torres!! (Com Exercícios!!)', channel: 'Gato Mexicano', lang: 'pt', topic: 'plano', unit: 'plano', level: 'medio', min: 24, quiz: 'coluna', why: 'Onde a torre trabalha bem, com exercícios.' },
  { id: 'OUYxqsZ5uPQ', title: 'Xadrez - Raio X # 33', channel: 'Xadrez Prof. Ailton', lang: 'pt', topic: 'tatica', unit: 'tatica2', level: 'facil', min: 6, quiz: 'espeto', why: 'Raio X, que aqui chamamos de espeto. Veja quem fica na frente.' },
  { id: 'Q_LRrwM5z2s', title: 'APRENDA O GOLPE TÁTICO ATAQUE DESCOBERTO NO XADREZ', channel: 'Xeque!', lang: 'pt', topic: 'tatica', unit: 'tatica2', level: 'facil', min: 5, quiz: 'descoberto', why: 'Ataque descoberto. Olhe a peça de trás, não só a que mexe.' },
  { id: 'tQh9SVaSPVg', title: 'Xadrez - Desvio # 34', channel: 'Xadrez Prof. Ailton', lang: 'pt', topic: 'tatica', unit: 'tatica2', level: 'medio', min: 11, quiz: 'desvio', why: 'Desvio. Ache o defensor que tem trabalho demais.' },
  { id: 'VlU4VS-NIS4', title: 'Você conhece o tema do Presente Grego? - SleepRun S03E91', channel: 'GM Krikor', lang: 'pt', topic: 'ataque', unit: 'ataque', level: 'medio', min: 12, quiz: 'h7', why: 'O presente grego em partida real. Conte as peças que atacam.' },
  { id: 'z0tXWMQ40d4', title: 'Aprenda o Gambito Evans!! Temas e Armadilhas Explicados', channel: 'Gato Mexicano', lang: 'pt', topic: 'gambito', unit: 'ataque', level: 'medio', min: 15, quiz: 'evans', why: 'Gambito Evans: temas e armadilhas. Veja o tempo ganho com c3.' },
  { id: 'vIOWvrqu14k', title: 'Essa Partida Te Ensina a Atacar Corretamente no Xadrez!! (Emanuel Lasker vs Johan Bauer)', channel: 'Gato Mexicano', lang: 'pt', topic: 'ataque', unit: 'ataque', level: 'medio', min: 20, quiz: 'ataque', why: 'Lasker contra Bauer, 1889. Conte atacantes e defensores a cada pausa.' },
  { id: 'ymXxyQfKsIk', title: 'Xadrez Total | Finais #1 | Finais de peões : Oposição Simples', channel: 'Xadrez Total', lang: 'pt', topic: 'finais', unit: 'finais1', level: 'facil', min: 4, quiz: 'oposicao', why: 'Oposição simples em 4 minutos. Veja de quem é a vez.' },
  { id: 'vEXhfqPSbDM', title: 'Todo Enxadrista PRECISA Saber Jogar esse Final Corretamente!! Aprenda o Final de Rei e Peão!', channel: 'Gato Mexicano', lang: 'pt', topic: 'finais', unit: 'finais1', level: 'medio', min: 37, quiz: 'oposicao', why: 'Oposição direta e distante, com exercícios. Veja em duas partes.' },
  { id: 'CTXWUiuEKD8', title: 'Finais BÁSICOS - Episódio#1 | REGRA DO QUADRADO', channel: 'MF Julia Alboredo', lang: 'pt', topic: 'finais', unit: 'finais1', level: 'facil', min: 7, quiz: 'quadrado', why: 'Regra do quadrado. Faça a conta antes dela.' },
  { id: '_Es1UC4Vyak', title: 'Como Calcular no Xadrez? (Segredos para encontrar táticas)', channel: 'GMEvandroBarbosa', lang: 'pt', topic: 'calculo', unit: 'calculo', level: 'medio', min: 16, quiz: 'calculo', why: 'Lances candidatos e lances forçados. Veja a ordem em que ele olha.' },
  { id: 'sv_Cp08uX40', title: 'Como organizar o cálculo de variantes no Xadrez | Descomplicando | Ep#3', channel: 'MF Julia Alboredo', lang: 'pt', topic: 'calculo', unit: 'calculo', level: 'dificil', min: 16, quiz: 'calculo', why: 'Como arrumar a conta na cabeça. Uma linha de cada vez.' },
  { id: 'WXj1KFwgINU', title: 'Xadrez - Lance Intermediário # 68', channel: 'Xadrez Prof. Ailton', lang: 'pt', topic: 'calculo', unit: 'calculo', level: 'medio', min: 9, quiz: 'intermediario', why: 'O lance do meio. Antes de retomar, procure algo mais forte.' },
  { id: '2ioYT_XpRP4', title: 'ESTRUTURA DE PEÕES | EP#1 | PEÃO DAMA ISOLADO - Planos & Ideias', channel: 'MF Julia Alboredo', lang: 'pt', topic: 'peoes', unit: 'peoes', level: 'dificil', min: 13, quiz: 'isolado', why: 'Planos com o peão isolado. Veja onde os cavalos ficam bem.' },
  { id: 'R6rNDPSnHq0', title: 'ESTRUTURA DE PEÕES, ENTENDA TUDO DE UMA VEZ POR TODAS!', channel: 'Miya Chess', lang: 'pt', topic: 'peoes', unit: 'peoes', level: 'medio', min: 16, quiz: 'estrutura', why: 'Visão geral das estruturas. Ache a sua mais comum.' },
  { id: 'Nv-opwOUmT4', title: 'QUANDO ROMPER UMA CADEIA DE PEÕES NO XADREZ!? DOS 0 AOS 2000 PASSO A PASSO', channel: 'Miya Chess', lang: 'pt', topic: 'peoes', unit: 'peoes', level: 'dificil', min: 16, quiz: 'ruptura', why: 'Quando romper uma cadeia de peões. Olhe a base dela.' },
  { id: 'T9lXt9VmpIY', title: 'Como usar casas fracas para ganhar partidas no xadrez', channel: 'Tr. André Basso', lang: 'pt', topic: 'peoes', unit: 'peoes', level: 'dificil', min: 7, quiz: 'casafraca', why: 'Casa fraca vira casa sua. Veja qual peça entra nela.' },
  { id: 'V7ZM1X8_mYs', title: '4 Conceitos da ESTRATÉGIA | Ep#4 | PROFILAXIA', channel: 'MF Julia Alboredo', lang: 'pt', topic: 'profilaxia', unit: 'profilaxia', level: 'dificil', min: 15, quiz: 'profilaxia', why: 'Pare a ideia do rival antes dela nascer. A pergunta do site, em nível alto.' },
  { id: 'rdsX7rInKvI', title: 'O Que É Profilaxia No Xadrez?', channel: 'Rafael Leitão', lang: 'pt', topic: 'profilaxia', unit: 'profilaxia', level: 'dificil', min: 25, quiz: 'profilaxia', why: 'Um Grande Mestre explica profilaxia. Diga o plano do rival antes dele.' },
  { id: 'sKGbEp1cuQc', title: 'Xadrez - Fundamentos no Final - Princípio das Duas Fraquezas', channel: 'Underkkover Chess', lang: 'pt', topic: 'profilaxia', unit: 'profilaxia', level: 'dificil', min: 13, quiz: 'duas', why: 'Duas fraquezas no final. Veja como a defesa não chega nas duas.' },
  { id: '69E6VuDQ3n8', title: 'Finais BÁSICOS - Episódio#4 | FINAIS DE TORRES - PHILIDOR & LUCENA', channel: 'MF Julia Alboredo', lang: 'pt', topic: 'finais', unit: 'mestre', level: 'dificil', min: 8, quiz: 'torrefinal', why: 'Lucena e Philidor. Um ganha, o outro empata.' },
  { id: '_555sjLuChw', title: 'Como criar um repertório de aberturas para jogar xadrez de brancas', channel: 'Tr. André Basso', lang: 'pt', topic: 'estudo', unit: 'mestre', level: 'medio', min: 13, quiz: 'repertorio', why: 'Como escolher suas aberturas de brancas. Poucas e bem jogadas.' },
  { id: 'KWz5T3cq6X8', title: 'Como Estudar Uma Partida de Xadrez?', channel: 'Rafael Leitão', lang: 'pt', topic: 'estudo', unit: 'mestre', level: 'medio', min: 29, quiz: 'estudo', why: 'Como estudar uma partida. Pense primeiro, motor depois.' },
];

// ask(pergunta, certa, erradas, por quê)
const ask = (q, right, wrong, why) => ({ q, right, wrong, why });

// Perguntas por tema. lesson: lição que treina o tema. moves: linha citada, em português.
export const QUIZ = {
  seguranca: { lesson: 'pense-3', ask: [
    ask('Você achou um lance bonito. O que faz antes de jogar?', 'Vejo o que o rival responde com xeque, captura ou ameaça', ['Jogo rápido para ganhar tempo', 'Conto quantos peões eu tenho'], 'O lance só é bom se aguenta a melhor resposta do rival.'),
    ask('O rival acabou de jogar. Qual é a primeira pergunta?', 'O que ele quer com esse lance?', ['Onde eu dou xeque?', 'Qual peão eu empurro?'], 'Primeiro a ideia dele. Depois a sua.'),
  ] },
  ameaca: { lesson: 'pense-1', ask: [
    ask('Como achar a ameaça do rival?', 'Finjo que é a vez dele de novo e procuro o melhor lance', ['Espero ele jogar e vejo', 'Olho só as minhas peças'], 'Se ele jogasse duas vezes, o que faria? Essa é a ameaça.'),
    ask('Em que ordem você olha os lances dele?', 'Xeque, captura, ameaça', ['Peão, cavalo, bispo', 'Da esquerda para a direita'], 'Lance que força vem primeiro. É o que mais machuca.'),
  ] },
  solta: { lesson: 'graca-1', ask: [
    ask('O que é uma peça solta?', 'Uma peça que ninguém defende', ['Uma peça no meio do tabuleiro', 'Uma peça que pode andar'], 'Peça sem defesa é alvo fácil de garfo e ataque duplo.'),
    ask('Você mexeu uma peça. O que pode ter ficado solto?', 'A peça que ela defendia antes', ['Só a peça que mexeu', 'Nada, se não foi captura'], 'Todo lance larga alguma coisa. Olhe o que ficou para trás.'),
  ] },
  contar: { lesson: 'graca-1', ask: [
    ask('Seu cavalo tem 2 atacantes e 1 defensor. Todos valem igual ao cavalo. O que acontece?', 'O rival ganha material se tomar', ['Está seguro, tem defensor', 'O rival perde material se tomar'], 'Ele toma, você retoma, ele toma de novo. Sobra um para ele.'),
    ask('Um peão ataca seu cavalo defendido. Está seguro?', 'Não. Peão por cavalo é bom para ele', ['Sim, tem defensor', 'Sim, peão não toma cavalo'], 'Contar não basta. Veja também o valor de quem ataca.'),
  ] },
  troca: { lesson: 'graca-3', ask: [
    ask('Você tem uma peça a mais. Trocar peças costuma ser bom?', 'Sim. A vantagem pesa mais com menos peças', ['Não. Troca sempre ajuda quem perde', 'Só se for a dama'], 'Com menos peças, o rival tem menos ataque e menos defesa.'),
    ask('Antes de trocar, o que comparar?', 'O valor e o trabalho de cada peça', ['Só o tamanho delas', 'Quem mexeu por último'], 'Um cavalo forte no centro vale mais que um bispo preso.'),
  ] },
  escada: { lesson: 'mates1-1', ask: [
    ask('Na escadinha, o que faz a torre que não dá xeque?', 'Corta a fila ao lado e prende o rei', ['Protege o seu rei', 'Fica parada até o fim'], 'Uma corta, a outra dá xeque. Depois trocam de papel.'),
    ask('O rei chegou perto da sua torre. E agora?', 'Levo a torre para longe, na mesma fila', ['Dou a torre', 'Trago o meu peão'], 'Longe do rei, ela continua cortando e ninguém toma.'),
  ] },
  dama: { lesson: 'mates1-2', ask: [
    ask('Dama e rei contra rei. Qual é o maior perigo?', 'Afogar o rei e empatar', ['Perder no tempo de abertura', 'O rei rival dar mate'], 'Sem xeque e sem lance legal é empate. Deixe uma casa para ele.'),
    ask('A dama prendeu o rei na borda. O que falta?', 'Trazer o meu rei', ['Trocar a dama', 'Dar xeques sem parar'], 'O seu rei protege a dama no mate.'),
  ] },
  torre: { lesson: 'mates1-2', ask: [
    ask('Torre e rei contra rei. A torre dá mate sozinha?', 'Não. O meu rei precisa ajudar', ['Sim, com paciência', 'Só no centro'], 'O seu rei tira as casas de fuga. A torre dá o golpe.'),
  ] },
  corredor: { lesson: 'mates1-3', ask: [
    ask('O que deixa o mate do corredor possível?', 'O rei preso atrás dos próprios peões', ['O rei no centro', 'A falta de damas'], 'Os peões que protegem também tapam a saída.'),
    ask('Como evitar esse mate no seu rei?', 'Abro uma casa de fuga ou guardo a última fila', ['Avanço todos os peões', 'Deixo as torres longe'], 'Um lance como h3 dá ar ao rei. Veja antes se é hora.'),
  ] },
  abertura: { lesson: 'abrir-1', ask: [
    ask('Qual é a meta dos primeiros lances?', 'Centro, peças para fora, rei seguro', ['Atacar com a dama logo', 'Avançar os peões da borda'], 'Quem tem mais peças em jogo ganha a primeira briga.'),
    ask('Por que não sair cedo com a dama?', 'O rival ataca ela e ganha tempo', ['É contra a regra', 'A dama anda pouco'], 'Cada fuga da dama é um lance de graça para ele.'),
  ] },
  roque: { lesson: 'abrir-2', ask: [
    ask('Seu rei está em xeque. Pode fazer roque?', 'Não. Primeiro saio do xeque', ['Sempre pode', 'Só o roque grande'], 'Também não pode passar por casa atacada.'),
    ask('A torre está atacada, o rei não. Pode fazer roque?', 'Pode', ['Não pode', 'Só se a torre já mexeu'], 'A regra cuida do rei. Torre atacada não impede.'),
  ] },
  pastor: { lesson: 'abrir-3', moves: '1. e4 e5 2. Dh5 Cc6 3. Bc4 g6 4. Df3 Cf6', ask: [
    ask('Dama em h5 e bispo em c4. Qual casa eles querem?', 'f7', ['e5', 'h7'], 'Só o rei defende f7 no começo. É ali que vem o mate.'),
    ask('Depois de 3. Bc4, qual lance das pretas segura?', 'g6, que ataca a dama e tapa o caminho', ['Cf6, que ataca a dama', 'd6, que defende e5'], 'Com Cf6 ou d6, a dama toma em f7 e é mate.'),
  ] },
  garfo: { lesson: 'tatica1-1', ask: [
    ask('Qual é a força do garfo?', 'Uma peça ataca duas ao mesmo tempo', ['Duas peças atacam uma', 'Um peão vira dama'], 'O rival só salva uma.'),
    ask('Seu rei e sua torre estão na mira do mesmo salto de cavalo. O que faz?', 'Tiro um deles ou guardo a casa do salto', ['Ignoro até o xeque', 'Avanço um peão longe'], 'Ache o garfo do rival antes dele jogar.'),
  ] },
  cravada: { lesson: 'tatica1-2', ask: [
    ask('Peça cravada no rei pode sair da linha?', 'Não. O rei ficaria em xeque', ['Sim, se for cavalo', 'Sim, se tomar algo'], 'É a cravada absoluta. Sair é lance ilegal.'),
    ask('Você cravou uma peça. Qual é a próxima ideia?', 'Atacar ela de novo, com um peão se der', ['Tomar logo sempre', 'Tirar o bispo'], 'Ela não foge. Some atacantes.'),
  ] },
  taticas: { lesson: 'tatica1-4', ask: [
    ask('Onde a tática costuma nascer?', 'Rei exposto e peça solta', ['Peões iguais', 'Casas da mesma cor'], 'Procure esses dois sinais nos dois lados.'),
    ask('Achou um golpe. O que falta?', 'Ver a melhor resposta do rival', ['Nada, jogo já', 'Contar os peões'], 'Muito golpe falha por um lance que a gente não viu.'),
  ] },
  gambito: { lesson: 'gambito1-1', ask: [
    ask('O que você ganha quando dá um peão no gambito?', 'Tempo, centro e linhas abertas', ['Um peão melhor', 'O roque de graça'], 'Se não usar esse tempo, sobra só um peão a menos.'),
    ask('O rival oferece um peão. O que perguntar?', 'O que ele ganha se eu tomar?', ['Posso tomar rápido?', 'Ele errou?'], 'Às vezes dá para tomar. Mas saiba o preço.'),
  ] },
  gdama: { lesson: 'gambito1-2', moves: '1. d4 d5 2. c4', ask: [
    ask('Por que as brancas jogam c4?', 'Para puxar o peão de d5 e mandar no centro', ['Para dar mate cedo', 'Para trocar as damas'], 'Se d5 sai, e4 fica mais fácil.'),
    ask('As brancas perdem mesmo o peão de c4?', 'Quase nunca. Dá para recuperar', ['Sim, para sempre', 'Só se for blitz'], 'O bispo de f1 olha c4. Segurar o peão custa caro às pretas.'),
  ] },
  armadilha: { lesson: 'gambito1-4', moves: '1. d4 d5 2. c4 e6 3. Cc3 Cf6 4. Bg5 Cbd7 5. cxd5 exd5 6. Cxd5 Cxd5 7. Bxd8 Bb4+', ask: [
    ask('Um peão parece de graça. O que você faz?', 'Procuro o que acontece depois de tomar', ['Tomo sempre', 'Nunca tomo'], 'Na linha acima, as brancas tomam em d5 e perdem uma peça.'),
    ask('E se o rival não cair na armadilha?', 'Meu lance ainda tem que ser bom', ['Desisto do plano', 'Repito a armadilha'], 'Só monte armadilha que não piora a sua posição.'),
  ] },
  gaceito: { lesson: 'gambito1-4', moves: '1. d4 d5 2. c4 dxc4 3. e3 b5 4. a4 c6 5. axb5 cxb5 6. Df3', ask: [
    ask('As pretas seguram o peão com b5. Qual é a ideia das brancas?', 'a4, para quebrar a corrente', ['h4, para atacar o rei', 'Trocar as damas'], 'A corrente cai. Na linha acima, Df3 ainda ataca a torre de a8.'),
    ask('Quem costuma tomar em c4 pelas brancas?', 'O bispo de f1', ['A torre de a1', 'O rei'], 'Ele toma o peão e já sai para o jogo.'),
  ] },
  grecusado: { lesson: 'gambito1-4', moves: '1. d4 d5 2. c4 e6', ask: [
    ask('Com e6, qual peça preta fica mais presa?', 'O bispo de c8', ['O cavalo de g8', 'O bispo de f8'], 'O peão de e6 tapa a diagonal dele.'),
    ask('O que as pretas ganham com e6?', 'Um centro firme em d5', ['Um peão a mais', 'A coluna h'], 'Se tomarem em d5, um peão retoma.'),
  ] },
  escoces: { lesson: 'gambito1-3', moves: '1. e4 e5 2. Cf3 Cc6 3. d4 exd4 4. Bc4', ask: [
    ask('As brancas não retomam em d4. O que fazem?', 'Põem o bispo em c4, de olho em f7', ['Trocam as damas', 'Defendem o peão de h2'], 'Trocam um peão por peças rápidas.'),
    ask('Você está de pretas. Com o que se preocupa primeiro?', 'Com f7 e com o meu rei', ['Com o peão de a7', 'Em ganhar mais peões'], 'Bispo em c4 pede cuidado com f7.'),
  ] },
  dinamarques: { lesson: 'gambito1-1', moves: '1. e4 e5 2. d4 exd4 3. c3 dxc3 4. Bc4 cxb2 5. Bxb2', ask: [
    ask('As brancas deram dois peões. O que têm em troca?', 'Dois bispos abertos para o lado do rei', ['Duas torres na sétima', 'Um final ganho'], 'Os bispos em b2 e c4 olham g7 e f7.'),
    ask('Como as pretas podem jogar com mais calma?', 'Não tomar tudo e tirar as peças', ['Tomar todos os peões sempre', 'Sair com o rei'], 'Devolver um peão para acabar de desenvolver é boa defesa.'),
  ] },
  grei: { lesson: 'gambito1-1', moves: '1. e4 e5 2. f4 exf4', ask: [
    ask('Qual coluna as brancas querem abrir?', 'A coluna f', ['A coluna a', 'A coluna c'], 'Com o roque, a torre olha f7.'),
    ask('Qual é o risco para as brancas?', 'O próprio rei fica mais aberto', ['Perder a torre de a1', 'Ficar sem bispos'], 'Sem o peão em f2, a dama preta pode dar xeque em h4.'),
  ] },
  viena: { lesson: 'gambito1-1', moves: '1. e4 e5 2. Cc3 Cf6 3. f4 exf4 4. e5', ask: [
    ask('As pretas tomam em f4 e vem e5. Quem sofre?', 'O cavalo de f6', ['O bispo de c8', 'A torre de h8'], 'Ele está atacado e quase não tem casa boa. Muitas vezes volta para g8.'),
    ask('Qual resposta das pretas briga pelo centro?', '3... d5', ['3... a6', '3... h5'], 'Lance no centro responde ataque na ala.'),
  ] },
  morra: { lesson: 'gambito1-1', moves: '1. e4 c5 2. d4 cxd4 3. c3 dxc3 4. Cxc3', ask: [
    ask('Quais colunas ajudam as torres brancas aqui?', 'c e d', ['a e h', 'g e h'], 'As duas ficaram sem peão branco.'),
    ask('O que as brancas não podem fazer depois?', 'Jogar devagar', ['Tirar as peças', 'Fazer roque'], 'O peão a menos só vale com jogo rápido.'),
  ] },
  plano: { lesson: 'plano-1', ask: [
    ask('Não há golpe nem ameaça. O que fazer?', 'Achar a minha pior peça e melhorar ela', ['Dar um xeque qualquer', 'Trocar tudo'], 'Lance calmo com ideia vale mais que xeque vazio.'),
    ask('Seu plano está pronto. O que ainda conferir?', 'O que o rival quer agora', ['A cor das casas', 'O relógio dele só'], 'Plano bom também olha o plano dele.'),
  ] },
  coluna: { lesson: 'plano-2', ask: [
    ask('Onde a torre trabalha melhor?', 'Em coluna aberta', ['Atrás dos próprios peões parados', 'No canto'], 'Sem peão na frente, ela chega ao campo do rival.'),
    ask('Coluna aberta e as duas torres olham para ela. Qual é uma boa ideia?', 'Dobrar as torres na coluna', ['Fechar com um peão sempre', 'Sair da coluna'], 'Quem manda na coluna entra na sétima fila.'),
  ] },
  espeto: { lesson: 'tatica2-1', ask: [
    ask('Qual é a diferença entre espeto e cravada?', 'No espeto, a peça mais valiosa está na frente', ['No espeto, não há peça atrás', 'São iguais'], 'A da frente sai. A de trás cai.'),
    ask('Rei e dama na mesma linha. O que isso pede?', 'Cuidado com torre, bispo e dama do rival', ['Nada, estão juntos', 'Roque na hora'], 'Peças em fila são convite para o espeto.'),
  ] },
  descoberto: { lesson: 'tatica2-2', ask: [
    ask('No ataque descoberto, quem ataca?', 'A peça de trás, que ficou com a linha aberta', ['Só a peça que mexeu', 'O rei'], 'A da frente ainda pode criar outra ameaça.'),
    ask('Como ver o golpe do rival antes?', 'Olho o que está atrás das peças dele', ['Olho só os peões', 'Espero o xeque'], 'Torre, bispo ou dama escondidos são o sinal.'),
  ] },
  desvio: { lesson: 'tatica2-3', ask: [
    ask('O que o desvio faz?', 'Tira o defensor do trabalho dele', ['Protege a minha dama', 'Troca peões'], 'Sem o defensor, o alvo cai.'),
    ask('Qual defensor é o melhor alvo?', 'O que guarda duas coisas', ['O que não guarda nada', 'O mais longe'], 'Ele não consegue fazer os dois trabalhos.'),
  ] },
  h7: { lesson: 'ataque-1', ask: [
    ask('Depois de Bxh7+, quais peças costumam vir?', 'Cavalo para g5 e dama para h5', ['As duas torres', 'Só o rei'], 'Sem essas duas perto, o sacrifício quase sempre falha.'),
    ask('O que conferir antes de sacrificar?', 'Para onde o rei foge', ['Se tenho mais peões', 'Se a torre de a1 saiu'], 'Olhe g8, g6 e h6. Conte cada fuga.'),
  ] },
  evans: { lesson: 'ataque-2', moves: '1. e4 e5 2. Cf3 Cc6 3. Bc4 Bc5 4. b4 Bxb4 5. c3', ask: [
    ask('Por que dar o peão de b4?', 'Para ganhar tempo com c3 e abrir o centro', ['Para trocar os bispos', 'Para fechar o jogo'], 'c3 ataca o bispo e prepara d4.'),
    ask('De pretas, qual cuidado vem primeiro?', 'Rei seguro, mesmo que devolva o peão', ['Guardar o peão a todo custo', 'Avançar o peão de a7'], 'O peão vale menos que o tempo.'),
  ] },
  ataque: { lesson: 'ataque-3', ask: [
    ask('Quando o ataque ao rei tem chance?', 'Quando trago mais peças do que ele tem para defender', ['Quando dou muitos xeques', 'Quando só a dama ataca'], 'Conte as peças perto do rei. As duas cores.'),
    ask('Seu ataque parou. O que costuma faltar?', 'Uma peça que ainda não entrou', ['Mais um xeque', 'Trocar as damas'], 'Traga a peça parada antes do golpe.'),
  ] },
  oposicao: { lesson: 'finais1-1', ask: [
    ask('Os reis estão frente a frente, com uma casa no meio. Quem tem a oposição?', 'Quem não precisa jogar agora', ['Quem joga agora', 'Quem tem o peão'], 'Quem joga tem que dar passagem.'),
    ask('No final de rei e peão, quem vai na frente?', 'O rei, quando dá', ['O peão, sempre', 'Tanto faz'], 'O rei na frente abre caminho para o peão.'),
  ] },
  quadrado: { lesson: 'finais1-2', ask: [
    ask('Peão branco em b4, sozinho. Qual é o quadrado dele?', 'b4, b8, f8, f4', ['b4, b8, e8, e4', 'a4, a8, h8, h4'], 'De b4 a b8 são 4 passos. Conte 4 para o lado também.'),
    ask('É a vez do rei e ele entra no quadrado. O que isso diz?', 'Ele alcança o peão, se nada atrapalha', ['O peão vira dama', 'É mate'], 'Assim você decide sem contar lance por lance.'),
  ] },
  calculo: { lesson: 'calculo-1', ask: [
    ask('O que são lances candidatos?', 'Os poucos lances que merecem conta', ['Todos os lances legais', 'O primeiro que aparece'], 'Escolha dois ou três. Depois calcule um por vez.'),
    ask('Quando parar a conta?', 'Quando não há mais xeque, captura ou ameaça forte', ['Sempre no segundo lance', 'Quando cansar'], 'Parar no meio da briga engana.'),
  ] },
  intermediario: { lesson: 'calculo-3', ask: [
    ask('O rival tomou sua peça. Tem que retomar já?', 'Não. Antes procuro um lance mais forte', ['Sim, sempre', 'Só se for peão'], 'Um xeque no meio pode mudar tudo.'),
    ask('E quando você toma, o que conferir?', 'Se o rival tem um lance do meio', ['Nada, ele vai retomar', 'Se o peão é meu'], 'Não suponha a resposta dele.'),
  ] },
  isolado: { lesson: 'peoes-1', ask: [
    ask('Por que o peão isolado é fraco?', 'Nenhum peão pode defender ele', ['Ele anda para trás', 'Ele não pode tomar'], 'As peças têm que cuidar dele.'),
    ask('Você joga contra ele. Onde pôr uma peça?', 'Na casa bem na frente dele', ['No canto', 'Atrás dos seus peões'], 'Bloqueie primeiro. Ataque depois.'),
  ] },
  estrutura: { lesson: 'peoes-1', ask: [
    ask('Por que pensar antes de avançar um peão?', 'Ele não volta', ['Ele perde valor', 'Ele fica cravado'], 'A casa que ele largou pode ficar fraca para sempre.'),
    ask('O que os peões ajudam a escolher?', 'O lado onde eu ataco', ['A cor das peças', 'O tempo do relógio'], 'Em geral, jogue para onde seus peões apontam.'),
  ] },
  casafraca: { lesson: 'peoes-2', ask: [
    ask('O que é uma casa fraca?', 'Uma casa que os peões não defendem mais', ['Uma casa sem peça', 'Uma casa da borda'], 'Peça que entra ali não é expulsa por peão.'),
    ask('Qual peça costuma gostar mais dela?', 'O cavalo', ['O rei na abertura', 'O peão de a2'], 'Firme no campo rival, ele ataca muitas casas.'),
  ] },
  ruptura: { lesson: 'peoes-3', ask: [
    ask('Onde atacar uma cadeia de peões?', 'De preferência na base', ['Sempre na ponta', 'Em lugar nenhum'], 'A base segura os outros. Mas a ponta também pode servir.'),
    ask('Antes de romper, o que conferir?', 'Quem usa melhor a linha que abre', ['Se tenho a dama', 'Se fiz roque grande'], 'Abrir linha para o rival é presente.'),
  ] },
  profilaxia: { lesson: 'profilaxia-1', ask: [
    ask('Qual é a pergunta da profilaxia?', 'O que o rival faria se fosse a vez dele?', ['Como dou mate agora?', 'Quantas trocas eu fiz?'], 'É a mesma pergunta do começo da trilha. Só que mais fundo.'),
    ask('O rival tem um plano lento e ruim. Precisa parar?', 'Não. Sigo com o meu', ['Sim, paro tudo', 'Ofereço empate'], 'Pare só ideia que machuca.'),
  ] },
  duas: { lesson: 'profilaxia-3', ask: [
    ask('Por que criar uma segunda fraqueza?', 'A defesa não chega aos dois lados', ['Para ganhar tempo no relógio', 'Para trocar bispos'], 'Uma fraqueza dá para segurar. Duas, longe uma da outra, é difícil.'),
    ask('Precisa ter pressa?', 'Não. Mudo de lado e melhoro as peças', ['Sim, ataco já', 'Sim, troco tudo'], 'Quem defende cansa primeiro.'),
  ] },
  torrefinal: { lesson: 'mestre-2', ask: [
    ask('Na posição de Lucena, quem fica contente?', 'Quem tem o peão. Ele ganha', ['Quem defende. É empate', 'Ninguém'], 'A torre faz uma ponte e tapa os xeques.'),
    ask('Na defesa de Philidor, o que faz a torre que defende?', 'Corta o rei na fila e depois dá xeque por trás', ['Fica atrás do próprio rei', 'Toma o peão sempre'], 'Quando o peão avança, o rei rival perde o esconderijo.'),
  ] },
  repertorio: { lesson: 'mestre-1', ask: [
    ask('Quantas aberturas aprender primeiro?', 'Poucas, com a ideia de cada lance', ['Todas as famosas', 'Uma nova por partida'], 'Repetir a mesma posição ensina mais.'),
    ask('O rival saiu da teoria. E agora?', 'Pergunto o que ele quer e sigo as regras da abertura', ['Jogo a linha decorada mesmo assim', 'Ataco com a dama'], 'Quem sabe a ideia não se perde.'),
  ] },
  estudo: { lesson: 'mestre-3', ask: [
    ask('Quando ligar o motor na sua análise?', 'Depois de pensar sozinho', ['Antes de tudo', 'Nunca'], 'Primeiro ache onde você errou. O motor confere.'),
    ask('O que anotar de uma derrota?', 'O lance onde parei de olhar o rival', ['Só o resultado', 'O nome da abertura só'], 'Um erro com nome é um treino.'),
  ] },
};
