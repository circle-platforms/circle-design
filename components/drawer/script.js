/* The workbench drawer: a toggle button opens and closes it beside the conversation; its icon tabs are a
   tablist (← → move, Home / End). The modal sheet needs no script: it is a native dialog. */
(() => {
  CH.init('.ch-drawer-dock[id]', (dock) => {
    const toggles = () => document.querySelectorAll(`[data-ch-drawer="${CSS.escape(dock.id)}"]`);
    const sync = () => { for (const t of toggles()) t.setAttribute('aria-expanded', String(dock.classList.contains('is-open'))); };
    dock.inert = !dock.classList.contains('is-open');
    sync();
    dock._chToggle = (open = !dock.classList.contains('is-open')) => {
      dock.classList.toggle('is-open', open);
      dock.inert = !open;
      sync();
      if (open) dock.querySelector('[role="tab"][aria-selected="true"]')?.focus({ focusVisible: false });
    };
  });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-ch-drawer]');
    const dock = t && document.getElementById(t.dataset.chDrawer);
    if (!dock?._chToggle) return;
    dock._chToggle(t.dataset.chDrawerAction === 'close' ? false : undefined);
    if (t.dataset.chDrawerAction === 'close') document.querySelector(`[data-ch-drawer="${CSS.escape(dock.id)}"]:not([data-ch-drawer-action])`)?.focus();
  });

  CH.init('.ch-drawer-icons > [role="tablist"]', (bar) => {
    const tabs = () => [...bar.querySelectorAll('[role="tab"]')];
    const select = (tab, focus) => {
      for (const t of tabs()) {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) {
          if (on && panel.hidden && CH.motionOK()) { panel.classList.remove('is-entering'); void panel.offsetWidth; panel.classList.add('is-entering'); }
          panel.hidden = !on;
        }
      }
      if (focus) tab.focus();
    };
    for (const t of tabs()) t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1;
    bar.addEventListener('click', (e) => { const t = e.target.closest('[role="tab"]'); if (t) select(t, false); });
    bar.addEventListener('keydown', (e) => {
      const list = tabs();
      const i = list.indexOf(document.activeElement);
      if (i < 0) return;
      const next = { ArrowRight: list[(i + 1) % list.length], ArrowLeft: list[(i - 1 + list.length) % list.length], Home: list[0], End: list.at(-1) }[e.key];
      if (!next) return;
      e.preventDefault();
      select(next, true);
    });
  });
})();
