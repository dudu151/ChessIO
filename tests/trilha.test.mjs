// Toda lição tem desenho, e toda lição pronta tem fala da Sagaz.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NODES, READY, SECTIONS } from '../public/js/data/trilha.js';
import { TEMA, DESENHOS } from '../public/js/pages/aprender/icones.js';
import { FALAS } from '../public/js/pages/aprender/falas.js';

test('trilha: cada lição tem ícone que existe', () => {
  for (const n of NODES) assert.ok(DESENHOS.includes(TEMA[n.id]), n.id);
  for (const id of Object.keys(TEMA)) assert.ok(NODES.some((n) => n.id === id), `${id} não é lição`);
  for (const u of SECTIONS.flatMap((s) => s.units)) assert.equal(new Set(u.nodes.map((n) => TEMA[n.id])).size, u.nodes.length, `ícone repetido em ${u.id}`);
});

test('trilha: cada lição pronta tem fala curta', () => {
  for (const n of NODES.filter((x) => READY.includes(x.unit))) assert.ok(FALAS[n.id]?.length > 10 && FALAS[n.id].length <= 90, n.id);
});
