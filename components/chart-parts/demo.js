/* Demo: one figure starts on its table; the reload button dims the plot, then swaps in fourteen days. */
CH.init('[data-g-open-table]', (fig) => {
  const show = () => { const b = fig.querySelector('.ch-figure-switch [data-value="table"]'); if (b) b.click(); else requestAnimationFrame(show); };
  show();
});
CH.init('[data-g-reload]', (box) => {
  const fig = box.querySelector('.ch-figure');
  const btn = box.querySelector('[data-g-reload-btn]');
  const week = fig.dataset.chart;
  const days = ['11/25', '11/26', '11/27', '11/28', '11/29', '11/30', '12/1', '12/2', '12/3', '12/4', '12/5', '12/6', '12/7', '12/8'];
  const fortnight = JSON.stringify({ type: 'bar', title: '每日运行次数', note: '最近 14 天 · 共 107 次运行', unit: '次运行', table: false, height: 160, x: days, series: [{ name: '运行', values: [7, 10, 6, 3, 1, 9, 10, 9, 11, 8, 6, 2, 12, 13] }] });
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
/* Demo: both figures show the fifth day pointed at, as the console's script marks it (is-dim on the bars, is-hot on the column). */
CH.init('[data-g-chart-dim]', (box) => {
  for (const fig of box.querySelectorAll('.ch-figure')) {
    fig.querySelector('.ch-bars')?.classList.add('is-dim');
    fig.querySelectorAll('.ch-bars-col')[4]?.classList.add('is-hot');
  }
});
