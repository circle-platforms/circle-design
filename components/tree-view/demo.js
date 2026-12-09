/* Demo: the search field over the tree keeps the files whose path holds the words and the folders they are in, all open;
   clearing it brings back what was open before. */
CH.init('[data-g-tree-filter]', (box) => {
  const search = box.querySelector('.ch-search');
  const tree = box.querySelector('.ch-tree');
  const none = box.querySelector('[data-g-tree-none]');
  const items = [...tree.querySelectorAll('[role="treeitem"]')];
  const folder = (it) => it.hasAttribute('aria-expanded');
  const parentOf = (it) => it.parentElement?.closest('[role="treeitem"]');
  const name = (it) => it.querySelector(':scope > .ch-tree-row > .ch-tree-name').textContent.trim();
  const path = (it) => { const parts = []; for (let p = it; p; p = parentOf(p)) parts.unshift(name(p)); return parts.join('/'); };
  let before = null;
  search.addEventListener('ch-search', (e) => {
    const query = e.detail.query;
    const needle = query.toLocaleLowerCase();
    if (!needle) {
      for (const it of items) it.hidden = false;
      if (before) for (const [it, open] of before) it.setAttribute('aria-expanded', open);
      before = null;
      none.hidden = true;
      CH.searchDone(search, 0, '');
      return;
    }
    before ??= new Map(items.filter(folder).map((it) => [it, it.getAttribute('aria-expanded')]));
    const keep = new Set();
    let found = 0;
    for (const it of items) if (!folder(it) && path(it).toLocaleLowerCase().includes(needle)) {
      found++;
      for (let p = it; p; p = parentOf(p)) keep.add(p);
    }
    for (const it of items) {
      it.hidden = !keep.has(it);
      if (folder(it) && keep.has(it)) it.setAttribute('aria-expanded', 'true');
    }
    none.hidden = found > 0;
    CH.searchDone(search, found, query);
  });
});

/* Demo: in the console's column a click on a folder makes it the current one. */
CH.init('[data-g-tree-links]', (nav) => {
  nav.addEventListener('click', (e) => {
    const link = e.target.closest('.ch-tree-nest a');
    if (!link) return;
    e.preventDefault();
    for (const a of nav.querySelectorAll('.ch-tree-nest a[aria-current]')) a.removeAttribute('aria-current');
    link.setAttribute('aria-current', 'page');
  });
});
