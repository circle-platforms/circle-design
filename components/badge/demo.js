/* Demo: walk two statuses through a check's life. */
CH.init('[data-g-badge-live]', (box) => {
  const badge = box.querySelector('[data-g-badge-target]');
  const status = box.querySelector('[data-g-status-target]');
  const label = box.querySelector('[data-g-badge-step]');
  const steps = [
    ['info', '等待判定中', 'info', '等待判定中', true],
    ['info', '正在判定', 'info', '正在判定', false],
    ['pass', '已通过', 'warn', '等待回应中', false],
    ['fail', '未通过', 'pass', '已通过', false],
  ];
  let i = 0;
  const show = () => {
    const [t1, w1, t2, w2, waiting] = steps[i];
    CH.setStatus(badge, t1, w1, { waiting });
    CH.setStatus(status, t2, w2);
    label.textContent = `${i + 1} / ${steps.length}`;
  };
  box.querySelector('[data-g-badge-next]').addEventListener('click', () => { i = (i + 1) % steps.length; show(); });
  box.addEventListener('ch:replay', () => { i = 0; show(); });
});
