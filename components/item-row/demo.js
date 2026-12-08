/* Demo: the running item finishes its checks and is delivered. */
CH.init('[data-g-item-live]', (list) => {
  const before = list.innerHTML;
  let timers = [];
  const start = () => {
    for (const t of timers) clearTimeout(t);
    timers = [];
    list.innerHTML = before;
    CH.scan(list);
    const row = list.querySelector('.ch-item');
    const checks = row.querySelector('.ch-item-checks');
    const steps = [[4, 3], [5, 2], [6, 1], [7, 0]];
    steps.forEach(([pass, rest], i) => timers.push(setTimeout(() => {
      const model = pass === 7 ? 1 : 0;
      const [p, m, none] = checks.children;
      p.style.setProperty('--n', String(pass - model));
      m.style.setProperty('--n', String(model));
      m.hidden = !model;
      none.style.setProperty('--n', String(rest));
      none.hidden = !rest;
      checks.setAttribute('aria-label', rest ? `7 项检查：通过 ${pass}，还有 ${rest} 项在判定` : '7 项检查：通过 6，由模型判断通过 1');
      row.querySelector('.ch-item-score').innerHTML = `<span class="ch-item-swap ch-m-swap">${pass} / 7</span>`;
      if (!rest) {
        row.dataset.state = 'delivered';
        row.querySelector('.ch-item-state').innerHTML = '<span class="ch-dot ch-m-blip"></span><span class="ch-item-swap ch-m-swap">已交付</span>';
        row.querySelector('.ch-item-time').textContent = '6 分钟';
        CH.announce('1 条已交付');
      }
    }, 700 + i * 650)));
  };
  document.addEventListener('ch:replay', (e) => { if (e.target.contains(list)) start(); });
  const io = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) { io.disconnect(); start(); } });
  io.observe(list);
});
