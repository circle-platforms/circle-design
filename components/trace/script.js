/* Trace: the marks are one tab stop; the arrow keys step through the steps and each shows its tip on focus, as the
   console's timeline does. On first sight the bars stretch out in row order, a waterfall, and the moments pop in. */
CH.init('.ch-trace', (table) => {
  const marks = () => [...table.querySelectorAll('.ch-trace-bar, .ch-trace-point')];
  const all = marks();
  all.forEach((m, i) => { m.tabIndex = i === 0 ? 0 : -1; });

  table.addEventListener('focusin', (e) => {
    if (!e.target.matches?.('.ch-trace-bar, .ch-trace-point')) return;
    for (const m of marks()) m.tabIndex = m === e.target ? 0 : -1;
  });
  table.addEventListener('keydown', (e) => {
    const list = marks();
    const i = list.indexOf(document.activeElement);
    if (i < 0) return;
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    let next;
    if (step) next = list[Math.max(0, Math.min(list.length - 1, i + step))];
    else if (e.key === 'Home') next = list[0];
    else if (e.key === 'End') next = list[list.length - 1];
    if (!next) return;
    e.preventDefault();
    next.focus();
  });

  if (CH.motionOK()) {
    all.forEach((m, i) => m.style.setProperty('--i', Math.round((i / Math.max(1, all.length - 1)) * Math.min(all.length - 1, 10))));
    table.classList.add('is-armed');
    CH.inView(table, () => table.classList.add('is-seen'), { threshold: 0.15 });
  }
});
