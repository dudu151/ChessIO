// Confere todos os vídeos no oembed do YouTube. Uso: node scripts/videos.mjs
// Atrás de proxy: NODE_USE_ENV_PROXY=1 node scripts/videos.mjs
import { VIDEOS } from '../public/js/data/videos.js';

const link = (id) => `https://www.youtube.com/watch?v=${id}`;

async function check(v) {
  try {
    const res = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(link(v.id))}&format=json`, { signal: AbortSignal.timeout(20000) });
    // O oembed nega vídeo que não pode tocar fora do YouTube.
    if (res.status === 401 || res.status === 403) return { v, down: 'privado ou não toca fora do YouTube' };
    if (res.status === 400 || res.status === 404) return { v, down: 'não existe mais' };
    if (!res.ok) return { v, unknown: `resposta ${res.status}` };
    const d = await res.json();
    if (d.title !== v.title || d.author_name !== v.channel) return { v, changed: `${d.title} | ${d.author_name}` };
    return { v };
  } catch (e) {
    return { v, unknown: e.cause?.code || e.message };
  }
}

const queue = [...VIDEOS];
const out = [];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) out.push(await check(queue.shift())); }));

const show = (title, key) => {
  const list = out.filter((r) => r[key]);
  if (list.length) console.log(`\n${title}:`);
  for (const r of list) console.log(`- ${r.v.id} ${r.v.title}\n  ${r[key]}`);
  return list.length;
};
const down = show('Caíram', 'down');
const changed = show('Mudaram título ou canal', 'changed');
const unknown = show('Não deu para conferir', 'unknown');
console.log(`\n${VIDEOS.length} vídeos. ${VIDEOS.length - down - changed - unknown} certos, ${down} caídos, ${changed} mudados, ${unknown} sem resposta.`);
process.exitCode = down || changed || unknown ? 1 : 0;
