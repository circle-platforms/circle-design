/* Tree: the tree itself is the one tab stop and aria-activedescendant names the current item. Arrow keys move over
   the items that can be seen, PageUp / PageDown by a screenful, a letter jumps to the next name that starts with it.
   Enter, Space or a click opens a file (ch-change, detail.value is its path) or opens and closes a folder. */
(() => {
  let trees = 0;
  CH.init('.ch-tree[role="tree"]', (tree) => {
    const n = ++trees;
    const items = () => [...tree.querySelectorAll('[role="treeitem"]')];
    const groupOf = (it) => it.querySelector(':scope > [role="group"]');
    const parentOf = (it) => it.parentElement?.closest('[role="treeitem"]');
    const nameOf = (it) => it.querySelector(':scope > .ch-tree-row > .ch-tree-name')?.textContent.trim() ?? '';
    const pathOf = (it) => {
      if (it.dataset.path) return it.dataset.path;
      const parts = [];
      for (let p = it; p; p = parentOf(p)) parts.unshift(nameOf(p));
      return parts.join('/');
    };
    const shown = (it) => {
      if (it.hidden) return false;
      for (let p = parentOf(it); p; p = parentOf(p)) if (p.hidden || p.getAttribute('aria-expanded') === 'false') return false;
      return true;
    };
    const visible = () => items().filter(shown);

    // Ids for aria-activedescendant, levels from nesting when the markup did not say, the full path on hover.
    items().forEach((it, i) => {
      if (!it.id) it.id = `ch-tree-${n}-${i}`;
      if (!it.hasAttribute('aria-level')) {
        let lvl = 1;
        for (let p = parentOf(it); p; p = parentOf(p)) lvl++;
        it.setAttribute('aria-level', String(lvl));
      }
      const row = it.querySelector(':scope > .ch-tree-row');
      if (row && !row.title) row.title = pathOf(it);
    });
    if (!tree.hasAttribute('tabindex')) tree.tabIndex = 0;

    let active = null;
    const setActive = (it, scroll = true) => {
      if (!it) return;
      active?.classList.remove('is-active');
      active = it;
      it.classList.add('is-active');
      tree.setAttribute('aria-activedescendant', it.id);
      if (scroll) it.querySelector(':scope > .ch-tree-row')?.scrollIntoView({ block: 'nearest' });
    };
    const toggle = (it, open) => {
      if (groupOf(it)) it.setAttribute('aria-expanded', String(open ?? it.getAttribute('aria-expanded') !== 'true'));
    };
    const openFile = (it) => {
      for (const x of items()) if (!groupOf(x)) x.setAttribute('aria-selected', String(x === it));
      tree.dispatchEvent(new CustomEvent('ch-change', { bubbles: true, detail: { value: pathOf(it) } }));
    };
    const activate = (it) => (groupOf(it) ? toggle(it) : openFile(it));

    setActive(items().find((it) => it.getAttribute('aria-selected') === 'true' && shown(it)) || visible()[0], false);
    // A folder closing or a filter hiding the current item hands the place to the nearest item still shown.
    new MutationObserver(() => {
      if (active && shown(active)) return;
      let p = active && parentOf(active);
      while (p && !shown(p)) p = parentOf(p);
      setActive(p || visible()[0], false);
    }).observe(tree, { subtree: true, attributeFilter: ['aria-expanded', 'hidden'] });

    tree.addEventListener('click', (e) => {
      const row = e.target.closest('.ch-tree-row');
      if (!row || !tree.contains(row)) return;
      const it = row.parentElement;
      tree.focus({ preventScroll: true });
      setActive(it, false);
      activate(it);
    });

    const screenful = () => Math.max(1, Math.floor(tree.clientHeight / (active?.firstElementChild?.offsetHeight || 30)));
    tree.addEventListener('keydown', (e) => {
      if (e.target !== tree || e.altKey || e.metaKey || e.ctrlKey) return;
      const list = visible();
      if (!list.length) return;
      const i = Math.max(0, list.indexOf(active));
      const it = list[i];
      const move = (to) => setActive(list[Math.max(0, Math.min(list.length - 1, to))]);
      const open = it.getAttribute('aria-expanded');
      if (e.key === 'ArrowDown') move(i + 1);
      else if (e.key === 'ArrowUp') move(i - 1);
      else if (e.key === 'Home') move(0);
      else if (e.key === 'End') move(list.length - 1);
      else if (e.key === 'PageDown') move(i + screenful());
      else if (e.key === 'PageUp') move(i - screenful());
      else if (e.key === 'ArrowRight') {
        if (open === 'false') toggle(it, true);
        else if (open === 'true' && list[i + 1] && parentOf(list[i + 1]) === it) move(i + 1);
      } else if (e.key === 'ArrowLeft') {
        if (open === 'true') toggle(it, false);
        else if (parentOf(it)) setActive(parentOf(it));
      } else if (e.key === 'Enter' || e.key === ' ') activate(it);
      else if (e.key.length === 1) {
        const key = e.key.toLocaleLowerCase();
        const next = [...list.slice(i + 1), ...list.slice(0, i + 1)].find((x) => nameOf(x).toLocaleLowerCase().startsWith(key));
        if (next) setActive(next);
      } else return;
      e.preventDefault();
    });
  });
})();
