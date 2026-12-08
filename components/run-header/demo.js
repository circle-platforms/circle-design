/* icons: check loader-circle triangle-alert */
/* Demo: the last five items finish one by one, then the run is delivered. */
CH.init('[data-g-run]', (head) => {
  const bar = head.querySelector('[data-g-run-bar]');
  const counts = head.querySelector('[data-g-run-counts]');
  const state = head.querySelector('[data-g-run-state]');
  const steps = head.querySelector('[data-g-run-steps]');
  const time = head.querySelector('[data-g-run-time]');
  const segs = [...bar.children];
  const stateBefore = state.innerHTML;
  const stepsBefore = steps.innerHTML;
  const total = 17;
  let timers = [];
  const fade = (el, html) => { const s = document.createElement('span'); s.className = 'ch-m-fade'; s.innerHTML = html; el.replaceChildren(s); };
  const show = ({ pass, fail, run }) => {
    const rest = total - pass - fail - run;
    [pass, fail, run, rest].forEach((n, i) => { segs[i].style.setProperty('--n', String(n)); segs[i].hidden = n === 0; });
    const done = pass + fail;
    bar.setAttribute('aria-valuenow', String(done + run));
    bar.setAttribute('aria-label', `已处理 ${done + run} / ${total} 条`);
    const prev = counts.dataset.prev ? JSON.parse(counts.dataset.prev) : null;
    const parts = [`<span class="ch-run-total"><b data-k="sum"></b> / ${total} 条</span>`, `<span><i class="ch-run-key is-pass"></i>已交付 <b data-k="pass"></b></span>`];
    if (fail) parts.push(`<span><i class="ch-run-key is-fail"></i>未通过 <b data-k="fail"></b></span>`);
    if (run) parts.push(`<span><i class="ch-run-key is-run"></i>正在处理 <b data-k="run"></b></span>`);
    if (rest) parts.push(`<span><i class="ch-run-key"></i>未开始 <b data-k="rest"></b></span>`);
    counts.innerHTML = parts.join('');
    const now = { sum: done + run, pass, fail, run, rest };
    for (const b of counts.querySelectorAll('b[data-k]')) {
      const k = b.dataset.k;
      if (prev && prev[k] !== now[k]) CH.countUp(b, now[k], { from: prev[k], format: 'raw', duration: CH.dur('dur-slow') });
      else b.textContent = String(now[k]);
    }
    counts.dataset.prev = JSON.stringify(now);
  };
  const start = () => {
    for (const t of timers) clearTimeout(t);
    timers = [];
    state.innerHTML = stateBefore;
    steps.innerHTML = stepsBefore;
    time.textContent = '已用 47 分钟';
    delete counts.dataset.prev;
    let pass = 11, fail = 1;
    show({ pass, fail, run: 1 });
    for (let i = 1; i <= 5; i++) {
      timers.push(setTimeout(() => {
        pass += 1;
        show({ pass, fail, run: pass + fail < total ? 1 : 0 });
        time.textContent = `已用 ${47 + i * 3} 分钟`;
        if (pass + fail === total) {
          fade(state, `<span class="ch-badge ch-badge--warn">${CH.icon('triangle-alert', 12, 'ch-m-pop')}部分交付</span>`);
          for (const li of steps.children) { li.dataset.step = 'done'; li.removeAttribute('aria-current'); li.querySelector('.ch-run-step-mark').innerHTML = CH.icon('check', 12); }
          time.textContent = '用时 1 小时 2 分';
          CH.announce('运行结束：交付 16 条，1 条未通过');
        }
      }, i * 1100));
    }
  };
  document.addEventListener('ch:replay', (e) => { if (e.target.contains(head)) start(); });
  const io = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) { io.disconnect(); start(); } });
  io.observe(head);
});
