/* Page tabs and periods: one block glides under the current link. It follows aria-current, whoever sets it, and
   measures again when a count or the bar's width changes. */
CH.init('.ch-page-tabs', (bar) => {
  const glide = document.createElement('span');
  glide.className = 'ch-page-tabs-glide';
  glide.setAttribute('aria-hidden', 'true');
  bar.prepend(glide);
  const place = (instant) => {
    const on = bar.querySelector(':scope > a[aria-current]');
    glide.style.setProperty('opacity', on ? '1' : '0');
    if (!on) return;
    glide.classList.toggle('is-instant', !!instant);
    bar.style.setProperty('--tab-x', `${on.offsetLeft}px`);
    bar.style.setProperty('--tab-w', `${on.offsetWidth}px`);
    if (instant) requestAnimationFrame(() => requestAnimationFrame(() => glide.classList.remove('is-instant')));
  };
  let pending = false;
  new MutationObserver(() => {
    if (pending) return;
    pending = true;
    queueMicrotask(() => { pending = false; place(!CH.motionOK()); });
  }).observe(bar, { subtree: true, childList: true, characterData: true, attributeFilter: ['aria-current'] });
  let first = true;
  new ResizeObserver(() => { place(first); first = false; }).observe(bar);
  place(true);
  bar.classList.add('is-ready');
});
