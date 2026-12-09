/* icons: chevron-right */
/* Demo: the two requests are answered, then the Hub's result comes in and replaces the label in place. */
CH.init('[data-g-run]', (run) => {
  const $ = (s) => run.querySelector(s);
  const state = $('[data-g-run-state]');
  const owe = $('[data-g-run-owe]');
  const oweTitle = $('[data-g-run-owe-title]');
  const asks = $('[data-g-run-asks]');
  const before = { state: state.innerHTML, owe: owe.innerHTML, title: oweTitle.textContent, headline: $('[data-g-run-headline]').outerHTML };
  let timers = [];
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));
  const setCount = (el, n) => {
    if (CH.roll) CH.roll(el, n, { format: 'raw' });
    else CH.countUp(el, n, { from: Number(el.textContent) || 0, format: 'raw', duration: CH.dur('dur-slow') });
  };
  const reset = () => {
    for (const t of timers) clearTimeout(t);
    timers = [];
    state.innerHTML = before.state;
    owe.innerHTML = before.owe;
    oweTitle.textContent = before.title;
    $('[data-g-run-headline]').outerHTML = before.headline;
    asks.removeAttribute('aria-label');
    asks.textContent = '2';
  };
  const start = () => {
    reset();
    later(1300, () => [...owe.querySelectorAll('li')].forEach((li, i) => later(i * 160, () => li.classList.add('g-run-out'))));
    later(1900, () => {
      oweTitle.textContent = '还需处理';
      owe.innerHTML = '<p class="ch-run-note">没有等待回应中的请求。</p>';
      setCount(asks, 0);
    });
    later(3300, () => {
      state.innerHTML = '<span class="ch-badge ch-badge--warn"><span class="ch-dot ch-dot--warn" aria-hidden="true"></span>已交付</span>';
      const p = document.createElement('p');
      p.className = 'ch-run-headline';
      p.dataset.gRunHeadline = '';
      p.innerHTML = '<strong>回执：已受理；结果分类：已交付 17，已拒收 0，派发结果未确认 0，未完成 0；无结论 2</strong>';
      $('[data-g-run-headline]').replaceWith(p);
      later(420, () => state.insertAdjacentHTML('beforeend', '<span class="ch-badge ch-badge--pending"><span class="ch-dot ch-dot--pending" aria-hidden="true"></span>4 项未决</span>'));
    });
  };
  run.addEventListener('ch:replay', start);
  CH.inView(run, start);
});
