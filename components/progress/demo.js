/* icons: circle-check */
/* Demo: forty items read at an uneven pace; the bar only moves forward and the words follow. */
CH.init('[data-g-progress-live]', (box) => {
  const prog = box.querySelector('.ch-progress');
  const track = box.querySelector('.ch-progress-track');
  const fill = box.querySelector('.ch-progress-fill');
  const label = box.querySelector('[data-g-progress-label]');
  const pct = box.querySelector('[data-g-progress-pct]');
  const btn = box.querySelector('[data-g-progress-start]');
  const total = 40;
  let n = 0;
  let timer;
  const show = () => {
    fill.style.setProperty('--v', `${(n / total) * 100}%`);
    track.setAttribute('aria-valuenow', n);
    track.setAttribute('aria-valuetext', `已读取 ${n} 个，共 ${total} 个`);
    if (n >= total) {
      prog.dataset.state = 'done';
      label.innerHTML = `${CH.icon('circle-check', 14)}已读取 ${total} 个原始用例`;
      pct.textContent = '用时 6 秒';
    } else if (n > 0) {
      prog.dataset.state = 'running';
      label.textContent = `正在读取原始用例 ${n} / ${total}`;
      pct.textContent = `${Math.round((n / total) * 100)}%`;
    } else {
      delete prog.dataset.state;
      label.textContent = `还没开始 · 共 ${total} 个原始用例`;
      pct.textContent = '0%';
    }
  };
  const tick = () => {
    n = Math.min(total, n + 1 + Math.floor(Math.random() * 3));
    show();
    if (n < total) timer = setTimeout(tick, 120 + Math.random() * 260);
    else { btn.disabled = false; btn.textContent = '再读一次'; CH.announce(`已读取 ${total} 个原始用例`); }
  };
  const reset = () => { clearTimeout(timer); n = 0; show(); btn.disabled = false; btn.textContent = '开始读取'; };
  btn.addEventListener('click', () => { reset(); btn.disabled = true; timer = setTimeout(tick, 200); });
  box.addEventListener('ch:replay', reset);
});
