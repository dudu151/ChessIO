// Versão nova no ar? Troca os arquivos guardados e recarrega.
// Só roda no site publicado: scripts/stamp.mjs põe data-build no index.
const KEY = 'chessio:build';

// Volta true se vai recarregar.
export async function updateIfOld() {
  if (!document.documentElement.dataset.build) return false;
  try {
    const signal = AbortSignal.timeout(2500);
    const { build, files } = await (await fetch(`version.json?t=${Date.now()}`, { cache: 'no-store', signal })).json();
    if (localStorage.getItem(KEY) === build) return false;
    const got = await Promise.all(files.map((f) => fetch(f, { cache: 'reload', signal: AbortSignal.timeout(15000) })));
    if (got.some((r) => !r.ok)) return false;
    await Promise.all(got.map((r) => r.arrayBuffer()));
    localStorage.setItem(KEY, build);
    if (localStorage.getItem(KEY) !== build) return false; // sem memória: evita laço
    location.reload();
    return true;
  } catch {
    return false; // sem rede: segue com o que tem
  }
}
