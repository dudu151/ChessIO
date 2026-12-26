// Lê as linhas escritas em texto. Um lance por linha:
//   lance | por quê | setas
// '?' no fim: erro do rival. '!?' no fim: aposta do aluno, o motor não gosta.
// '= principal 6' copia os 6 primeiros lances de outra linha.
// Setas: 'c4f7 d1h5'. No lance do rival mostram o que ele quer.

export function lerLances(texto, prontas = {}) {
  const out = [];
  for (const bruto of texto.trim().split('\n')) {
    const row = bruto.trim();
    if (!row) continue;
    if (row.startsWith('=')) {
      const [, id, n] = row.split(/\s+/);
      if (!prontas[id]) throw new Error(`Linha ${id} ainda não existe`);
      out.push(...prontas[id].slice(0, Number(n)));
      continue;
    }
    const [lance, why = '', setas = ''] = row.split('|').map((s) => s.trim());
    const [, san, marca] = /^(.+?)(\?|!\?)?$/.exec(lance);
    out.push({ san, why, erro: marca === '?', aposta: marca === '!?', setas: setas.split(/\s+/).filter(Boolean).map((s) => ({ from: s.slice(0, 2), to: s.slice(2, 4) })) });
  }
  return out;
}

// Monta a abertura pronta para a página.
export function abertura(a) {
  const prontas = {};
  const linhas = a.linhas.map((l) => {
    prontas[l.id] = lerLances(l.lances, prontas);
    return { ...l, key: `${a.id}:${l.id}`, lances: prontas[l.id] };
  });
  return { ...a, linhas };
}
