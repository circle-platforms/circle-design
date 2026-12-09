/* Demo: the task moves on; its figures roll from the old values to the new ones, as the page refreshes in place. */
CH.init('[data-g-stat-live]', (box) => {
  const el = (k) => box.querySelector(`[data-g-stat-${k}]`);
  const steps = [
    { calls: 6, items: 17, pending: 1, waiting: 1, span: 12.4 },
    { calls: 7, items: 17, pending: 1, waiting: 0, span: 18.9 },
    { calls: 9, items: 18, pending: 0, waiting: 0, span: 31.2 },
  ];
  let at = 0;
  const show = (prev, next) => {
    for (const k of ['calls', 'items', 'pending', 'waiting']) {
      if (prev[k] === next[k]) continue;
      if (CH.roll) CH.roll(el(k), next[k], { format: 'raw' }); else CH.countUp(el(k), next[k], { from: prev[k], format: 'raw' });
    }
    CH.countUp(el('span'), next.span, { from: prev.span, format: 'dec' });
  };
  box.querySelector('[data-g-stat-next]').addEventListener('click', () => {
    const prev = steps[at];
    at = (at + 1) % steps.length;
    show(prev, steps[at]);
    CH.announce(`工具调用 ${steps[at].calls}，等待回应中 ${steps[at].waiting}`);
  });
  box.closest('.g-stage-inner')?.addEventListener('ch:replay', () => { const prev = steps[at]; at = 0; show(prev, steps[0]); });
});
