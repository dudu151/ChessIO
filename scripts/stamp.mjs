// Marca a versão antes de publicar. uso: node scripts/stamp.mjs <pasta> <versão>
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, sep } from 'node:path';

const [dir, build] = process.argv.slice(2);
const files = readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile() && /\.(js|css|svg|json)$/.test(d.name))
  .map((d) => join(d.parentPath, d.name).slice(join(dir, sep).length).split(sep).join('/'))
  .filter((f) => f !== 'version.json' && !f.startsWith('vendor/') && !/^js\/data\/puzzles\/.*json$/.test(f));
writeFileSync(join(dir, 'version.json'), JSON.stringify({ build, files: ['./', ...files] }));
const index = join(dir, 'index.html');
const html = readFileSync(index, 'utf8');
const out = html.replace('<html lang="pt-BR">', `<html lang="pt-BR" data-build="${build}">`);
if (out === html) throw new Error('index.html sem a marca esperada');
writeFileSync(index, out);
console.log(`Versão ${build}, ${files.length} arquivos`);
