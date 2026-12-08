/* Agent tree: the WAI-ARIA tree pattern with one roving tab stop. */
/* Run fn when el is first seen; if the page is not being drawn at all (a background tab), run it anyway. */
const seen = (el, fn) => {
  let done = false;
  const go = () => { if (!done) { done = true; fn(); } };
  CH.inView(el, go);
  let drawn = false;
  requestAnimationFrame(() => { drawn = true; });
  setTimeout(() => { if (!drawn) go(); }, 1200);
};
CH.init('.ch-agents', (tree) => {
  const items = () => [...tree.querySelectorAll('[role="treeitem"]')].filter((n) => !n.parentElement.closest('[aria-expanded="false"]'));
  const focus = (n) => {
    if (!n) return;
    for (const x of tree.querySelectorAll('[role="treeitem"]')) { x.tabIndex = -1; x.classList.remove('is-current'); }
    n.tabIndex = 0;
    n.classList.add('is-current');
    n.focus();
  };
  /* Draw a group's branches: elbows come down one after another, rows rise in behind them. */
  const draw = (group) => {
    if (!group || !CH.motionOK()) return;
    [...group.children].forEach((n, i) => n.style.setProperty('--i', String(i)));
    group.classList.remove('is-drawing');
    void group.offsetWidth;
    group.classList.add('is-drawing');
  };
  const drawAll = () => {
    for (const g of tree.querySelectorAll('.ch-agents-group')) if (!g.closest('[aria-expanded="false"]')) draw(g);
    tree.classList.remove('is-waiting');
  };
  if (CH.motionOK()) tree.classList.add('is-waiting');
  const toggle = (n, open) => {
    if (!n.hasAttribute('aria-expanded')) return false;
    const now = open ?? n.getAttribute('aria-expanded') !== 'true';
    n.setAttribute('aria-expanded', String(now));
    if (now) draw(n.querySelector(':scope > .ch-agents-group'));
    return true;
  };
  seen(tree, drawAll);
  tree.addEventListener('ch:replay', drawAll);
  const first = tree.querySelector('[role="treeitem"]');
  for (const x of tree.querySelectorAll('[role="treeitem"]')) x.tabIndex = -1;
  if (first) first.tabIndex = 0;

  tree.addEventListener('click', (e) => {
    const row = e.target.closest('.ch-agents-row');
    if (!row) return;
    const n = row.parentElement;
    toggle(n);
    focus(n);
  });
  tree.addEventListener('keydown', (e) => {
    const n = e.target.closest('[role="treeitem"]');
    if (!n) return;
    const list = items();
    const i = list.indexOf(n);
    const open = n.getAttribute('aria-expanded') === 'true';
    const parent = n.parentElement.closest('[role="treeitem"]');
    switch (e.key) {
      case 'ArrowDown': focus(list[i + 1]); break;
      case 'ArrowUp': focus(list[i - 1]); break;
      case 'Home': focus(list[0]); break;
      case 'End': focus(list[list.length - 1]); break;
      case 'ArrowRight': if (n.hasAttribute('aria-expanded')) { open ? focus(n.querySelector('[role="treeitem"]')) : toggle(n, true); } break;
      case 'ArrowLeft': if (open) toggle(n, false); else focus(parent); break;
      case 'Enter': case ' ': toggle(n); break;
      default: return;
    }
    e.preventDefault();
  });
});
