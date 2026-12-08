/* Tree: one tab stop, arrow keys over the items you can see, Enter selects, clicks toggle folders. */
CH.init('.ch-tree[role="tree"]', (tree) => {
  const items = () => [...tree.querySelectorAll('[role="treeitem"]')];
  const groupOf = (item) => item.querySelector(':scope > [role="group"]');
  const parentOf = (item) => item.parentElement?.closest('[role="treeitem"]');
  const visible = () => items().filter((it) => {
    for (let p = parentOf(it); p; p = parentOf(p)) if (p.getAttribute('aria-expanded') === 'false') return false;
    return true;
  });

  // Levels from nesting, when the markup did not say.
  for (const it of items()) {
    if (!it.hasAttribute('aria-level')) {
      let lvl = 1;
      for (let p = parentOf(it); p; p = parentOf(p)) lvl++;
      it.setAttribute('aria-level', String(lvl));
    }
  }

  const focusItem = (it) => {
    if (!it) return;
    for (const x of items()) x.tabIndex = x === it ? 0 : -1;
    it.focus();
    it.querySelector(':scope > .ch-tree-row')?.scrollIntoView({ block: 'nearest' });
  };
  const toggle = (it, open) => {
    if (!groupOf(it)) return;
    it.setAttribute('aria-expanded', String(open ?? it.getAttribute('aria-expanded') !== 'true'));
  };
  const select = (it) => {
    for (const x of items()) if (x.hasAttribute('aria-selected')) x.setAttribute('aria-selected', String(x === it));
    if (!it.hasAttribute('aria-selected')) it.setAttribute('aria-selected', 'true');
    tree.dispatchEvent(new CustomEvent('ch-change', { bubbles: true, detail: { value: it.dataset.value ?? it.querySelector('.ch-tree-name')?.textContent.trim() } }));
  };

  const start = items().find((it) => it.getAttribute('aria-selected') === 'true') || visible()[0];
  for (const it of items()) it.tabIndex = it === start ? 0 : -1;

  tree.addEventListener('click', (e) => {
    const row = e.target.closest('.ch-tree-row');
    if (!row || !tree.contains(row)) return;
    const it = row.parentElement;
    if (groupOf(it)) toggle(it);
    else select(it);
    for (const x of items()) x.tabIndex = x === it ? 0 : -1;
    it.focus({ preventScroll: true });
  });

  tree.addEventListener('keydown', (e) => {
    const it = e.target.closest('[role="treeitem"]');
    if (!it || !tree.contains(it)) return;
    const list = visible();
    const i = list.indexOf(it);
    const open = it.getAttribute('aria-expanded');
    let handled = true;
    switch (e.key) {
      case 'ArrowDown': focusItem(list[i + 1]); break;
      case 'ArrowUp': focusItem(list[i - 1]); break;
      case 'Home': focusItem(list[0]); break;
      case 'End': focusItem(list[list.length - 1]); break;
      case 'ArrowRight':
        if (open === 'false') toggle(it, true);
        else if (open === 'true') focusItem(groupOf(it).querySelector('[role="treeitem"]'));
        break;
      case 'ArrowLeft':
        if (open === 'true') toggle(it, false);
        else focusItem(parentOf(it));
        break;
      case 'Enter':
      case ' ':
        if (groupOf(it)) toggle(it); else select(it);
        break;
      default: handled = false;
    }
    if (handled) e.preventDefault();
  });
});
