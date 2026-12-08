/* Selectable lists: click or ↑ ↓ selects, Enter opens, one Tab stop for the whole list.
   A "ch-select" event (detail.row) tells the page to update the inspector and the address. */
CH.init('.ch-list[data-select]', (list) => {
  const rows = () => [...list.querySelectorAll(':scope > .ch-row')];
  const linkOf = (row) => row.querySelector('.ch-row-title');
  const select = (row, focus) => {
    if (!row) return;
    for (const r of rows()) {
      const on = r === row;
      r.classList.toggle('is-selected', on);
      const a = linkOf(r);
      if (!a) continue;
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      a.tabIndex = on ? 0 : -1;
    }
    place(false);
    if (focus) linkOf(row)?.focus();
    list.dispatchEvent(new CustomEvent('ch-select', { bubbles: true, detail: { row } }));
  };
  const current = () => rows().find((r) => r.classList.contains('is-selected'));
  for (const r of rows()) { const a = linkOf(r); if (a) a.tabIndex = r === (current() || rows()[0]) ? 0 : -1; }

  /* The selection block: measured from the selected row, then it glides. */
  list.classList.add('has-glide');
  const place = (instant) => {
    const row = current();
    list.style.setProperty('--glide-on', row ? '1' : '0');
    if (!row) return;
    list.classList.toggle('is-instant', !!instant);
    list.style.setProperty('--glide-y', `${row.offsetTop}px`);
    list.style.setProperty('--glide-h', `${row.offsetHeight}px`);
    if (instant) requestAnimationFrame(() => list.classList.remove('is-instant'));
  };
  new ResizeObserver(() => place(true)).observe(list);
  place(true);

  list.addEventListener('click', (e) => {
    const row = e.target.closest('.ch-row');
    if (!row || e.target.closest('.ch-row-actions, .ch-row-check, button, input')) return;
    if (e.target.closest('a.ch-row-title') && !e.metaKey && !e.ctrlKey && !e.shiftKey) e.preventDefault();
    select(row, false);
  });
  list.addEventListener('keydown', (e) => {
    if (!e.target.matches('.ch-row-title')) return;
    const all = rows();
    const i = all.indexOf(e.target.closest('.ch-row'));
    const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    select(all[Math.max(0, Math.min(all.length - 1, to))], true);
  });
});

/* Checkable rows: the row shares the selected look while its box is checked. */
document.addEventListener('change', (e) => {
  if (!e.target.matches?.('.ch-row-check')) return;
  e.target.closest('.ch-row')?.classList.toggle('is-checked', e.target.checked);
});
CH.init('.ch-row-check:checked', (box) => box.closest('.ch-row')?.classList.add('is-checked'));
