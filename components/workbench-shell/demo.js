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
  new ResizeObserver(fit).observe(view);
  fit();
});
