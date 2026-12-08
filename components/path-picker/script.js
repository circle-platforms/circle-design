/* icons: folder folder-open */
/* Path picker: a field-like button showing "a › b", and a popover with a folder tree.
   Tree keys: ↑↓ move, → open or go to the first child, ← close or go to the parent, Home / End,
   Enter / Space pick. Typing in the filter keeps matches and their parents. */
CH.init('[data-ch-pathpick]', (pop) => {
  const trigger = document.querySelector(`[commandfor="${CSS.escape(pop.id)}"]`);
  const tree = pop.querySelector('[role="tree"]');
  const filterInput = pop.querySelector('.ch-pathpick-filter input');
  const empty = pop.querySelector('.ch-pathpick-empty');
  const items = () => [...tree.querySelectorAll('[role="treeitem"]')];
  const visible = () => items().filter((li) => !li.hidden && !li.parentElement.closest('[role="treeitem"][aria-expanded="false"]') && !li.closest('[hidden]'));
  const rowOf = (li) => li.querySelector(':scope > .ch-pathpick-row');
  const pathOf = (li) => { const parts = []; for (let n = li; n; n = n.parentElement.closest('[role="treeitem"]')) parts.unshift(n.dataset.name); return parts; };
  let current = tree.querySelector('[aria-selected="true"]') || items()[0];

  const setIcon = (li) => {
    if (!li.hasAttribute('aria-expanded')) return;
    const icon = rowOf(li).querySelector('.ch-pathpick-icon');
    if (icon) icon.outerHTML = CH.icon(li.getAttribute('aria-expanded') === 'true' ? 'folder-open' : 'folder', 14, 'ch-pathpick-icon');
  };
  const focusItem = (li) => {
    if (!li) return;
    for (const x of items()) x.tabIndex = -1;
    li.tabIndex = 0;
    li.focus({ focusVisible: true });
    current = li;
  };
  const pick = (li) => {
    for (const x of items()) x.setAttribute('aria-selected', String(x === li));
    const parts = pathOf(li);
    const value = trigger?.querySelector('[data-ch-path-value]');
    if (value) { value.textContent = parts.join(' › '); value.classList.remove('ch-m-swap'); void value.offsetWidth; value.classList.add('ch-m-swap'); }
    trigger?.setAttribute('aria-label', `位置：${parts.join(' › ')}`);
    if (pop.matches(':popover-open')) pop.hidePopover();
    pop.dispatchEvent(new CustomEvent('ch-change', { bubbles: true, detail: { path: parts } }));
  };
  const toggle = (li, open) => {
    if (!li.hasAttribute('aria-expanded')) return;
    const was = li.getAttribute('aria-expanded') === 'true';
    const now = open ?? !was;
    li.setAttribute('aria-expanded', String(now));
    setIcon(li);
    // Opening: the children rise in one after another.
    if (now && !was) {
      const group = li.querySelector(':scope > [role="group"]');
      if (group) { group.classList.remove('ch-pathpick-opening'); void group.offsetWidth; group.classList.add('ch-pathpick-opening'); }
    }
  };

  for (const li of items()) { li.tabIndex = li === current ? 0 : -1; setIcon(li); }

  tree.addEventListener('click', (e) => {
    const row = e.target.closest('.ch-pathpick-row');
    if (!row) return;
    const li = row.parentElement;
    if (e.target.closest('.ch-pathpick-twisty')) { toggle(li); focusItem(li); return; }
    pick(li);
  });
  tree.addEventListener('keydown', (e) => {
    const li = e.target.closest('[role="treeitem"]');
    if (!li) return;
    const list = visible();
    const i = list.indexOf(li);
    const expanded = li.getAttribute('aria-expanded');
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); focusItem(list[Math.min(i + 1, list.length - 1)]); break;
      case 'ArrowUp': e.preventDefault(); if (i === 0 && filterInput) filterInput.focus(); else focusItem(list[Math.max(i - 1, 0)]); break;
      case 'Home': e.preventDefault(); focusItem(list[0]); break;
      case 'End': e.preventDefault(); focusItem(list.at(-1)); break;
      case 'ArrowRight':
        e.preventDefault();
        if (expanded === 'false') toggle(li, true);
        else if (expanded === 'true') focusItem(li.querySelector('[role="treeitem"]:not([hidden])'));
        break;
      case 'ArrowLeft': {
        e.preventDefault();
        if (expanded === 'true') toggle(li, false);
        else focusItem(li.parentElement.closest('[role="treeitem"]'));
        break;
      }
      case 'Enter': case ' ': e.preventDefault(); pick(li); break;
    }
  });

  filterInput?.addEventListener('input', () => {
    const q = filterInput.value.trim();
    let n = 0;
    for (const li of items()) {
      const own = li.dataset.name.includes(q) || (li.dataset.search || '').includes(q.toLowerCase());
      li.dataset.match = String(!q || own);
    }
    for (const li of items()) {
      const sub = li.querySelector('[role="treeitem"][data-match="true"]');
      li.hidden = !!q && li.dataset.match !== 'true' && !sub;
      if (q && sub) toggle(li, true);
      const name = rowOf(li).querySelector('.ch-pathpick-name');
      if (CH.highlight) CH.highlight(name, q && li.dataset.match === 'true' ? q : '');
      if (!li.hidden && li.dataset.match === 'true') n++;
    }
    if (empty) { empty.hidden = n > 0; const slot = empty.querySelector('[data-ch-q]'); if (slot) slot.textContent = q; }
  });
  filterInput?.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); focusItem(visible()[0]); } });

  if (trigger && !trigger.hasAttribute('aria-expanded')) trigger.setAttribute('aria-expanded', 'false');
  pop.addEventListener('toggle', (e) => {
    trigger?.setAttribute('aria-expanded', String(e.newState === 'open'));
    if (e.newState !== 'open') return;
    const sel = tree.querySelector('[aria-selected="true"]');
    for (let n = sel?.parentElement.closest('[role="treeitem"]'); n; n = n.parentElement.closest('[role="treeitem"]')) toggle(n, true);
    if (sel) { current = sel; for (const x of items()) x.tabIndex = x === sel ? 0 : -1; rowOf(sel).scrollIntoView({ block: 'nearest' }); }
  });
});
