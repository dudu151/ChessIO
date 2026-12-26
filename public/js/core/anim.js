// Movimento do site. Só transform e opacity. Quem pede menos movimento fica sem nada.
// Regra: o estilo já guarda o fim certo. A animação só passa por cima.

// Quem manda é Ajustes: 'auto' segue o sistema, 'on' mexe sempre, 'off' nunca. A classe .calmo no html vale para o CSS.
export const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
export const setMotion = (pref) => document.documentElement.classList.toggle('calmo', pref === 'off' || (pref !== 'on' && !!reduced?.matches));
export const calm = () => !globalThis.Element?.prototype.animate || document.documentElement.classList.contains('calmo');

// Volta a animação, ou null se nada deve mexer.
export function anim(el, frames, opts) {
  return calm() ? null : el.animate(frames, opts);
}

// ---- peças ----

const EASE = {
  p: 'cubic-bezier(.35, .1, .4, 1)', n: 'cubic-bezier(.4, .1, .5, 1)', b: 'cubic-bezier(.3, .1, .2, 1)',
  r: 'cubic-bezier(.55, 0, .35, 1)', q: 'cubic-bezier(.4, 0, .15, 1)', k: 'cubic-bezier(.4, .1, .5, 1)',
  drop: 'cubic-bezier(.2, .8, .3, 1)', glide: 'cubic-bezier(.25, .8, .3, 1)',
};

// Tempo até o pouso, em ms. Nunca passa de 300.
export function landTime(gait, dist) {
  const d = Math.min(7, dist);
  return { p: 215 + d * 15, n: 300, b: 200 + d * 14, r: 200 + d * 14, q: 200 + d * 14, k: 250, drop: 90, glide: 200 }[gait];
}

// Pose do corpo. [momento 0..1 até o pouso, transform]
const s = (dir) => ({
  p: [[0, 'none'], [0.45, `translateY(-20%) scale(.97, 1.07) rotate(${dir * 3}deg)`], [1, 'scale(1.1, .86)']],
  n: [[0, 'scale(1.06, .9)'], [0.18, `translateY(-16%) scale(.98, 1.08) rotate(${dir * -9}deg)`], [0.5, 'translateY(-46%) scale(1.16)'], [0.82, `translateY(-14%) scale(1.06) rotate(${dir * 9}deg)`], [1, 'scale(1.14, .82)']],
  b: [[0, 'none'], [0.3, `rotate(${dir * 13}deg) scale(1.03)`], [0.75, `rotate(${dir * 9}deg)`], [1, `rotate(${dir * -5}deg)`]],
  r: [[0, 'none'], [0.3, `skewX(${dir * 5}deg) scale(1.03, .97)`], [0.8, `skewX(${dir * 3}deg) scale(1.03, .97)`], [1, `skewX(${dir * -5}deg) scale(1.08, .9)`]],
  q: [[0, 'none'], [0.35, `translateY(-9%) scale(1.09) rotate(${dir * 5}deg)`], [0.75, `translateY(-6%) scale(1.06) rotate(${dir * -2}deg)`], [1, 'scale(1.03, .97)']],
  k: [[0, 'none'], [0.25, 'translateY(-8%) rotate(-6deg)'], [0.5, 'scale(1.04, .96)'], [0.75, 'translateY(-8%) rotate(6deg)'], [1, 'scale(1.1, .88)']],
  glide: [[0, 'none'], [1, 'none']],
});

const SETTLE = { p: 140, n: 170, b: 150, r: 130, q: 150, k: 150, drop: 190, glide: 0 };

export const slideTo = (el, from, to, gait, ms, delay = 0) => anim(el, [{ transform: from }, { transform: to }], { duration: ms, delay, easing: EASE[gait], fill: 'backwards' });

// from: pose atual do corpo, quando a peça vem da mão.
export function gaitBody(el, gait, dir, ms, { delay = 0, from } = {}) {
  const end = ms + SETTLE[gait];
  if (gait === 'glide') return null;
  const poses = gait === 'drop' ? [[0, from || 'none'], [1, 'scale(1.13, .84)']] : s(dir)[gait];
  const frames = poses.map(([at, transform]) => ({ offset: (at * ms) / end, transform, easing: 'ease-in-out' }));
  frames.push({ offset: 1 - (SETTLE[gait] * 0.45) / end, transform: 'scale(.97, 1.04)', easing: 'ease-in-out' }, { offset: 1, transform: 'none' });
  return anim(el, frames, { duration: end, delay, fill: 'backwards' });
}

export const shakeBody = (el) => anim(el, [0, -8, 7, -5, 3, 0].map((x) => ({ transform: `translateX(${x}%) rotate(${x / 2}deg)` })), { duration: 340, easing: 'ease-out' });

export const trembleBody = (el, delay) => anim(el, [0, -5, 5, -4, 4, -3, 2, 0].map((x) => ({ transform: `translateX(${x}%) rotate(${x * 0.7}deg)` })), { duration: 380, delay });

export const FALLEN = 'translate(4%, 14%) rotate(82deg) scale(.94)';
export const toppleBody = (el, delay) => anim(el, [
  { transform: 'none' }, { transform: 'rotate(-9deg)', offset: 0.25, easing: 'ease-in' }, { transform: FALLEN, offset: 0.62, easing: 'ease-out' },
  { transform: 'translate(4%, 8%) rotate(72deg) scale(.94)', offset: 0.78, easing: 'ease-in' }, { transform: FALLEN },
], { duration: 620, delay, fill: 'backwards' });

export const liftBody = (el) => anim(el, [{ transform: 'none' }, { transform: 'translateY(-9%) scale(1.13)', offset: 0.45 }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });

export const growBody = (el, delay = 0) => anim(el, [{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 200, delay, fill: 'backwards' });

// Balanço da peça na mão: mola que segue a velocidade do dedo.
export function sway(body) {
  if (calm()) return { push() {}, stop: () => 'none' };
  let [tilt, tv, up, uv, pull, id] = [0, 0, 0, 0, 0, 0];
  const pose = () => `translateY(${(-9 * up).toFixed(2)}%) scale(${(1 + 0.2 * up).toFixed(3)}) rotate(${tilt.toFixed(2)}deg)`;
  const step = () => {
    tv = (tv + (Math.max(-15, Math.min(15, pull)) - tilt) * 0.16) * 0.74;
    tilt += tv;
    uv = (uv + (1 - up) * 0.22) * 0.72;
    up += uv;
    pull *= 0.82;
    body.style.transform = pose();
    id = requestAnimationFrame(step);
  };
  id = requestAnimationFrame(step);
  return {
    push(dx) { pull += dx * 1.4; },
    stop() { cancelAnimationFrame(id); body.style.transform = ''; return pose(); },
  };
}

// ---- brilho e poeira ---- layer: camada do tabuleiro. x e y em casas.
function bits(layer, x, y, cls, list, opts) {
  if (calm()) return;
  for (const [dx, dy, size, turn = 0] of list) {
    const el = document.createElement('i');
    el.className = cls;
    el.style.left = `${x * 12.5}%`;
    el.style.top = `${y * 12.5}%`;
    layer.append(el);
    el.animate([
      { transform: 'scale(.3)', opacity: 0 }, { transform: `translate(${dx * 0.6}%, ${dy * 0.6}%) scale(${size}) rotate(${turn / 2}deg)`, opacity: 0.9, offset: 0.35 },
      { transform: `translate(${dx}%, ${dy}%) scale(${size * 0.5}) rotate(${turn}deg)`, opacity: 0 },
    ], { fill: 'both', easing: 'ease-out', ...opts });
    setTimeout(() => el.remove(), opts.delay + opts.duration + 30);
  }
}
export const dust = (layer, x, y, delay, big = true) => bits(layer, x, y, 'puff',
  big ? [[-190, 20, 1], [180, 10, 0.9], [-110, -90, 0.7], [120, -80, 0.75], [10, 60, 0.8]] : [[-170, 60, 0.7], [170, 60, 0.7]], { duration: 320, delay });
export const sparkle = (layer, x, y, delay) => bits(layer, x, y, 'spark',
  [[0, -260, 1.2, 90], [230, -120, 0.9, 120], [230, 130, 0.8, 90], [0, 240, 0.8, 120], [-230, 130, 0.9, 90], [-230, -120, 1, 120]], { duration: 460, delay });

// ---- números e barras ----

const counts = new WeakMap();
// Conta de um número a outro. O fim é sempre o valor certo, mesmo com a aba escondida.
export function countTo(el, from, to, text = String, ms = 700) {
  counts.get(el)?.();
  const end = () => { cancelAnimationFrame(id); clearTimeout(late); counts.delete(el); el.textContent = text(to); };
  let id = 0;
  let late = 0;
  if (calm() || from === to || !Number.isFinite(from) || !Number.isFinite(to)) { end(); return; }
  const t0 = performance.now();
  const step = (t) => {
    const p = Math.min(1, Math.max(0, (t - t0) / ms));
    if (p === 1) { end(); return; }
    el.textContent = text(Math.round(from + (to - from) * (1 - (1 - p) ** 3)));
    id = requestAnimationFrame(step);
  };
  el.textContent = text(from);
  id = requestAnimationFrame(step);
  late = setTimeout(end, ms + 120);
  counts.set(el, end);
}

// Barra já está na largura final. Corre de `from` até `to` (0..100) e passa um brilho.
export function fillBar(box, from, to) {
  if (calm() || !(to > from)) return;
  anim(box.firstElementChild, [{ transform: `translateX(${(from / to - 1) * 100}%)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2, .8, .2, 1)' });
  const shine = document.createElement('b');
  shine.className = 'shine';
  box.append(shine);
  shine.animate([{ transform: 'translateX(-110%)', opacity: 0 }, { opacity: 0.9, offset: 0.4 }, { transform: `translateX(${to * 2.5}%)`, opacity: 0 }], { duration: 600, delay: 250, fill: 'both', easing: 'ease-in-out' });
  setTimeout(() => shine.remove(), 900);
}

// ---- página ---- dir: 1 desce no menu, -1 sobe, 0 abre.
export function enterPage(main, dir, first) {
  if (calm()) return;
  anim(main, [{ opacity: 0, transform: `translateY(${dir * 14}px)` }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2, .8, .3, 1)' });
  if (!first) return;
  const cards = [...main.querySelectorAll('.card, .node-wrap, .unit-head')].filter((el) => !el.parentElement.closest('.card')).slice(0, 10);
  cards.forEach((el, i) => anim(el, [{ opacity: 0, transform: 'translateY(18px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 30 + i * 35, fill: 'backwards', easing: 'cubic-bezier(.2, 1.3, .4, 1)' }));
}
