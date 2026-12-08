/* Menus: commands in a popover="auto", opened by a commandfor button (or at a point, for context menus).
   Native focusgroup="menu" gives the roles and the roving tab stop where it exists; elsewhere this adds them.
   Keys: ↑ ↓ Home End move, → opens a submenu, ← and Esc close one level, Tab leaves, Enter / Space act. */
(() => {
  const MENU = '.ch-menu[data-ch-menu]';
  const nativeGroup = 'focusgroup' in HTMLElement.prototype || 'focusGroup' in HTMLElement.prototype;
  const enterOnOpen = new WeakMap();
  const isOpen = (m) => m.matches(':popover-open');
  const listOf = (menu) => menu.querySelector(':scope > .ch-menu-list') || menu;
  const own = (menu) => [...menu.querySelectorAll('.ch-menu-item')].filter((i) => i.closest('.ch-menu') === menu);
  const usable = (menu) => own(menu).filter((i) => !i.disabled && i.getAttribute('aria-disabled') !== 'true');
  const parentMenu = (menu) => menu.parentElement?.closest(MENU) || null;
  const rootOf = (menu) => { let m = menu; while (parentMenu(m)) m = parentMenu(m); return m; };
  const triggerOf = (menu) => menu._chTrigger || (menu.id && document.querySelector(`[commandfor="${CSS.escape(menu.id)}"]`)) || null;
  const label = (item) => (item.querySelector('.ch-menu-label')?.textContent || item.textContent).replace(/\s+/g, ' ').trim();
  let viaKey = false;
  let previewTimer;

  const setup = (menu) => {
    const list = listOf(menu);
    const trigger = triggerOf(menu);
    if (!nativeGroup) {
      list.setAttribute('role', 'menu');
      for (const item of own(menu)) {
        if (!item.hasAttribute('role')) item.setAttribute('role', 'menuitem');
        item.tabIndex = -1;
      }
    }
    if (trigger) {
      if (!list.hasAttribute('aria-labelledby') && !list.hasAttribute('aria-label') && trigger.id) list.setAttribute('aria-labelledby', trigger.id);
      trigger.setAttribute('aria-haspopup', 'menu');
      if (!trigger.hasAttribute('aria-expanded')) trigger.setAttribute('aria-expanded', 'false');
    }
    for (const hr of menu.querySelectorAll('.ch-menu-sep')) hr.setAttribute('aria-hidden', 'true');

    menu.addEventListener('keydown', (e) => onKey(e, menu));
    menu.addEventListener('pointermove', (e) => {
      const item = e.target.closest('.ch-menu-item');
      if (!item || item.closest('.ch-menu') !== menu || item === document.activeElement) return;
      if (item.disabled || item.getAttribute('aria-disabled') === 'true') return;
      viaKey = false;
      item.focus({ focusVisible: false });
    });
    menu.addEventListener('focusin', (e) => {
      const item = e.target.closest('.ch-menu-item');
      if (!item || item.closest('.ch-menu') !== menu) return;
      CH.glide?.(listOf(menu)).to(item);
      clearTimeout(previewTimer);
      // Moving to another item closes the submenu it does not own; a pointer gets a moment to reach the open one.
      const subs = [...menu.querySelectorAll('.ch-menu[popover]')].filter((s) => parentMenu(s) === menu && isOpen(s) && s.id !== item.getAttribute('commandfor'));
      if (subs.length) previewTimer = setTimeout(() => { for (const s of subs) if (!s.matches(':hover') && !s.contains(document.activeElement)) s.hidePopover(); }, viaKey ? 0 : 240);
      // Focus on an item that opens a submenu shows the submenu without entering it.
      if (item.getAttribute('aria-haspopup') === 'menu') {
        const sub = document.getElementById(item.getAttribute('commandfor'));
        if (sub && !isOpen(sub)) previewTimer = setTimeout(() => { if (document.activeElement === item && !isOpen(sub)) openSub(sub, item, false); }, viaKey ? 0 : 160);
      }
    });
    menu.addEventListener('click', (e) => onClick(e, menu));
  };

  const openSub = (sub, item, enter) => {
    if (enter) enterOnOpen.set(sub, 'first');
    sub._chTrigger = item;
    try { sub.showPopover({ source: item }); } catch { sub.showPopover(); }
    if (!CH.anchorSupported) CH.place(item, sub, { placement: 'right-start', gap: 2 });
  };

  /* Close one level and hand focus back to whatever opened it. */
  const closeLevel = (menu) => {
    const back = triggerOf(menu) || menu._chReturn;
    back?.focus({ focusVisible: viaKey });
    if (isOpen(menu)) menu.hidePopover();
  };
  CH.closeMenu = (menu, { focusTrigger = true } = {}) => {
    const root = rootOf(menu);
    const back = triggerOf(root) || root._chReturn;
    if (focusTrigger) back?.focus({ focusVisible: viaKey });
    if (isOpen(root)) root.hidePopover();
  };

  const move = (menu, from, step) => {
    const list = usable(menu);
    if (!list.length) return;
    const i = list.indexOf(from);
    const next = step === 'first' ? list[0] : step === 'last' ? list.at(-1) : list[(i + step + list.length) % list.length];
    next.focus({ focusVisible: true });
  };

  function onKey(e, menu) {
    const item = e.target.closest('.ch-menu-item');
    if (!item || item.closest('.ch-menu') !== menu) return;
    viaKey = true;
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); move(menu, item, 1); break;
      case 'ArrowUp': e.preventDefault(); move(menu, item, -1); break;
      case 'Home': e.preventDefault(); move(menu, item, 'first'); break;
      case 'End': e.preventDefault(); move(menu, item, 'last'); break;
      case 'ArrowRight': {
        if (item.getAttribute('aria-haspopup') !== 'menu') break;
        e.preventDefault();
        const sub = document.getElementById(item.getAttribute('commandfor'));
        if (!sub) break;
        if (isOpen(sub)) move(sub, null, 'first'); else openSub(sub, item, true);
        break;
      }
      case 'ArrowLeft':
        if (!parentMenu(menu)) break;
        e.preventDefault(); e.stopPropagation();
        closeLevel(menu);
        break;
      case 'Escape':
        e.preventDefault(); e.stopPropagation();
        closeLevel(menu);
        break;
      case 'Tab':
        // Leave the whole menu system from the trigger's place in the tab order.
        CH.closeMenu(menu);
        break;
      case ' ':
        menu._chSpace = true;
        break;
      case 'Enter':
        menu._chSpace = false;
        break;
    }
  }

  function onClick(e, menu) {
    const item = e.target.closest('.ch-menu-item');
    if (!item || item.closest('.ch-menu') !== menu) return;
    if (item.disabled || item.getAttribute('aria-disabled') === 'true') { e.preventDefault(); return; }
    if (item.getAttribute('aria-haspopup') === 'menu') return;
    const fromSpace = menu._chSpace && e.detail === 0;
    menu._chSpace = false;
    if (e.detail > 0) viaKey = false;
    const role = item.getAttribute('role');
    const checkable = item.hasAttribute('aria-checked');
    if (checkable && role === 'menuitemradio') {
      const group = item.closest('[role="group"], .ch-menu-group') || listOf(menu);
      for (const r of group.querySelectorAll('[role="menuitemradio"]')) if (r.closest('.ch-menu') === menu) r.setAttribute('aria-checked', String(r === item));
    } else if (checkable) {
      item.setAttribute('aria-checked', String(item.getAttribute('aria-checked') !== 'true'));
    }
    const root = rootOf(menu);
    root.dispatchEvent(new CustomEvent('ch-select', { bubbles: true, detail: { item, value: item.dataset.value ?? label(item), label: label(item), checked: checkable ? item.getAttribute('aria-checked') === 'true' : undefined } }));
    if (checkable && fromSpace && role !== 'menuitemradio') return;
    // Let a changed check be seen before the menu goes.
    if (checkable) setTimeout(() => CH.closeMenu(menu), 300); else CH.closeMenu(menu);
  }

  /* The trigger: Enter / Space / ↓ open and enter the menu; a pointer opens it and stays on the trigger. */
  document.addEventListener('keydown', (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement) || t.closest('.ch-menu')) return;
    const id = t.getAttribute('commandfor');
    const menu = id && document.getElementById(id);
    if (!menu?.matches(MENU)) return;
    viaKey = true;
    if ((e.key === 'Enter' || e.key === ' ') && !isOpen(menu)) enterOnOpen.set(menu, 'first');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const where = e.key === 'ArrowUp' ? 'last' : 'first';
      if (!isOpen(menu)) t.click();
      if (isOpen(menu)) move(menu, null, where); else enterOnOpen.set(menu, where);
    }
  });
  document.addEventListener('pointerdown', () => { viaKey = false; }, true);

  /* toggle does not bubble: listen in the capture phase. aria-expanded follows the popover, whoever closed it. */
  document.addEventListener('toggle', (e) => {
    const menu = e.target;
    if (!(menu instanceof HTMLElement) || !menu.matches(MENU)) return;
    const trigger = triggerOf(menu);
    const open = e.newState === 'open';
    trigger?.setAttribute('aria-expanded', String(open));
    if (open) {
      if (!CH.anchorSupported && trigger && !menu._chAt) CH.place(trigger, menu, { placement: parentMenu(menu) ? 'right-start' : 'bottom-start' });
      const where = enterOnOpen.get(menu);
      enterOnOpen.delete(menu);
      if (where && !menu.contains(document.activeElement)) move(menu, null, where);
    } else {
      menu._chAt = null;
      listOf(menu)._chGlide?.hide();
      if (parentMenu(menu)) menu._chTrigger = null;
      for (const sub of menu.querySelectorAll('.ch-menu[popover]')) if (isOpen(sub)) sub.hidePopover();
    }
  }, true);

  /* Focus that lands outside an open menu closes it. */
  document.addEventListener('focusin', (e) => {
    for (const menu of document.querySelectorAll(`${MENU}:popover-open`)) {
      if (parentMenu(menu)) continue;
      const trigger = triggerOf(menu);
      if (!menu.contains(e.target) && e.target !== trigger) menu.hidePopover();
    }
  });

  /* Open a menu at a point (context menus) or from a keyboard shortcut. */
  CH.openMenuAt = (menu, point, { returnTo = document.activeElement, enter = false } = {}) => {
    menu._chReturn = returnTo;
    menu._chAt = point;
    if (enter) enterOnOpen.set(menu, 'first');
    if (isOpen(menu)) menu.hidePopover();
    menu.showPopover();
    CH.place(point, menu, { placement: 'bottom-start', gap: 2 });
  };

  CH.init(MENU, setup);
})();
