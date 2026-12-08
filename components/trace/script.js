/* Trace: folding a call hides every row below it that is deeper, until the next row at its depth or shallower. */
CH.init('.ch-trace', (table) => {
  const rows = () => [...table.querySelectorAll('tbody > .ch-trace-row')];
  const depth = (tr) => Number(tr.dataset.depth || 0);
  for (const tr of rows()) tr.style.setProperty('--depth', depth(tr));
  /* First sight: the bars stretch out in row order, a waterfall. */
  if (CH.motionOK()) {
    const bars = [...table.querySelectorAll('.ch-trace-bar')];
    bars.forEach((b, i) => b.style.setProperty('--i', Math.round((i / Math.max(1, bars.length - 1)) * Math.min(bars.length - 1, 10))));
    table.classList.add('is-armed');
    CH.inView(table, () => table.classList.add('is-seen'), { threshold: 0.15 });
  }
  table.addEventListener('click', (e) => {
    const btn = e.target.closest('.ch-trace-toggle');
    if (!btn) return;
    const tr = btn.closest('.ch-trace-row');
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? '收起子调用' : '展开子调用');
    const all = rows();
    const d = depth(tr);
    let hideBelow = Infinity;
    for (let i = all.indexOf(tr) + 1; i < all.length && depth(all[i]) > d; i++) {
      const r = all[i];
      const rd = depth(r);
      if (!open) { r.hidden = true; continue; }
      /* Unfolding shows the children again, except those under a call that is itself still folded. */
      if (rd <= hideBelow) hideBelow = Infinity;
      r.hidden = rd > hideBelow;
      if (!r.hidden && r.querySelector('.ch-trace-toggle')?.getAttribute('aria-expanded') === 'false') hideBelow = rd;
    }
  });
});
