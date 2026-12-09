/* Call rows: a row opens in place to show the record. The arrow button at its end is the control; a click anywhere else
   on the row (not on a link) does the same. ↑ ↓ move between rows, Home / End to the first and last, Esc closes. */
CH.init('.ch-calls', (box) => {
  const toggles = () => [...box.querySelectorAll('.ch-call-toggle')];
  const set = (call, open) => {
    call.classList.toggle('is-open', open);
    call.querySelector('.ch-call-toggle')?.setAttribute('aria-expanded', String(open));
    const fold = call.querySelector('.ch-call-fold');
    if (fold) fold.inert = !open;
  };
  for (const call of box.querySelectorAll('.ch-call')) set(call, call.classList.contains('is-open'));

  box.addEventListener('click', (e) => {
    const row = e.target.closest('.ch-call-row');
    if (!row || !box.contains(row)) return;
    if (e.target.closest('a, input, select, textarea, button:not(.ch-call-toggle)')) return;
    if (!e.target.closest('.ch-call-toggle') && getSelection()?.toString()) return;
    const call = row.closest('.ch-call');
    set(call, !call.classList.contains('is-open'));
  });

  box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const call = e.target.closest?.('.ch-call.is-open');
      if (!call) return;
      e.preventDefault();
      set(call, false);
      call.querySelector('.ch-call-toggle')?.focus();
      return;
    }
    const btn = e.target.closest?.('.ch-call-toggle');
    if (!btn) return;
    const list = toggles().filter((b) => b.offsetParent !== null);
    const i = list.indexOf(btn);
    const next = { ArrowDown: list[i + 1], ArrowUp: list[i - 1], Home: list[0], End: list[list.length - 1] }[e.key];
    if (!next) return;
    e.preventDefault();
    next.focus();
  });
});
