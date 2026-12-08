/* Demo: one figure starts on its table; the reload button dims the plot, then swaps in fourteen days. */
CH.init('[data-g-open-table]', (fig) => {
  const show = () => { const b = fig.querySelector('.ch-figure-switch [data-value="table"]'); if (b) b.click(); else requestAnimationFrame(show); };
  show();
});
CH.init('[data-g-reload]', (box) => {
  const fig = box.querySelector('.ch-figure');
  const btn = box.querySelector('[data-g-reload-btn]');
  const week = fig.dataset.chart;
  const days = ['11-25', '11-26', '11-27', '11-28', '11-29', '11-30', '12-01', '12-02', '12-03', '12-04', '12-05', '12-06', '12-07', '12-08'];
  const fortnight = JSON.stringify({ type: 'bar', title: '每天的会话', note: '近 14 天 · 共 118 个', unit: '个', table: false, height: 160, x: days, series: [{ name: '会话', values: [7, 10, 6, 3, 1, 9, 10, 9, 11, 8, 6, 2, 12, 13] }] });
  let long = false;
  btn.addEventListener('click', () => {
    if (fig.classList.contains('is-loading')) return;
    fig.classList.add('is-loading');
    btn.setAttribute('aria-busy', 'true');
    setTimeout(() => {
      long = !long;
      CH.chart.update(fig, JSON.parse(long ? fortnight : week));
      fig.classList.remove('is-loading');
      btn.removeAttribute('aria-busy');
      btn.textContent = long ? '换成近 7 天' : '换成近 14 天';
      CH.announce(long ? '已换成近 14 天' : '已换成近 7 天');
    }, 900);
  });
});
