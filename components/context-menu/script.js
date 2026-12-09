/* Context menus: data-ch-ctx="<menu id>" on the rows that have one. The menu is a ch-menu[data-ch-menu], so its keys
   and focus return are the dropdown menu's. Where the row holds the menu's own button (the ⋯ at the end of a sidebar
   row), the menu opens beside that button, as a click on it would; otherwise it opens at the pointer.
   Before opening, the row gets a ch-ctx-open event (detail: menu, row) so the page can fit the items to that row. */
(() => {
  const HOLD = 500;
  const usable = (menu) => [...menu.querySelectorAll('.ch-menu-item')].filter((i) => i.closest('.ch-menu') === menu && !i.hidden && !i.disabled && i.getAttribute('aria-disabled') !== 'true');

  const open = (row, point, enter) => {
    const menu = document.getElementById(row.dataset.chCtx);
    if (!menu || !CH.openMenuAt) return;
    row.dispatchEvent(new CustomEvent('ch-ctx-open', { bubbles: true, detail: { menu, row } }));
    const name = row.dataset.ctxTitle || row.textContent.replace(/\s+/g, ' ').trim();
    const title = menu.querySelector('[data-ch-ctx-title]');
    if (title) title.textContent = name;
    menu.querySelector('.ch-menu-list')?.setAttribute('aria-label', row.dataset.ctxLabel || name);
    for (const r of document.querySelectorAll('[data-ctx-open]')) r.removeAttribute('data-ctx-open');
    row.dataset.ctxOpen = '';
    menu._chRow = row;
    const own = row.querySelector(`[commandfor="${CSS.escape(menu.id)}"]`);
    if (own) {
      if (menu.matches(':popover-open')) menu.hidePopover();
      CH.showPopover(menu, own);
      if (enter) usable(menu)[0]?.focus({ focusVisible: true });
      return;
    }
    CH.openMenuAt(menu, point, { returnTo: row, enter });
  };

  CH.init('[data-ch-ctx]', (row) => {
    row.classList.add('ch-ctxmenu-target');
    row.addEventListener('contextmenu', (e) => {
      if (e.target.closest('.ch-menu')) { e.preventDefault(); return; }
      if (e.target.closest('input, textarea, [contenteditable]')) return;
      e.preventDefault();
      open(row, { x: e.clientX, y: e.clientY }, false);
    });
    row.addEventListener('keydown', (e) => {
      if (e.target.closest('.ch-menu')) return;
      // Opened by the pointer, the menu leaves focus on the row: ↓ (or ↑) goes into it.
      const menu = document.getElementById(row.dataset.chCtx);
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && menu?._chRow === row && menu.matches(':popover-open')) {
        const items = usable(menu);
        if (!items.length) return;
        e.preventDefault();
        e.stopPropagation();
        (e.key === 'ArrowDown' ? items[0] : items.at(-1)).focus({ focusVisible: true });
        return;
      }
      if (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)) {
        e.preventDefault();
        const r = row.getBoundingClientRect();
        open(row, { x: r.left + 12, y: r.bottom - 2 }, true);
      }
    });
    // Touch: hold for half a second.
    let timer, start;
    row.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch' || e.target.closest('.ch-menu')) return;
      start = { x: e.clientX, y: e.clientY };
      timer = setTimeout(() => open(row, start, false), HOLD);
    });
    const cancel = (e) => { if (!timer) return; if (e.type === 'pointermove' && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 8) return; clearTimeout(timer); timer = null; };
    row.addEventListener('pointermove', cancel);
    row.addEventListener('pointerup', cancel);
    row.addEventListener('pointercancel', cancel);
  });

  document.addEventListener('toggle', (e) => {
    const menu = e.target;
    if (!(menu instanceof HTMLElement) || !menu.classList.contains('ch-ctxmenu')) return;
    // The row's highlight goes when its menu does.
    if (e.newState === 'closed') { menu._chRow?.removeAttribute('data-ctx-open'); return; }
    // Without anchor positioning, a menu beside its button keeps the side it asks for (data-placement).
    if (CH.anchorSupported || menu._chAt || !menu.dataset.placement) return;
    const trigger = document.querySelector(`[commandfor="${CSS.escape(menu.id)}"]`);
    if (trigger) CH.place(trigger, menu, { placement: menu.dataset.placement, gap: 4 });
  }, true);
})();
