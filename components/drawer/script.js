/* The workbench drawer: a toggle button opens and closes it beside the conversation; its mode buttons are toggle
   buttons, one mode pressed at a time, each its own Tab stop (no arrow keys). The modal sheet needs no script: it is a
   native dialog. */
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
      if (open) dock.querySelector('.ch-drawer-icons > .ch-toggle[aria-pressed="true"]')?.focus({ focusVisible: false });
    };
  });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-ch-drawer]');
    const dock = t && document.getElementById(t.dataset.chDrawer);
    if (!dock?._chToggle) return;
    dock._chToggle(t.dataset.chDrawerAction === 'close' ? false : undefined);
    if (t.dataset.chDrawerAction === 'close') document.querySelector(`[data-ch-drawer="${CSS.escape(dock.id)}"]:not([data-ch-drawer-action])`)?.focus();
  });

  /* A mode button shows its mode's panel and presses itself; the others let go. The new panel swaps in. */
  CH.init('.ch-drawer-icons', (bar) => {
    const modes = () => [...bar.querySelectorAll(':scope > .ch-toggle[aria-controls]')];
    bar.addEventListener('click', (e) => {
      const mode = e.target.closest('.ch-toggle[aria-controls]');
      if (!mode || mode.getAttribute('aria-pressed') === 'true') return;
      for (const m of modes()) {
        const on = m === mode;
        m.setAttribute('aria-pressed', String(on));
        const panel = document.getElementById(m.getAttribute('aria-controls'));
        if (panel) {
          if (on && panel.hidden && CH.motionOK()) { panel.classList.remove('is-entering'); void panel.offsetWidth; panel.classList.add('is-entering'); }
          panel.hidden = !on;
        }
      }
      mode.dispatchEvent(new CustomEvent('ch-change', { bubbles: true, detail: { pressed: true } }));
    });
  });
})();
