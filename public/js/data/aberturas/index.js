// Lista de aberturas, na ordem do catálogo.
import italiana from './italiana.js';
import dama from './dama.js';
import viena from './viena.js';
import escoces from './escoces.js';
import londres from './londres.js';
import evans from './evans.js';
import dinamarques from './dinamarques.js';
import rei from './rei.js';
import carokann from './carokann.js';
import doiscavalos from './doiscavalos.js';
import francesa from './francesa.js';
import budapeste from './budapeste.js';
import albin from './albin.js';
import benko from './benko.js';
import stafford from './stafford.js';
import englund from './englund.js';
import pastor from './pastor.js';
import fegatello from './fegatello.js';
import antienglund from './antienglund.js';
import NOTAS from './notas.js';

export const ABERTURAS = [
  pastor, italiana, dama, viena, escoces, londres, carokann, doiscavalos, francesa, fegatello, antienglund,
  evans, dinamarques, rei, budapeste, albin, benko, stafford, englund,
];
export const acha = (id) => ABERTURAS.find((a) => a.id === id) || null;

// Notas do Stockfish em centipeões, do lado do aluno. Mate vale perto de 9999.
// Geradas por: GRAVA=1 node --test tests/aberturas.test.mjs
export const notaLinha = (l) => NOTAS[l.key];
export const notaRisco = (a) => NOTAS[a.id];

// Faixas. O texto da tela sai daqui, então nunca discorda do motor.
export const FAIXAS = [
  { id: 'ganha', min: 200, nome: 'Você ganha' },
  { id: 'melhor', min: 60, nome: 'Você fica melhor' },
  { id: 'igual', min: -60, nome: 'Fica igual' },
  { id: 'pior', min: -150, nome: 'Você fica pior' },
  { id: 'perde', min: -Infinity, nome: 'Você fica perdendo' },
];
export const faixa = (cp) => FAIXAS.find((f) => cp >= f.min);
