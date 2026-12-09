/* Workbench panels. [data-ch-wb-open="nav"] (the head's sidebar button, and “隐藏侧边栏” at the sidebar's foot) folds the
   sidebar away on a wide window and slides it in under 760 px. [data-ch-wb-open="drawer"] (the “概览” button among the
   drawer buttons) folds the overview column on a wide window and lays it over the conversation under 1050 px.
   [data-ch-wb-close], the scrim or Esc closes a slid-in panel, and focus goes back to the button that opened it. */
CH.init('.ch-wb', (wb) => {
  const panel = { drawer: wb.querySelector('.ch-wb-drawer'), nav: wb.querySelector('.ch-wb-nav') };
  const BESIDE = { nav: 760, drawer: 1050 };
  let opener = null;
  const folds = (which) => wb.clientWidth >= BESIDE[which];
  const shown = (which) => (folds(which) ? !wb.classList.contains(`is-${which}-folded`) : wb.classList.contains(`is-${which}-open`));
  const sync = () => {
    for (const b of wb.querySelectorAll('[data-ch-wb-open]')) {
      const on = shown(b.dataset.chWbOpen);
      b.setAttribute('aria-expanded', String(on));
      if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', String(on));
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
    const target = p?.querySelector('[aria-current]') || [...(p?.querySelectorAll('a[href], button:not([disabled]), summary, [tabindex]') || [])].find((el) => el.tabIndex >= 0 && !el.closest('[hidden]'));
    setTimeout(() => target?.focus({ preventScroll: true }), CH.motionOK() ? 60 : 0);
  };
  wb.addEventListener('click', (e) => {
    const o = e.target.closest('[data-ch-wb-open]');
    if (o && wb.contains(o)) {
      const which = o.dataset.chWbOpen;
      if (folds(which)) { wb.classList.toggle(`is-${which}-folded`); sync(); return; }
      if (wb.classList.contains(`is-${which}-open`)) close();
      else open(which, o);
      return;
    }
    if (e.target.closest('[data-ch-wb-close], .ch-wb-scrim')) close();
  });
  wb.addEventListener('keydown', (e) => { if (e.key === 'Escape' && (wb.classList.contains('is-drawer-open') || wb.classList.contains('is-nav-open'))) { e.preventDefault(); close(); } });
  /* Crossing a breakpoint leaves nothing half open. */
  new ResizeObserver(() => {
    if (folds('drawer')) wb.classList.remove('is-drawer-open');
    if (folds('nav')) wb.classList.remove('is-nav-open');
    else wb.classList.remove('is-nav-folded');
    sync();
  }).observe(wb);
  sync();
});
