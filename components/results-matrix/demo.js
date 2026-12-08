/* Demo: builds the same table a server would render, from a compact description. p 通过, m 由模型判断通过,
   f 未通过, n 无结论, - 不适用. */
CH.init('[data-g-matrix]', (box) => {
  const spec = JSON.parse(box.dataset.gMatrix);
  const inCard = !!box.closest('.g-card');
  const KIND = {
    p: ['pass', '', '通过'],
    m: ['pass', 'is-hatched', '由模型判断通过'],
    f: ['fail', '', '未通过'],
    n: ['muted', 'is-hollow', '无结论'],
    '-': ['na', '', '不适用'],
  };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const passed = (ch) => ch === 'p' || ch === 'm';
  const head = spec.checks.map((c, i) => `<th scope="col" class="ch-matrix-col" data-tip="${esc(`检查项 ${i + 1}\n${c}`)}" tabindex="-1"><span aria-hidden="true">${i + 1}</span><span class="ch-visually-hidden">检查项 ${i + 1}：${esc(c)}</span></th>`).join('');
  const body = spec.items.map(([name, row, ev]) => {
    const cells = [...row].map((ch, i) => {
      const [s, cls, word] = KIND[ch];
      const n = ev?.[i];
      const tip = `${name}\n检查项 ${i + 1} · ${spec.checks[i]}\n${word}${n ? ` · 证据 ${n} 条` : ''}`;
      return `<td class="ch-matrix-cell ${cls}" data-s="${s}" data-tip="${esc(tip)}"><span class="ch-matrix-mark" aria-hidden="true"></span><span class="ch-visually-hidden">${word}</span></td>`;
    }).join('');
    const ok = [...row].filter(passed).length;
    const total = [...row].filter((ch) => ch !== '-').length;
    const bad = row.includes('f');
    return `<tr><th scope="row" class="ch-matrix-item">${inCard ? esc(name) : `<a href="#">${esc(name)}</a>`}</th>${cells}<td class="ch-matrix-sum${bad ? ' is-bad' : ''}">${ok} / ${total}</td></tr>`;
  }).join('');
  const foot = spec.checks.map((_, i) => {
    const col = spec.items.map((it) => it[1][i]);
    const ok = col.filter(passed).length;
    const bad = col.includes('f');
    return `<td class="ch-matrix-sum${bad ? ' is-bad' : ''}">${ok}</td>`;
  }).join('');
  box.innerHTML = `<div class="ch-matrix-wrap"><table class="ch-matrix"><caption class="ch-visually-hidden">${esc(spec.caption)}</caption><thead><tr><th scope="col" class="ch-matrix-corner">${esc(spec.itemLabel)}</th>${head}<th scope="col" class="ch-matrix-corner ch-matrix-sum">通过</th></tr></thead><tbody>${body}</tbody><tfoot><tr><th scope="row" class="ch-matrix-foot">每项通过的条目</th>${foot}<td></td></tr></tfoot></table></div>`;
  CH.scan(box);
});
