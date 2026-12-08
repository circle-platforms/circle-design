/* Demo: change a count and watch the new number fade in. */
CH.init('[data-g-count]', (box) => {
  const target = box.querySelector('[data-g-count-target]');
  let n = Number(target.textContent) || 0;
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-g-count-step]');
    if (!b) return;
    const step = Number(b.dataset.gCountStep);
    n = step === 0 ? 0 : Math.max(0, n + step);
    CH.setCount(target, n);
  });
  box.addEventListener('ch:replay', () => { n = 4; CH.setCount(target, n); });
});
