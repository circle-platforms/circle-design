/* Segmented control: a radiogroup with one roving tab stop and a block that glides to the checked option. */
CH.init('.ch-seg', (seg) => {
  const options = () => [...seg.querySelectorAll(':scope > [role="radio"]')];
  const usable = () => options().filter((o) => o.getAttribute('aria-disabled') !== 'true');
  /* A toggle group (buttons with aria-pressed) has no radios to glide between: its pressed option keeps its own block. */
  if (!options().length) return;

  const measure = (instant) => {
    const on = options().find((o) => o.getAttribute('aria-checked') === 'true');
    if (!on || !on.offsetWidth) return;
    seg.classList.toggle('is-instant', !!instant);
    seg.style.setProperty('--seg-x', `${on.offsetLeft}px`);
    seg.style.setProperty('--seg-w', `${on.offsetWidth}px`);
    if (instant) requestAnimationFrame(() => seg.classList.remove('is-instant'));
  };

  const roving = () => {
    const list = options();
    const on = list.find((o) => o.getAttribute('aria-checked') === 'true') || usable()[0];
    for (const o of list) o.tabIndex = o === on ? 0 : -1;
  };

  const select = (opt, focus) => {
    if (!opt || opt.getAttribute('aria-disabled') === 'true') return;
    const was = opt.getAttribute('aria-checked') === 'true';
    for (const o of options()) o.setAttribute('aria-checked', String(o === opt));
    roving();
    measure(false);
    if (focus) opt.focus();
    if (!was) seg.dispatchEvent(new CustomEvent('ch-change', { bubbles: true, detail: { value: opt.dataset.value ?? opt.textContent.trim() } }));
  };

  seg.addEventListener('click', (e) => {
    const opt = e.target.closest('[role="radio"]');
    if (opt && seg.contains(opt)) select(opt, false);
  });
  seg.addEventListener('keydown', (e) => {
    const list = usable();
    const i = list.indexOf(document.activeElement);
    if (i < 0) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    let next;
    if (step) next = list[(i + step + list.length) % list.length];
    else if (e.key === 'Home') next = list[0];
    else if (e.key === 'End') next = list[list.length - 1];
    if (!next) return;
    e.preventDefault();
    select(next, true);
  });

  /* Someone else changed aria-checked (a page restoring state): follow without animating. */
  new MutationObserver(() => { roving(); measure(true); }).observe(seg, { subtree: true, attributeFilter: ['aria-checked'] });
  new ResizeObserver(() => measure(true)).observe(seg);
  roving();
  measure(true);
  seg.classList.add('is-ready');
});
