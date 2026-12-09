/* Demo: fit the terminal-tab menu to the tab (what the workbench offers per tab), move between tabs with ← →,
   go from a session row to its ⋯ with →, and say which item was chosen. */
document.addEventListener('ch-ctx-open', (e) => {
  const { menu, row } = e.detail;
  if (menu.id !== 'cm-term') return;
  const kind = row.dataset.gContextMenuKind;
  const item = (k) => menu.querySelector(`[data-g-context-menu-item="${k}"]`);
  const show = (el, on) => { el.hidden = !on; el.disabled = !on; };
  // Rename only for a shell opened by the person; a command Circle runs cannot be closed while it runs.
  show(item('rename'), kind === 'shell');
  show(item('close'), kind !== 'command');
  const tabs = row.closest('[role="tablist"]')?.querySelectorAll('[role="tab"]').length ?? 0;
  item('others').setAttribute('aria-disabled', String(tabs < 2));
});

document.addEventListener('ch-select', (e) => {
  const menu = e.target;
  if (!menu.classList?.contains('ch-ctxmenu')) return;
  const out = menu.closest('.g-stage-inner')?.querySelector('[data-g-context-menu-out]');
  if (!out) return;
  const row = menu._chRow;
  const target = row?.dataset.ctxTitle || menu.querySelector('[data-ch-ctx-title]')?.textContent || '';
  out.textContent = `已选：${e.detail.label}${target ? ` · ${target}` : ''}`;
  out.classList.remove('ch-m-swap');
  void out.offsetWidth;
  out.classList.add('ch-m-swap');
});

document.addEventListener('keydown', (e) => {
  const tab = e.target.closest?.('.g-context-menu-tabs [role="tab"]');
  if (tab) {
    const all = [...tab.closest('[role="tablist"]').querySelectorAll('[role="tab"]')];
    const i = all.indexOf(tab);
    const to = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: all.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = all[(to + all.length) % all.length];
    for (const t of all) { t.setAttribute('aria-selected', String(t === next)); t.tabIndex = t === next ? 0 : -1; }
    next.focus();
    return;
  }
  const link = e.target.closest?.('[data-g-context-menu-link]');
  if (link && e.key === 'ArrowRight' && !e.altKey && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
    e.preventDefault();
    link.parentElement.querySelector('.g-context-menu-more')?.focus();
  }
  const more = e.target.closest?.('.g-context-menu-more');
  if (more && e.key === 'ArrowLeft' && !e.altKey && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
    e.preventDefault();
    more.parentElement.querySelector('[data-g-context-menu-link]')?.focus();
  }
});

document.addEventListener('click', (e) => {
  const tab = e.target.closest?.('.g-context-menu-tabs [role="tab"]');
  if (!tab) return;
  for (const t of tab.closest('[role="tablist"]').querySelectorAll('[role="tab"]')) { t.setAttribute('aria-selected', String(t === tab)); t.tabIndex = t === tab ? 0 : -1; }
});
