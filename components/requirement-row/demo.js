/* icons: check sparkles x */
/* Demo: three checks come back one after another. */
CH.init('[data-g-req-live]', (list) => {
  const rows = [...list.querySelectorAll('.ch-req')];
  const ICON = { pass: 'check', model: 'sparkles', fail: 'x' };
  const WORD = { pass: '已通过', model: '由模型判断通过', fail: '未通过' };
  let timers = [];
  const start = () => {
    for (const t of timers) clearTimeout(t);
    timers = [];
    for (const r of rows) {
      r.dataset.result = 'running';
      r.querySelector('.ch-req-mark').className = 'ch-req-mark';
      r.querySelector('.ch-req-mark').innerHTML = '<span class="ch-req-spin"></span>';
      r.open = false;
      r.querySelector('.ch-req-result').textContent = '正在判定';
      r.querySelector('.ch-req-count').textContent = '';
    }
    rows.forEach((r, i) => timers.push(setTimeout(() => {
      const to = r.dataset.gReqTo;
      r.dataset.result = to;
      const mark = r.querySelector('.ch-req-mark');
      mark.innerHTML = CH.icon(ICON[to], 12) + (to === 'model' ? '<span class="ch-req-twinkle"></span><span class="ch-req-twinkle"></span>' : '');
      mark.classList.remove('is-blip');
      void mark.offsetWidth;
      mark.classList.add('is-blip');
      r.querySelector('.ch-req-result').innerHTML = `<span class="ch-req-swap ch-m-swap">${WORD[to]}</span>`;
      r.querySelector('.ch-req-count').innerHTML = `<span class="ch-req-swap ch-m-swap">${r.querySelector('.ch-req-count').dataset.gReqCount}</span>`;
      if (to === 'fail') setTimeout(() => { r.open = true; }, CH.dur('dur-slow'));
      if (i === rows.length - 1) CH.announce('3 项检查已判定完');
    }, 900 + i * 900)));
  };
  document.addEventListener('ch:replay', (e) => { if (e.target.contains(list)) start(); });
  const io = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) { io.disconnect(); start(); } });
  io.observe(list);
});
