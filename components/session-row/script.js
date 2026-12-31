/* Session rows.
   Sidebar (.ch-session-list--nav): the column is one tab stop; ↑ ↓ between rows, → to the row's ⋯ and ← back, the
   menu key or Shift+F10 (or a right click) opens the row's menu, F2 renames the current session in place. A menu item
   marked data-ch-session-rename renames its own row. The task toggle opens and closes a conversation's tasks.
   Page (.ch-session-pin): the pin button toggles aria-pressed. Renaming sends ch-session-rename (detail.title). */
(() => {
  const menuKey = (e) => e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey);

  const rename = (row) => {
    const link = row?.querySelector(':scope > .ch-session-link');
    if (!link || row.classList.contains('is-renaming')) return;
    const title = link.querySelector('.ch-session-title');
    const input = document.createElement('input');
    input.className = 'ch-session-rename';
    input.value = title.textContent.trim();
    input.setAttribute('aria-label', '重命名会话');
    row.classList.add('is-renaming');
    link.hidden = true;
    link.before(input);
    input.focus();
    input.select();
    // A long title is read from its start: selecting it left the field scrolled to its end.
    input.scrollLeft = 0;
    let done = false;
    const finish = (save) => {
      if (done) return;
      done = true;
      const value = input.value.trim();
      if (save && value && value !== title.textContent.trim()) {
        title.textContent = value;
        row.dispatchEvent(new CustomEvent('ch-session-rename', { bubbles: true, detail: { title: value } }));
      }
      input.remove();
      link.hidden = false;
      row.classList.remove('is-renaming');
      link.focus();
    };
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') { e.preventDefault(); finish(true); }
      else if (e.key === 'Escape') { e.preventDefault(); finish(false); }
    });
    input.addEventListener('blur', () => finish(true));
  };
  CH.renameSession = rename;

  const openMenu = (row) => {
    const more = row.querySelector(':scope > .ch-session-more');
    const menu = more && document.getElementById(more.getAttribute('commandfor'));
    if (!menu || menu.matches(':popover-open')) return;
    more.focus();
    more.click();
  };

  CH.init('.ch-session-list--nav', (list) => {
    const links = () => [...list.querySelectorAll('.ch-session-link')].filter((l) => !l.hidden && l.offsetParent !== null);
    const rove = (to) => { for (const l of list.querySelectorAll('.ch-session-link')) l.tabIndex = l === to ? 0 : -1; };
    for (const b of list.querySelectorAll('.ch-session-more')) b.tabIndex = -1;
    rove(list.querySelector('.ch-session-link[aria-current]') || links()[0]);

    list.addEventListener('focusin', (e) => { const l = e.target.closest('.ch-session-link'); if (l) rove(l); });
    list.addEventListener('keydown', (e) => {
      const row = e.target.closest('.ch-session--nav');
      if (!row || e.altKey || e.metaKey || e.ctrlKey || e.target.closest('[popover]')) return;
      const link = e.target.closest('.ch-session-link');
      const more = e.target.closest('.ch-session-more');
      if (menuKey(e)) { e.preventDefault(); openMenu(row); return; }
      if (e.shiftKey) return;
      if (link && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        const all = links();
        const next = all[all.indexOf(link) + (e.key === 'ArrowDown' ? 1 : -1)];
        if (next) { e.preventDefault(); next.focus(); }
      } else if (link && e.key === 'ArrowRight') {
        e.preventDefault();
        row.querySelector(':scope > .ch-session-more')?.focus();
      } else if (more && e.key === 'ArrowLeft') {
        e.preventDefault();
        row.querySelector(':scope > .ch-session-link')?.focus();
      }
    });
    list.addEventListener('contextmenu', (e) => {
      const row = e.target.closest('.ch-session--nav');
      if (!row || e.target.closest('[popover], .ch-session-rename')) return;
      e.preventDefault();
      openMenu(row);
    });
    list.addEventListener('click', (e) => {
      const item = e.target.closest('[data-ch-session-rename]');
      if (item) { const row = item.closest('.ch-session--nav'); setTimeout(() => rename(row), 0); return; }
      const toggle = e.target.closest('.ch-session-tasks-toggle');
      if (!toggle) return;
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      const group = document.getElementById(toggle.getAttribute('aria-controls'));
      if (group) group.hidden = !open;
    });
  });

  /* F2 renames the session that is open, wherever the focus is, unless a dialog is up or a rename is under way. */
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'F2' || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    if (document.querySelector('dialog[open]') || e.target.closest?.('.ch-session-rename')) return;
    const link = document.querySelector('.ch-session-list--nav .ch-session-link[aria-current]');
    if (!link) return;
    e.preventDefault();
    rename(link.closest('.ch-session--nav'));
  });

  /* The page's pin button: pressed when the session is pinned. */
  document.addEventListener('click', (e) => {
    const pin = e.target.closest?.('.ch-session-pin');
    if (!pin) return;
    const on = pin.getAttribute('aria-pressed') !== 'true';
    pin.setAttribute('aria-pressed', String(on));
    pin.dispatchEvent(new CustomEvent('ch-session-pin', { bubbles: true, detail: { pinned: on } }));
  });

  /* The first time a list is seen its rows rise in one after another. */
  CH.init('.ch-session-list', (list) => {
    if (!CH.motionOK()) return;
    [...list.children].forEach((row, i) => row.style.setProperty('--i', Math.min(i, 9)));
    list.classList.add('is-armed');
    CH.inView(list, () => list.classList.add('is-seen'), { threshold: 0.15 });
  });
})();
