/* Demo: a plausible working week, generated so the page source stays short. Business hours busy, weekend quiet. */
CH.init('[data-g-heat]', (fig) => {
  const days = ['12-02 周三', '12-03 周四', '12-04 周五', '12-05 周六', '12-06 周日', '12-07 周一', '12-08 周二'];
  const weekend = [3, 4];
  let seed = 7;
  const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const values = days.map((_, d) => Array.from({ length: 24 }, (_, h) => {
    const work = h >= 9 && h <= 18 ? 1 : h >= 7 && h <= 22 ? 0.35 : 0.04;
    const lunch = h === 12 ? 0.55 : 1;
    const base = (weekend.includes(d) ? 6 : 26) * work * lunch;
    const v = Math.round(base * (0.55 + rand() * 0.9));
    return v < 1 && rand() < 0.7 ? 0 : v;
  }));
  const total = values.flat().reduce((a, b) => a + b, 0);
  fig.dataset.chart = JSON.stringify({ type: 'heat', title: fig.dataset.gTitle || '各时段的调用', note: `近 7 天 · 共 ${CH.fmt.num(total)} 次 · 每格一小时`, unit: '次', name: '调用', rows: days, values });
  CH.chart?.mount(fig);
});
