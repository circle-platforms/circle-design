/* CH.setCount(el, n): change a count in place. The number rolls to its new value; a pill that appears from zero
   pops in, one that reaches zero leaves; 100 and more read 99+. */
CH.setCount = (el, n) => {
  const prev = Number(el.dataset.value ?? (el.textContent.replace(/[^\d]/g, '') || 0));
  const fmt = el.hasAttribute('data-uncapped') ? (v) => CH.fmt.num(Math.round(v)) : (v) => (Math.round(v) > 99 ? '99+' : String(Math.round(v)));
  const pill = el.matches('.ch-count--pill, .ch-count--new, .ch-count--alert');
  el.dataset.value = String(n);
  if (pill && n <= 0) { el.hidden = true; el.textContent = fmt(0); return; }
  if (el.hidden) {
    el.hidden = false;
    el.classList.remove('is-popping');
    void el.offsetWidth;
    el.classList.add('is-popping');
  }
  if (prev === n) { el.textContent = fmt(n); return; }
  CH.countUp(el, n, { from: el.hidden ? 0 : prev, format: fmt });
};
