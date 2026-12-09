/* Demo: datetimes relative to the real today, so "今天" is always today. */
CH.init('[data-g-when-relative]', (box) => {
  for (const el of box.querySelectorAll('[data-g-ago]')) {
    const [h, m] = el.dataset.gAt.split(':').map(Number);
    const d = new Date();
    d.setDate(d.getDate() - Number(el.dataset.gAgo));
    d.setHours(h, m, 37, 0);
    el.setAttribute('datetime', d.toISOString());
    CH.renderTime(el);
  }
});
CH.init('[data-g-when-now]', (el) => {
  const d = new Date(Date.now() - 4000);
  el.setAttribute('datetime', d.toISOString());
  CH.renderTime(el);
});
CH.init('[data-g-when-since]', (el) => {
  const reset = () => { el.dataset.since = new Date(Date.now() - Number(el.dataset.gWhenSince) * 1000).toISOString(); CH.renderTime(el); };
  reset();
  el.closest('.g-stage-inner')?.addEventListener('ch:replay', reset);
});
