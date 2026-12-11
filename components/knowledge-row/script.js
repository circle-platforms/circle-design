/* A list of entries: one selected row, ↑ ↓ between titles, selection told to the page through ch-select. */
CH.init('.ch-entries[data-ch-entries]', (list) => {
  const titles = () => [...list.querySelectorAll('.ch-entry-title')];
  const select = (row) => {
    for (const r of list.querySelectorAll('.ch-entry.is-selected')) {
      r.classList.remove('is-selected');
      r.querySelector('.ch-entry-title')?.removeAttribute('aria-current');
    }
    row.classList.add('is-selected');
    row.querySelector('.ch-entry-title')?.setAttribute('aria-current', 'true');
    list.dispatchEvent(new CustomEvent('ch-select', { bubbles: true, detail: { row } }));
  };
  list.addEventListener('click', (e) => {
    const row = e.target.closest('.ch-entry');
    if (!row || e.target.closest('.ch-entry-actions, .ch-entry-meta a')) return;
    if (e.target.closest('.ch-entry-title')) e.preventDefault();
    select(row);
  });
  list.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const all = titles();
    const i = all.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    all[Math.max(0, Math.min(all.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))].focus();
  });
});

/* The workbench's list is a listbox of option buttons with one tab stop: a click or ↑ ↓ selects an entry (aria-selected),
   Enter opens it; selection is told to the page through ch-select, as for the list above. */
CH.init('.ch-entries[role="listbox"]', (list) => {
  const rows = () => [...list.querySelectorAll('.ch-entry[role="option"]')].filter((r) => !r.hidden);
  const select = (row, focus) => {
    for (const r of rows()) {
      r.setAttribute('aria-selected', String(r === row));
      r.tabIndex = r === row ? 0 : -1;
    }
    if (focus) row.focus();
    list.dispatchEvent(new CustomEvent('ch-select', { bubbles: true, detail: { row } }));
  };
  list.addEventListener('click', (e) => {
    const row = e.target.closest('.ch-entry[role="option"]');
    if (row && list.contains(row)) select(row, false);
  });
  list.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const all = rows();
    const i = all.indexOf(e.target.closest('.ch-entry[role="option"]'));
    if (i < 0) return;
    e.preventDefault();
    select(all[Math.max(0, Math.min(all.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))], true);
  });
});

/* An entry that changed under us: flash the row once; the caller swaps the words. */
CH.flashEntry = (row) => {
  row.classList.remove('ch-m-flash');
  void row.offsetWidth;
  row.classList.add('ch-m-flash');
};
