/* Context menus: data-ch-ctx="<menu id>" on the rows that have one. The menu is a ch-menu[data-ch-menu];
   opening goes through CH.openMenuAt from the dropdown menu, so keys and focus return are the same. */
(() => {
  const HOLD = 500;
  const open = (row, point, enter) => {
    const menu = document.getElementById(row.dataset.chCtx);
    if (!menu || !CH.openMenuAt) return;
    const title = menu.querySelector('[data-ch-ctx-title]');
    if (title) title.textContent = row.dataset.ctxTitle || row.textContent.replace(/\s+/g, ' ').trim();
    if (row.dataset.ctxTitle) menu.querySelector('.ch-menu-list')?.setAttribute('aria-label', `${row.dataset.ctxTitle} 的操作`);
    for (const r of document.querySelectorAll('[data-ctx-open]')) r.removeAttribute('data-ctx-open');
    row.dataset.ctxOpen = '';
    menu._chRow = row;
    CH.openMenuAt(menu, point, { returnTo: row, enter });
  };

  CH.init('[data-ch-ctx]', (row) => {
    row.classList.add('ch-ctxmenu-target');
    row.addEventListener('contextmenu', (e) => {
      if (e.target.closest('input, textarea, [contenteditable]')) return;
      e.preventDefault();
      open(row, { x: e.clientX, y: e.clientY }, false);
    });
    row.addEventListener('keydown', (e) => {
      if (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)) {
        e.preventDefault();
        const r = row.getBoundingClientRect();
        open(row, { x: r.left + 12, y: r.bottom - 2 }, true);
      }
    });
    // Touch: hold for half a second.
    let timer, start;
    row.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      start = { x: e.clientX, y: e.clientY };
      timer = setTimeout(() => open(row, start, false), HOLD);
    });
    const cancel = (e) => { if (!timer) return; if (e.type === 'pointermove' && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 8) return; clearTimeout(timer); timer = null; };
    row.addEventListener('pointermove', cancel);
    row.addEventListener('pointerup', cancel);
    row.addEventListener('pointercancel', cancel);
  });

  /* The row's highlight goes when its menu does. */
  document.addEventListener('toggle', (e) => {
    if (e.newState !== 'closed' || !e.target.classList?.contains('ch-ctxmenu')) return;
    e.target._chRow?.removeAttribute('data-ctx-open');
  }, true);
})();
