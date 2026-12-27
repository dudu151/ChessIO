// Som com WebAudio. Receitas em som/receitas.js. A madeira é gravada (som/madeira.js), baixada no primeiro toque.
// play(nome): move, rival, capture, castle, promote, check, illegal, lowtime, start, end,
// right, wrong, combo, solved, streak, lesson, badge, level, win (só partida ganha).
import { store } from './store.js';
import { SOUNDS, strike } from './som/receitas.js';
import { loadWood } from './som/madeira.js';
import { canPlay, soundPrefs, gainOf, pickSounds, startAt, countRight } from './som/regras.js';

export { moveSound } from './som/regras.js';

let ctx = null;
let master = null;
let now = null; // { name, at, out, end }
let asked = null; // pedidos deste instante
let asking = 0;
let run = { n: 0, ms: 0 };

// Navegador só deixa som depois de um toque. Antes disso nem cria o ctx.
function wake() {
  try {
    if (!globalThis.AudioContext || navigator.userActivation?.hasBeenActive === false) return;
    if (!ctx) {
      ctx = new AudioContext({ latencyHint: 'interactive' });
      master = ctx.createGain();
      master.connect(ctx.destination);
    }
    if (soundPrefs(store.get().prefs).on) loadWood(ctx);
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  } catch { /* sem som, o site segue */ }
}
if (globalThis.document) for (const e of ['pointerdown', 'pointerup', 'keydown', 'click']) addEventListener(e, wake, { capture: true, passive: true });

function begin(name, opts) {
  const t = startAt(now && now.end > ctx.currentTime ? now : null, name, ctx.currentTime + 0.004);
  if (t === null) return;
  if (now) now.out.gain.setTargetAtTime(0, Math.max(ctx.currentTime, t - 0.015), 0.008);
  const { out, dur } = strike(ctx, master, t, name, opts);
  now = { name, at: t, out, end: t + dur };
}

function flush() {
  clearTimeout(asking);
  const names = asked;
  asked = null;
  try {
    master.gain.value = gainOf(soundPrefs(store.get().prefs).volume);
    for (const name of pickSounds(names)) {
      const five = name === 'right' && run.n % 5 === 0;
      begin(five ? 'combo' : name, { step: (run.n - 1) % 5 });
    }
  } catch { /* sem som, o site segue */ }
}

// Junta os pedidos do mesmo instante e toca o mais importante.
// wait: ms até a peça pousar. O que for pedido nesse meio tempo toca junto, na ordem certa.
export function play(name, { wait = 0 } = {}) {
  if (!Object.hasOwn(SOUNDS, name)) return;
  run = countRight(run, name, Date.now());
  if (!canPlay(name, store.get().prefs) || !ctx) return;
  if (ctx.state !== 'running') { wake(); return; }
  if (wait && asked?.some((n) => SOUNDS[n].group === 'board')) flush();
  if (!asked) { asked = []; asking = setTimeout(flush, wait); } else if (wait) { clearTimeout(asking); asking = setTimeout(flush, wait); }
  asked.push(name);
}

// Botão "ouvir" dos Ajustes: toca já, mesmo com o grupo desligado.
export async function preview(name) {
  try {
    wake();
    if (!ctx) return;
    if (ctx.state !== 'running') await ctx.resume();
    await Promise.race([loadWood(ctx), new Promise((ok) => setTimeout(ok, 400))]); // toca a gravação, não a reserva
    master.gain.value = gainOf(soundPrefs(store.get().prefs).volume);
    if (now) now.out.gain.setTargetAtTime(0, ctx.currentTime, 0.008);
    now = null;
    begin(name);
  } catch { /* sem som, o site segue */ }
}
