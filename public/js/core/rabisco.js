// Setas do aluno. Botão direito e arraste; no toque, segure e arraste.
// Verde sai da sua peça, vermelha da peça do rival, azul de casa vazia. Só desenho: não joga nada.
export const HOLD = 380; // ms parado até o toque virar seta

// Cor da linha nova. Continuar de onde outra seta parou mantém a cor dela.
export function toneOf(from, chess, me, list) {
  const p = chess.get(from);
  if (p) return p.color === me ? 'meu' : 'rival';
  return list.findLast((a) => a.to === from && a.from !== a.to)?.kind || 'livre';
}

// Repetir a mesma seta apaga.
export const toggle = (list, a) => (list.some((x) => x.from === a.from && x.to === a.to)
  ? list.filter((x) => x.from !== a.from || x.to !== a.to) : [...list, a]);

const f = (n) => +n.toFixed(3);

// xy: casa -> [x, y] em casas. from igual a to: círculo.
export function drawing({ from, to, kind }, xy) {
  const [x1, y1] = xy(from).map((n) => n + 0.5);
  if (from === to) return `<circle class="risco ${kind}" cx="${x1}" cy="${y1}" r=".44"/>`;
  const [x2, y2] = xy(to).map((n) => n + 0.5);
  const [dx, dy] = [x2 - x1, y2 - y1];
  // Salto de cavalo: perna comprida, depois a curta.
  const jump = Math.abs(dx * dy) === 2;
  const bend = Math.abs(dx) > Math.abs(dy) ? [x2, y1] : [x1, y2];
  const [ax, ay] = jump ? bend : [x1, y1];
  const len = Math.hypot(x2 - ax, y2 - ay);
  const [ux, uy] = [(x2 - ax) / len, (y2 - ay) / len];
  const [sx, sy] = jump ? [Math.sign(ax - x1), Math.sign(ay - y1)] : [ux, uy];
  const [tx, ty] = [x2 + ux * 0.1, y2 + uy * 0.1];
  const [bx, by] = [tx - ux * 0.42, ty - uy * 0.42];
  const line = [[x1 + sx * 0.32, y1 + sy * 0.32], ...(jump ? [bend] : []), [bx, by]].map((p) => p.map(f).join(',')).join(' ');
  const head = [[tx, ty], [bx - uy * 0.26, by + ux * 0.26], [bx + uy * 0.26, by - ux * 0.26]].map((p) => p.map(f).join(',')).join(' ');
  return `<g class="risco ${kind}"><polyline points="${line}"/><polygon points="${head}"/></g>`;
}
