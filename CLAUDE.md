# ChessIO

Site que ensina xadrez. Jeito de Duolingo, tela de computador. Em português do Brasil.
Dono joga perto de 600 de Elo. Problema dele: joga sem pensar no que o rival quer. Tudo no site treina essa pergunta.

## Base

- Site puro em `public/`. Módulos ES. Sem build, sem framework, sem CDN. Roda no GitHub Pages, em subpasta: use caminho relativo.
- `npm run dev` abre em http://127.0.0.1:5173. `npm test` testa contas e motor. `npm run e2e` abre navegador e tira foto em `tests/e2e/out/`.
- Sem conta por agora. Tudo salva no navegador por `core/store.js`. Conta entra depois por `useAdapter()`. Página nunca chama `localStorage`.

## O que já existe (use, não refaça)

| Arquivo | Dá |
|---|---|
| `core/store.js` | `store.get()`, `store.update(fn)`, `store.on(cb)` |
| `core/progress.js` | `addXp`, `applyPuzzle(opp, score)` e `puzzleLevel()` (só partida tira Elo; erro em puzzle, trilha ou teste só baixa o nível de treino), `completeLesson(id, stars, xp)`, `levelInfo`, `rankFor`, `RANKS` |
| `core/board.js` | `new Board(host, { fen, orientation, interactive, onMove })`, `.move(uci)`, `.setFen`, `.mark`, `.arrows`, `.shake`, `.destroy`. O aluno desenha as setas dele (`core/rabisco.js`, camada `.riscos`): somem quando a posição muda |
| `core/engine.js` | `getEngine().analyse(fen, { depth, movetime, multipv })`, `.botMove(fen, elo)`, `passTurnFen(chess)` para achar ameaça do rival |
| `core/pieces.js` | `pieceSvg('wn', set)`, `glyph('n')`, `SETS` |
| `core/icons.js` | `icon(nome)`, `sagaz('normal' / 'feliz' / 'pensa' / 'triste')` (desenho em `core/sagaz.js`) |
| `core/cenario.js` | `enfeite('n')` peça com volume, `pedestal`, `cena('tv')` desenho grande, `pecaG` para pôr peça dentro de cena |
| `pages/aprender/icones.js` | `desenhoTema(id da lição)`, `icone(nome)`. Lição nova ganha desenho em `TEMA` e fala em `falas.js` |
| `core/anim.js` | `anim(el, frames, opts)`, `calm()` (pediu menos movimento), `countTo(el, de, até)`. Só transform e opacity |
| `core/perto.js` | `whenNear(el, desenha)`: desenho pesado só quando chega perto da tela |
| `core/selos.js` | `SELOS` (nome e frase), `seloSvg(id)`: selo de lance. A regra está em `core/coach.js`, `sealOf()`; vai em `review.moves[i].selo` (`null` = só havia esse lance). Partida ao vivo só mostra Vitória e Mate |
| `core/ui.js` | `h`, `fill`, `bar`, `toast`, `dialog` |
| `core/glossario.js` | `marca(el, { menos })`: sublinha os termos do texto e abre a janelinha. `TERMOS`: frase, posição, setas |
| `core/sound.js` | `play('move' / 'capture' / 'check' / 'right' / 'wrong' / 'win')` |
| `core/som/` | `receitas.js` (cada som), `madeira.js` (batida gravada, `public/sons/madeira.wav`, créditos ao lado). `win` foi aprovado pelo dono: não mude. `node scripts/sons.mjs` mede tudo |
| `data/trilha.js` | Seções, unidades e nós da trilha |

Página: `export default function mount(el, { params, nav })`. Volta função de limpeza. Sempre `board.destroy()` nela.

## Passo de lição

`data/licoes/<unidade>.js` exporta `{ 'pense-1': { xp, steps: [...] } }`. Tipos:

- `{ type: 'texto', title, text, fen?, arrows?, marks? }`
- `{ type: 'lance', prompt, fen, line: ['e1e8', ...], hint, why }`. Aluno faz os lances pares, o site responde os ímpares.
- `{ type: 'escolha', prompt, fen?, options: [{ text, ok, why }] }`
- `{ type: 'ameaca', prompt, fen, targets: ['f7'], why }`. Aluno toca a casa que o rival quer.
- `{ type: 'video', id, title, channel, lang, start? }`
- `{ type: 'partida', fen, me, botElo, goal: 'mate' }`

## Regras

- Texto de usuário entra por `h()`. `svg()` só com desenho fixo do código.
- Sem emoji no app. Todo desenho é SVG em partes (`<g class>`), para animar por CSS em `css/anim.css`. A Sagaz já anima sozinha e reage ao humor ao ser desenhada.
- Mascote é a raposa Sagaz. Nada de personagem, logo ou arte do Duolingo ou do Chess.com.
- Testar tema claro e escuro, 1440px e 390px. Nada passa da largura da tela.
- Toda posição e toda linha de lance passa em teste com `chess.js`. Lance "certo" confere com o Stockfish.
- Vídeo: nunca inventar ID. Conferir cada um em `https://www.youtube.com/oembed?url=...`. Tocar por `youtube-nocookie.com`. Português primeiro. Inglês só se for bem melhor, com aviso.
- Parte não pronta mostra `obra()`. Nunca dado falso.
- Termo de xadrez: ensine antes de usar. `tests/palavras.test.mjs` guarda a lição de cada termo e acusa uso cedo. Termo novo entra em `core/glossario.js`.
- Tela com tempo correndo (corrida, teste de nível) não usa `marca()`. Id de nó da trilha nunca muda: está no salvo do aluno.
- Comentário curto. Texto do site curto e direto.

## Visual

Tabuleiro de praça: verde-mata no menu, laranja da raposa só na ação principal, Rubik na letra.
- Cor só por variável de `tokens.css`. Cada faixa (Peão a Rei) tem a sua: classe `.k-<faixa>` dá `--c`, `--d`, `--lit`.
- Losango é a forma da casa: `.tile` e placa da trilha. Botão é tecla: cor cheia e degrau embaixo, afunda.
- Sem contorno em volta de tudo. Separe por tom de fundo, linha fina ou espaço. Caixa branca só quando junta coisas. Lista não vira grade de cartões.
- Escolhido em grupo: tinta escura cheia. Figurinha escolhida: aro laranja.
- Sem brilho, sem degradê, sem peso 800 ou 900. Texto 400, rótulo 500, título 600 ou 700.
- Bicho: silhueta, ângulo e olhar próprios, nunca de frente e simétrico. Paleta curta, uma sombra chapada. Olhe grande e em 44px.
- Trilha cai na malha `--a` por `--b` (meia casa). No PC a placa encosta na próxima; até 940px ela anda 3 `--b` e o nome vai embaixo. `tests/e2e/trilha.mjs` acusa placa fora da casa.
- Cada seção é um lugar (feira, praia, festa junina, obra...). No PC a cena fica presa no vão debaixo do painel da direita, uma por vez. Cena nova: entrada em `CENAS` e nome em `LUGAR` de `pages/aprender.js`. Humor de xadrez, sem copiar ninguém.

## Uma sessão por função

Cada sessão mexe só nos seus arquivos, em ramo próprio, e não publica. A sessão Main-ChessIO junta, testa e publica.
Precisa mudar `core/`? Mudança pequena, e avise no fim. CSS de página vai em `public/css/p-<página>.css`.
