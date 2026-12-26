// Desenho pesado só quando chega perto da tela, um pouco por quadro.
// A caixa já nasce com o tamanho certo: altura da página e rolagem não mudam.
const jobs = new WeakMap();
let queue = [];
let on = false;

function pump() {
  const t = performance.now();
  // Pelo menos um por quadro. Para quando gastou 5 ms.
  while (queue.length) {
    const el = queue.shift();
    const job = jobs.get(el);
    if (!job) continue;
    // Saiu da página (filtro)? Espera voltar, senão ficaria vazio para sempre.
    if (!el.isConnected) { eye.observe(el); continue; }
    jobs.delete(el);
    job();
    if (performance.now() - t > 5) break;
  }
  on = queue.length > 0;
  if (on) requestAnimationFrame(pump);
}

const eye = globalThis.IntersectionObserver && new IntersectionObserver((seen) => {
  const near = seen.filter((e) => e.isIntersecting);
  for (const e of near) { eye.unobserve(e.target); queue.push(e.target); }
  // O que está na tela vem antes do que está só perto.
  const out = (el) => { const r = el.getBoundingClientRect(); return r.bottom < 0 || r.top > innerHeight ? 1 : 0; };
  if (near.length) queue = queue.map((el) => [out(el), el]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  if (!on && queue.length) { on = true; requestAnimationFrame(pump); }
}, { rootMargin: '250px 0px' });

export function whenNear(el, job) {
  if (!eye) { job(); return el; }
  jobs.set(el, job);
  eye.observe(el);
  return el;
}
