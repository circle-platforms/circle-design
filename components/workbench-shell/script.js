/* Workbench panels. The head's side button folds the side column away on a wide window and slides it in on a
   narrow one; [data-ch-wb-open="drawer"] slides the overview in under 1180 px. [data-ch-wb-close], the scrim or
   Esc closes a slid-in panel, and focus goes back to the button that opened it. */
CH.init('.ch-wb', (wb) => {
  const panel = { drawer: wb.querySelector('.ch-wb-drawer'), nav: wb.querySelector('.ch-wb-nav') };
  let opener = null;
  const folds = () => wb.clientWidth >= 760;
  const sync = () => {
    for (const b of wb.querySelectorAll('[data-ch-wb-open]')) {
      const which = b.dataset.chWbOpen;
      const shown = which === 'nav' && folds() ? !wb.classList.contains('is-nav-folded') : wb.classList.contains(`is-${which}-open`);
      b.setAttribute('aria-expanded', String(shown));
    }
  };
  const close = () => {
    const was = wb.classList.contains('is-drawer-open') || wb.classList.contains('is-nav-open');
    wb.classList.remove('is-drawer-open', 'is-nav-open');
    sync();
    if (was) opener?.focus();
    opener = null;
  };
  const open = (which, btn) => {
    wb.classList.remove('is-drawer-open', 'is-nav-open');
    wb.classList.add(`is-${which}-open`);
    opener = btn;
    sync();
    const p = panel[which];
    const target = p?.querySelector('[aria-selected="true"], [aria-current]') || [...(p?.querySelectorAll('a[href], button:not([disabled]), [tabindex]') || [])].find((el) => el.tabIndex >= 0);
    setTimeout(() => target?.focus({ preventScroll: true }), CH.motionOK() ? 60 : 0);
  };
  wb.addEventListener('click', (e) => {
    const o = e.target.closest('[data-ch-wb-open]');
    if (o && wb.contains(o)) {
      if (o.dataset.chWbOpen === 'nav' && folds()) { wb.classList.toggle('is-nav-folded'); sync(); return; }
      if (wb.classList.contains(`is-${o.dataset.chWbOpen}-open`)) close();
      else open(o.dataset.chWbOpen, o);
      return;
    }
    if (e.target.closest('[data-ch-wb-close], .ch-wb-scrim')) close();
  });
  wb.addEventListener('keydown', (e) => { if (e.key === 'Escape' && (wb.classList.contains('is-drawer-open') || wb.classList.contains('is-nav-open'))) { e.preventDefault(); close(); } });
  /* Crossing a breakpoint leaves nothing half open. */
  new ResizeObserver(() => {
    if (wb.clientWidth >= 1180) wb.classList.remove('is-drawer-open', 'is-nav-open');
    else if (wb.clientWidth >= 760) wb.classList.remove('is-nav-open');
    else wb.classList.remove('is-nav-folded');
    sync();
  }).observe(wb);
  sync();
});
