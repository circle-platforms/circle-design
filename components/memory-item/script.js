/* The memory list is a listbox with one tab stop: ↑ ↓ select the row above or below, Enter or a click opens it.
   Opening is a "ch-memory-open" event (detail.id is the row's data-id); the page shows the detail. */
CH.init('.ch-memories[role="listbox"]', (list) => {
  const all = () => [...list.querySelectorAll('.ch-memory[role="option"]')];
  const rows = () => all().filter((r) => !r.hidden);
  const roving = () => {
    const shown = rows();
    const on = shown.find((r) => r.getAttribute('aria-selected') === 'true') || shown[0];
    for (const r of all()) r.tabIndex = r === on ? 0 : -1;
  };
  const select = (row, focus) => {
    for (const r of all()) r.setAttribute('aria-selected', String(r === row));
    roving();
    if (focus) row.focus();
  };
  const open = (row) => {
    select(row, false);
    list.dispatchEvent(new CustomEvent('ch-memory-open', { bubbles: true, detail: { id: row.dataset.id, title: row.querySelector('.ch-memory-title')?.textContent.trim() } }));
  };
  list.addEventListener('click', (e) => {
    const row = e.target.closest('.ch-memory[role="option"]');
    if (row && list.contains(row)) open(row);
  });
  list.addEventListener('keydown', (e) => {
    const row = e.target.closest('.ch-memory[role="option"]');
    if (!row) return;
    const shown = rows();
    const i = shown.indexOf(row);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      select(shown[Math.max(0, Math.min(shown.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))], true);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      open(row);
    }
  });
  new MutationObserver(roving).observe(list, { subtree: true, attributeFilter: ['hidden'] });
  roving();
});
