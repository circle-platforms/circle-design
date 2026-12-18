/* Demo: render the workbench at a chosen width, scaled to fit the stage. */
CH.init('[data-g-wbs]', (box) => {
  const view = box.querySelector('.g-wbs-view');
  const app = box.querySelector('.ch-wb');
  const H = Number(box.dataset.h || 760);
  let W = 1440;
  const fit = () => {
    const s = Math.min(1, view.clientWidth / W);
    app.style.setProperty('width', `${W}px`);
    app.style.setProperty('--wb-h', `${H}px`);
    app.style.setProperty('transform', `scale(${s})`);
    view.style.setProperty('height', `${Math.round(H * s)}px`);
  };
  box.querySelector('[data-g-wbs-width]')?.addEventListener('ch-change', (e) => { W = Number(e.detail.value); fit(); });
  /* The full view: the open mode takes the conversation's room, the message box stays under it. */
  box.querySelector('[data-g-wbs-full]')?.addEventListener('ch-change', (e) => app.classList.toggle('is-full', e.detail.value === 'full'));
  /* The drawer buttons only show their pressed state here: the modes one at a time (“概览” is the frame's own). */
  box.querySelector('[data-g-wbs-modes]')?.addEventListener('ch-change', (e) => {
    if (!e.detail.pressed) return;
    for (const other of box.querySelectorAll('[data-g-wbs-modes] .ch-toggle:not([data-ch-wb-open])')) if (other !== e.target) other.setAttribute('aria-pressed', 'false');
  });
  new ResizeObserver(fit).observe(view);
  fit();
});
