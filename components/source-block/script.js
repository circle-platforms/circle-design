/* Long quotes fold to three lines; the button appears only when something is actually hidden. */
CH.init('.ch-source-quote[data-clamp]', (quote) => {
  const btn = quote.parentElement.querySelector('.ch-source-more');
  quote.classList.add('is-clamped');
  const check = () => {
    if (!btn || btn.getAttribute('aria-expanded') === 'true') return;
    btn.hidden = quote.scrollHeight <= quote.clientHeight + 1;
  };
  btn?.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    quote.classList.toggle('is-clamped', !open);
    btn.textContent = open ? '收起摘录' : '展开摘录';
  });
  new ResizeObserver(check).observe(quote);
  check();
});

/* Light up a source that someone jumped to (from a citation, a link, the address bar). */
CH.flashSource = (el, { focus = true } = {}) => {
  if (!el) return;
  el.classList.remove('ch-m-flash');
  void el.offsetWidth;
  el.classList.add('ch-m-flash');
  if (focus) {
    if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
    el.focus({ preventScroll: true });
  }
  el.scrollIntoView({ block: 'nearest', behavior: CH.motionOK() ? 'smooth' : 'auto' });
};
