/* Button groups: toolbars move focus with the arrow keys; split-button arrows keep aria-expanded in step with their menu. */
CH.init('.ch-btngroup--toolbar[role="toolbar"]', (bar) => {
  const items = () => [...bar.querySelectorAll(':scope > button:not([disabled])')];
  const first = items()[0];
  for (const b of items()) b.tabIndex = b === first ? 0 : -1;
  bar.addEventListener('keydown', (e) => {
    const list = items();
    const i = list.indexOf(document.activeElement);
    if (i < 0) return;
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    let next;
    if (step) next = list[(i + step + list.length) % list.length];
    else if (e.key === 'Home') next = list[0];
    else if (e.key === 'End') next = list[list.length - 1];
    if (!next) return;
    e.preventDefault();
    for (const b of list) b.tabIndex = b === next ? 0 : -1;
    next.focus();
  });
});

/* A popover's toggle event does not bubble: listen in the capture phase and update the arrow that opens it. */
document.addEventListener('toggle', (e) => {
  const pop = e.target;
  if (!pop.classList?.contains('ch-btngroup-pop')) return;
  const caret = document.querySelector(`.ch-btngroup-caret[commandfor="${pop.id}"]`);
  if (!caret) return;
  caret.setAttribute('aria-expanded', String(e.newState === 'open'));
  if (e.newState === 'open' && caret.dataset.keyboardOpen) {
    delete caret.dataset.keyboardOpen;
    pop.querySelector('button:not([disabled]), a[href]')?.focus();
  }
}, true);

/* Opening from the keyboard (Enter, Space, ↓) moves into the menu; a pointer open leaves focus on the arrow. */
document.addEventListener('keydown', (e) => {
  const caret = e.target.closest?.('.ch-btngroup-caret');
  if (!caret) return;
  if (e.key === 'Enter' || e.key === ' ') caret.dataset.keyboardOpen = '1';
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    const pop = document.getElementById(caret.getAttribute('commandfor'));
    if (pop?.matches(':popover-open')) pop.querySelector('button:not([disabled]), a[href]')?.focus();
    else { caret.dataset.keyboardOpen = '1'; caret.click(); }
  }
});

/* Inside the menu: ↑ ↓ move, Esc closes and returns to the arrow, choosing an item closes the menu. */
document.addEventListener('keydown', (e) => {
  const pop = e.target.closest?.('.ch-btngroup-pop');
  if (!pop) return;
  const items = [...pop.querySelectorAll('button:not([disabled]), a[href]')];
  const i = items.indexOf(document.activeElement);
  const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (step && i >= 0) { e.preventDefault(); items[(i + step + items.length) % items.length].focus(); }
  if (e.key === 'Home') { e.preventDefault(); items[0]?.focus(); }
  if (e.key === 'End') { e.preventDefault(); items.at(-1)?.focus(); }
});
document.addEventListener('click', (e) => {
  const item = e.target.closest?.('.ch-btngroup-pop :is(button, a[href])');
  if (!item) return;
  const pop = item.closest('.ch-btngroup-pop');
  const caret = document.querySelector(`.ch-btngroup-caret[commandfor="${pop.id}"]`);
  caret?.focus({ focusVisible: false });
  pop.hidePopover();
  CH.announce(item.textContent.trim());
});
