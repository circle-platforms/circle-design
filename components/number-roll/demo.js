/* Demo: new numbers for the stats, and a live counter ticking up. */
CH.init('[data-g-roll-stats]', (box) => {
  const els = [...box.querySelectorAll('[data-roll]')];
  box.querySelector('[data-g-roll-next]')?.addEventListener('click', () => {
    for (const el of els) { const v = Number(el.getAttribute('aria-label')?.replace(/,/g, '') || el.dataset.roll); CH.roll(el, v + Math.round(Math.random() * v * 0.12 + 3)); }
  });
  box.closest('.g-stage-inner')?.addEventListener('ch:replay', () => { for (const el of els) { CH.roll(el, 0); requestAnimationFrame(() => requestAnimationFrame(() => CH.roll(el, Number(el.dataset.roll)))); } });
});
CH.init('[data-g-roll-live]', (box) => {
  const el = box.querySelector('[data-roll]');
  let n = Number(el.dataset.roll), timer;
  const tick = () => { n += 1 + Math.floor(Math.random() * 2); CH.roll(el, n); timer = setTimeout(tick, 1400 + Math.random() * 900); };
  CH.inView(box, () => { timer = setTimeout(tick, 1600); });
  box.closest('.g-stage-inner')?.addEventListener('ch:replay', () => { clearTimeout(timer); n = 96; CH.roll(el, n); timer = setTimeout(tick, 1200); });
});
