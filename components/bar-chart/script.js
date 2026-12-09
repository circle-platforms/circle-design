/* Bar chart: counts by day or category. One series wears the page's area colour; two or three stand side by side
   with 2 px between them. Only the key values are written: the highest and the latest. A series may name its
   table column (column: '运行次数'), as the console's tables do. */
const TYPES = (CH.chartTypes = CH.chartTypes || {});
TYPES.bar = {
  height: 180,
  summary(spec) {
    if (spec.series.length !== 1) return `${spec.series.length} 个系列，${spec.x.length} 组`;
    const v = spec.series[0].values;
    const i = v.indexOf(Math.max(...v));
    return `最高 ${CH.fmt.num(v[i])}${spec.unit ? ' ' + spec.unit : ''}，在 ${spec.x[i]}；最新 ${CH.fmt.num(v[v.length - 1])}`;
  },
  table(spec) {
    return {
      caption: spec.title,
      head: [spec.xLabel || '日期', ...spec.series.map((s) => s.column || (spec.unit ? `${s.name}（${spec.unit}）` : s.name))],
      rows: spec.x.map((x, i) => [spec.xFull?.[i] || x, ...spec.series.map((s) => CH.chart.num(s.values[i] ?? 0))]),
      numeric: spec.series.map((_, i) => i + 1),
    };
  },
  draw({ spec, svg, w, h, K, animate }) {
    const n = spec.x.length;
    const k = spec.series.length;
    const sid = (s, j) => s.s || (k > 1 ? String(j + 1) : undefined);
    const max = spec._scaleMax ?? Math.max(0, ...spec.series.flatMap((s) => s.values));
    const ticks = K.ticks(max, { integer: spec.integer !== false });
    const left = K.axisLeft(ticks);
    const right = w - 2;
    const top = 18;
    const bottom = h - 24;
    const y = (v) => bottom - (v / ticks.top) * (bottom - top);
    const root = K.svg('g', { class: 'ch-bars' }, svg);
    K.yAxis(root, { ticks, y, left, right });
    const band = (right - left) / n;
    const groupW = Math.min(band * 0.7, k * 24 + (k - 1) * 2);
    const barW = (groupW - (k - 1) * 2) / k;
    const xs = spec.x.map((_, i) => left + band * (i + 0.5));
    const cols = xs.map((cx, i) => {
      const col = K.svg('g', { class: `ch-bars-col${animate ? ' ch-m-grow-y' : ''}` }, root);
      if (animate) col.style.setProperty('--i', K.step(i, n));
      spec.series.forEach((s, j) => {
        const v = s.values[i] ?? 0;
        const top = y(v);
        const d = K.bar(cx - groupW / 2 + j * (barW + 2), top, barW, bottom - top);
        if (d) K.svg('path', { class: 'ch-bars-bar', d, 'data-s': sid(s, j) }, col);
      });
      return col;
    });
    if (k === 1 && spec.labels !== 'none') {
      const v = spec.series[0].values;
      const iMax = v.indexOf(Math.max(...v));
      for (const i of new Set([iMax, n - 1])) {
        if (v[i] > 0) {
          const t = K.svg('text', { class: 'ch-figure-label', x: xs[i], y: y(v[i]) - 6, 'text-anchor': 'middle' }, root);
          t.textContent = K.num(spec.integer === false ? v[i] : Math.round(v[i]));
          if (animate) K.after(t);
        }
      }
    }
    K.xLabels(root, { labels: spec.x, xs, y: h - 6, left: 0, right: w });
    const peak = (i) => Math.max(...spec.series.map((s) => s.values[i] ?? 0));
    return {
      count: n,
      nearest: (px) => (px < left || px > right ? -1 : Math.min(n - 1, Math.floor((px - left) / band))),
      anchor: (i) => ({ x: xs[i], y: y(peak(i)) - 4 }),
      highlight(i) {
        root.classList.toggle('is-dim', i >= 0);
        cols.forEach((c, j) => c.classList.toggle('is-hot', j === i));
      },
      tip: (i) => ({
        when: spec.xFull?.[i] || spec.x[i],
        rows: spec.series.map((s, j) => ({ v: K.val(s.values[i] ?? 0, spec.unit), name: s.name, s: sid(s, j) })),
      }),
    };
  },
};
