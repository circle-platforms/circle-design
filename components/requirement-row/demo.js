/* icons: check sparkles x circle-dashed */
/* Demo: three undecided requirements get their conclusions one after another. */
CH.init('[data-g-req-live]', (list) => {
  const rows = [...list.querySelectorAll('.ch-req')];
  const ICON = { pass: ['check', 12], model: ['sparkles', 12], fail: ['x', 12] };
  const WORD = { pass: '满足', model: '满足（未确认）', fail: '未满足（结果不符合期望）' };
  let timers = [];
  const start = () => {
    for (const t of timers) clearTimeout(t);
    timers = [];
    for (const r of rows) {
      r.dataset.result = 'none';
      const mark = r.querySelector('.ch-req-mark');
      mark.className = 'ch-req-mark';
      mark.innerHTML = CH.icon('circle-dashed', 16);
      r.open = false;
      r.querySelector('.ch-req-result').textContent = '未决';
    }
    rows.forEach((r, i) => timers.push(setTimeout(() => {
      const to = r.dataset.gReqTo;
      r.dataset.result = to;
      const mark = r.querySelector('.ch-req-mark');
      mark.innerHTML = CH.icon(...ICON[to]);
      mark.classList.remove('is-blip');
      void mark.offsetWidth;
      mark.classList.add('is-blip');
      r.querySelector('.ch-req-result').innerHTML = `<span class="ch-req-swap ch-m-swap">${WORD[to]}</span>`;
      if (to === 'fail') timers.push(setTimeout(() => { r.open = true; }, CH.dur('dur-slow')));
      if (i === rows.length - 1) CH.announce('3 个要求项有了结论');
    }, 900 + i * 900)));
  };
  document.addEventListener('ch:replay', (e) => { if (e.target.contains(list)) start(); });
  const io = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) { io.disconnect(); start(); } });
  io.observe(list);
});
