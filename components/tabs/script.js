/* Tabs: role="tab" buttons switch panels in place (one tab stop, arrow keys); link tabs only get the underline.
   The underline is one element per list, measured from the selected tab, so lists never share state. */
CH.init('.ch-tabs-list', (list) => {
  const tabs = () => [...list.querySelectorAll(':scope > .ch-tabs-tab')];
  const isOn = (t) => t.getAttribute('aria-selected') === 'true' || t.hasAttribute('aria-current');
  const roleTabs = list.getAttribute('role') === 'tablist';

  let bar = list.querySelector(':scope > .ch-tabs-bar');
  if (!bar) {
    bar = document.createElement('span');
    bar.className = 'ch-tabs-bar';
    bar.setAttribute('aria-hidden', 'true');
    list.append(bar);
  }

  const measure = (instant) => {
    const on = tabs().find(isOn);
    bar.classList.toggle('is-instant', !!instant);
    list.style.setProperty('--tab-x', `${on ? on.offsetLeft : 0}px`);
    list.style.setProperty('--tab-w', `${on ? on.offsetWidth : 0}px`);
    if (instant) requestAnimationFrame(() => requestAnimationFrame(() => bar.classList.remove('is-instant')));
  };

  const clip = () => {
    const max = list.scrollWidth - list.clientWidth;
    list.classList.toggle('is-clipped-start', list.scrollLeft > 2);
    list.classList.toggle('is-clipped-end', max > 2 && list.scrollLeft < max - 2);
  };

  const panelOf = (tab) => document.getElementById(tab.getAttribute('aria-controls') || '');

  const select = (tab, { focus = false } = {}) => {
    if (!tab || tab.getAttribute('aria-disabled') === 'true') return;
    const was = isOn(tab);
    for (const t of tabs()) {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const p = panelOf(t);
      if (p) {
        p.hidden = !on;
        if (on && !was) { p.classList.remove('is-entering'); void p.offsetWidth; p.classList.add('is-entering'); }
      }
    }
    measure(false);
    tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: CH.motionOK() ? 'smooth' : 'auto' });
    if (focus) tab.focus({ preventScroll: true });
    if (!was) list.dispatchEvent(new CustomEvent('ch-change', { bubbles: true, detail: { value: tab.dataset.value ?? tab.textContent.trim() } }));
  };

  if (roleTabs) {
    const on = tabs().find(isOn) || tabs()[0];
    for (const t of tabs()) {
      t.tabIndex = t === on ? 0 : -1;
      const p = panelOf(t);
      if (p) {
        p.hidden = t !== on;
        if (!p.hasAttribute('tabindex')) p.tabIndex = 0;
      }
    }
    list.addEventListener('click', (e) => {
      const t = e.target.closest('.ch-tabs-tab');
      if (t && list.contains(t)) select(t);
    });
    list.addEventListener('keydown', (e) => {
      const usable = tabs().filter((t) => t.getAttribute('aria-disabled') !== 'true');
      const i = usable.indexOf(document.activeElement);
      if (i < 0) return;
      const next = { ArrowRight: usable[(i + 1) % usable.length], ArrowLeft: usable[(i - 1 + usable.length) % usable.length], Home: usable[0], End: usable[usable.length - 1] }[e.key];
      if (!next) return;
      e.preventDefault();
      select(next, { focus: true });
    });
  }

  list.addEventListener('scroll', clip, { passive: true });
  new ResizeObserver(() => { measure(true); clip(); }).observe(list);
  new MutationObserver(() => measure(true)).observe(list, { subtree: true, attributeFilter: ['aria-selected', 'aria-current'] });
  measure(true);
  clip();
  list.classList.add('is-ready');
});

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
