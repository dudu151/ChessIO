// Ajudas de tela. Texto de usuário entra como texto, nunca como HTML.
import { calm, fillBar } from './anim.js';

// h('button.btn', { onclick }, 'Oi')
export function h(sel, props = {}, ...kids) {
  const [tag, ...cls] = sel.split('.');
  const el = document.createElement(tag || 'div');
  if (cls.length) el.className = cls.join(' ');
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className += ` ${v}`;
    else if (k === 'style' && typeof v === 'object') {
      for (const [p, val] of Object.entries(v)) el.style.setProperty(p, val);
    } else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  append(el, kids);
  return el;
}

function append(el, kids) {
  for (const k of kids.flat(Infinity)) {
    if (k == null || k === false) continue;
    el.append(k instanceof Node ? k : document.createTextNode(String(k)));
  }
}

export function fill(el, ...kids) {
  el.replaceChildren();
  append(el, kids);
  return el;
}

// Só para SVG fixo do código. Nunca passe texto de usuário aqui.
export function svg(markup, cls = '') {
  const t = document.createElement('template');
  t.innerHTML = markup.trim();
  const el = t.content.firstElementChild;
  if (cls) el.classList.add(...cls.split(' '));
  return el;
}

const seen = new Map(); // última largura de cada barra
// Enche a partir do que o aluno viu por último. Mesmo valor: não mexe.
export function bar(pct, { color = 'var(--ok)', label = 'Progresso' } = {}) {
  const v = Math.round(Math.max(0, Math.min(1, pct)) * 100);
  const el = h('div.bar', { role: 'progressbar', 'aria-valuenow': String(v), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-label': label },
    h('i', { style: { width: `${v}%`, background: color } }));
  fillBar(el, seen.get(label) ?? 0, v);
  seen.set(label, v);
  return el;
}

export function toast(text, { kind = 'info', ms = 2600 } = {}) {
  let host = document.querySelector('.toasts');
  if (!host) {
    host = h('div.toasts', { role: 'status', 'aria-live': 'polite' });
    document.body.append(host);
  }
  const el = h('div.toast', { class: kind }, text);
  host.append(el);
  setTimeout(() => el.classList.add('out'), ms);
  setTimeout(() => el.remove(), ms + 300);
}

// Volta o valor do botão tocado, ou null se fechou.
export function dialog({ title, body, actions = [{ label: 'OK', value: true, primary: true }] }) {
  return new Promise((resolve) => {
    const d = h('dialog.dialog', { 'aria-label': title });
    const end = (v) => {
      d.close();
      d.remove();
      resolve(v);
      if (calm()) return;
      // Cópia sem função, só para sair com calma.
      const ghost = h('div.dialog.out', { 'aria-hidden': 'true', inert: true }, [...d.childNodes].map((n) => n.cloneNode(true)));
      document.body.append(ghost);
      setTimeout(() => ghost.remove(), 170);
    };
    d.addEventListener('cancel', (e) => { e.preventDefault(); end(null); });
    d.append(
      h('h2', {}, title),
      h('div.dialog-body', {}, body),
      h('div.row', {}, actions.map((a) => h('button.btn', { class: a.primary ? 'primary' : '', onclick: () => end(a.value) }, a.label))),
    );
    document.body.append(d);
    d.showModal();
  });
}
