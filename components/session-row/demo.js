/* Demo: every ⋯ gets its own copy of the session menu, written for its row: pinned or not, archived or not, the reason
   archiving is unavailable, and in the sidebar the F2 rename. */
CH.init('[data-g-session-menus]', (box) => {
  const tpl = box.querySelector('template[data-g-session-menu]');
  for (const more of box.querySelectorAll('.ch-session-more')) {
    const row = more.closest('.ch-session');
    const menu = tpl.content.firstElementChild.cloneNode(true);
    menu.id = CH.uid('g-session-menu');
    const set = (key, text) => { const label = menu.querySelector(`[data-g-item="${key}"] .ch-menu-label`); if (label) label.textContent = text; };
    if (row.hasAttribute('data-g-pinned')) set('pin', '取消置顶会话');
    if (row.hasAttribute('data-g-archived')) set('archive', '恢复会话');
    const reason = row.dataset.gReason;
    if (reason) {
      menu.querySelector('[data-g-item="archive"]').setAttribute('aria-disabled', 'true');
      const note = menu.querySelector('.ch-session-reason');
      note.textContent = reason;
      note.hidden = false;
    }
    const rename = menu.querySelector('[data-g-item="rename"]');
    if (rename && row.hasAttribute('data-g-f2')) rename.setAttribute('data-ch-session-rename', '');
    more.setAttribute('commandfor', menu.id);
    more.setAttribute('command', 'toggle-popover');
    /* The ⋯ says whether its menu is open, as a product's trigger does: it stays shown and pressed while it is. */
    more.setAttribute('aria-haspopup', 'menu');
    more.setAttribute('aria-expanded', 'false');
    menu.addEventListener('toggle', (e) => more.setAttribute('aria-expanded', String(e.newState === 'open')));
    more.after(menu);
  }
  /* Icon buttons on the page say what they do on hover, as the workbench's do. */
  for (const btn of box.querySelectorAll('.ch-session-actions > .ch-icon-btn[aria-label]')) {
    const hint = document.createElement('div');
    hint.id = CH.uid('g-session-tip');
    hint.setAttribute('popover', 'hint');
    hint.className = 'ch-tooltip';
    hint.textContent = btn.getAttribute('aria-label');
    btn.setAttribute('interestfor', hint.id);
    btn.after(hint);
  }
  CH.scan(box);
  CH.wireHints?.(box);
});

/* Demo: the 会话 page's search and its two switches decide which rows show. */
CH.init('[data-g-session-page]', (box) => {
  const input = box.querySelector('.ch-search input');
  const all = box.querySelector('[data-g-session-all]');
  const archived = box.querySelector('[data-g-session-archived]');
  const search = box.querySelector('.ch-search');
  const apply = () => {
    const q = input.value.trim().toLowerCase();
    let shown = 0;
    for (const row of box.querySelectorAll('.ch-session-list > .ch-session')) {
      const title = row.querySelector('.ch-session-title').textContent.toLowerCase();
      row.hidden = row.hasAttribute('data-g-archived') !== archived.checked || (!all.checked && row.dataset.gWs !== 'here') || (q && !title.includes(q));
      if (!row.hidden) shown++;
    }
    return shown;
  };
  input.addEventListener('input', apply);
  search.addEventListener('ch-search', (e) => CH.searchDone(search, apply(), e.detail.query));
  all.addEventListener('change', apply);
  archived.addEventListener('change', apply);
});
