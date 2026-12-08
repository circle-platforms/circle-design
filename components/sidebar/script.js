/* Navigation: one block glides under the current item of each list. It follows aria-current, whoever sets it,
   and re-measures when the list changes size (an area opening, a session added). */
CH.init('.ch-nav-list', (list) => {
  const glide = document.createElement('span');
  glide.className = 'ch-nav-glide';
  glide.setAttribute('aria-hidden', 'true');
  list.prepend(glide);
  const place = (instant) => {
    const on = list.querySelector(':scope > .ch-nav-item[aria-current]');
    glide.style.setProperty('opacity', on ? '1' : '0');
    if (!on) return;
    glide.classList.toggle('is-instant', !!instant);
    list.style.setProperty('--glide-y', `${on.offsetTop}px`);
    list.style.setProperty('--glide-h', `${on.offsetHeight}px`);
    if (instant) requestAnimationFrame(() => requestAnimationFrame(() => glide.classList.remove('is-instant')));
  };
  let pending = false;
  new MutationObserver(() => {
    if (pending) return;
    pending = true;
    queueMicrotask(() => { pending = false; place(false); });
  }).observe(list, { subtree: true, childList: true, attributeFilter: ['aria-current', 'hidden'] });
  let first = true;
  new ResizeObserver(() => { place(first); first = false; }).observe(list);
  place(true);
  list.classList.add('is-ready');
});
