// Relógio de xadrez. Tempos em milissegundos.
export const TEMPOS = {
  livre: { nome: 'Sem tempo' },
  m5: { nome: '5 min', base: 300000, inc: 0 },
  m10: { nome: '10 min', base: 600000, inc: 0 },
  m15: { nome: '15 min', base: 900000, inc: 0 },
  m15i10: { nome: '15+10', base: 900000, inc: 10000 },
};

export const mostra = (ms) => {
  const t = Math.max(0, ms);
  if (t < 10000) return `0:0${(Math.floor(t / 100) / 10).toFixed(1).replace('.', ',')}`;
  const s = Math.ceil(t / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export class Relogio {
  constructor({ w, b, inc = 0, onTick, onFlag }) {
    Object.assign(this, { left: { w, b }, inc, onTick, onFlag, turn: null });
  }

  // Quanto falta agora, contando o tempo que corre.
  get(color) {
    return Math.max(0, this.left[color] - (this.turn === color ? performance.now() - this.since : 0));
  }

  run(color) {
    this.pause();
    this.turn = color;
    this.since = performance.now();
    this.timer = setInterval(() => this.#tick(), 100);
    this.onTick?.();
  }

  #tick() {
    const c = this.turn;
    this.onTick?.();
    if (c && this.get(c) <= 0) {
      this.pause();
      this.onFlag?.(c);
    }
  }

  pause() {
    clearInterval(this.timer);
    if (this.turn) this.left[this.turn] = this.get(this.turn);
    this.turn = null;
  }

  bonus(color) {
    this.left[color] += this.inc;
    this.onTick?.();
  }
}
