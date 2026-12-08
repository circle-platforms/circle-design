/* Histogram: how durations are spread. Bins span their ranges with 2 px of ground between them, a line marks the
   median (and, if given, the time nine in ten stay under). Bins are ranges, not categories, so they keep their width. */
const TYPES = (CH.chartTypes = CH.chartTypes || {});
const fmt = (v) => CH.fmt.num(Math.round(v * 100) / 100);
TYPES.histo = {
  height: 200,
  legend: () => [],
  summary(spec) {
    const parts = [`中位数 ${fmt(spec.median)} ${spec.unit}`];
    if (spec.p90 != null) parts.push(`90% 不超过 ${fmt(spec.p90)} ${spec.unit}`);
    return parts.join('，');
  },
  table(spec) {
    const total = spec.bins.reduce((n, b) => n + b[2], 0) || 1;
    return {
      caption: spec.title,
      head: [`用时（${spec.unit}）`, spec.name || '次数', '占比'],
      rows: spec.bins.map(([a, b, c]) => [`${fmt(a)}–${fmt(b)}`, CH.fmt.num(c), `${Math.round((c / total) * 100)}%`]),
      numeric: [1, 2],
    };
  },
  draw({ spec, svg, w, h, K, animate }) {
    const bins = spec.bins;
    const n = bins.length;
    const total = bins.reduce((s, b) => s + b[2], 0) || 1;
    const ticks = K.ticks(Math.max(0, ...bins.map((b) => b[2])));
    const left = K.axisLeft(ticks);
    const right = w - 4;
    const top = spec.p90 != null ? 40 : 26;
    const bottom = h - 24;
    const lo = bins[0][0];
    const hi = bins[n - 1][1];
    const X = (v) => left + ((v - lo) / (hi - lo)) * (right - left);
    const y = (v) => bottom - (v / ticks.top) * (bottom - top);
    const root = K.svg('g', { class: 'ch-histo' }, svg);
    K.yAxis(root, { ticks, y, left, right });
    const cols = bins.map(([a, b, c], i) => {
      const col = K.svg('g', { class: `ch-histo-col${animate ? ' ch-m-grow-y' : ''}` }, root);
      if (animate) col.style.setProperty('--i', K.step(i, n));
      const x0 = X(a) + 1;
      const yy = y(c);
      const d = K.bar(x0, yy, X(b) - X(a) - 2, bottom - yy);
      if (d) K.svg('path', { class: 'ch-histo-bin', d }, col);
      return col;
    });
    const edges = [lo, ...bins.map((b) => b[1])];
    K.xLabels(root, { labels: edges.map(fmt), xs: edges.map(X), y: h - 6, left: 0, right: w });
    const mark = (v, label, row, dashed) => {
      const x = K.crisp(X(v));
      const line = K.svg('line', { class: `ch-histo-mark${dashed ? ' is-dashed' : ''}`, x1: x, x2: x, y1: row - 4, y2: bottom }, root);
      const wLabel = K.textW(label);
      const anchor = x + 6 + wLabel > right ? 'end' : 'start';
      const text = K.svg('text', { class: 'ch-histo-note', x: anchor === 'end' ? x - 6 : x + 6, y: row, 'dominant-baseline': 'middle', 'text-anchor': anchor }, root);
      text.textContent = label;
      if (animate) { K.after(line, 'ch-m-fade', 1); K.after(text, 'ch-m-fade', 1); }
    };
    mark(spec.median, `中位数 ${fmt(spec.median)} ${spec.unit}`, 10, false);
    if (spec.p90 != null) mark(spec.p90, `90% 不超过 ${fmt(spec.p90)} ${spec.unit}`, 26, true);
    return {
      count: n,
      nearest: (px) => {
        if (px < left || px > right) return -1;
        const v = lo + ((px - left) / (right - left)) * (hi - lo);
        const i = bins.findIndex((b) => v >= b[0] && v < b[1]);
        return i < 0 ? n - 1 : i;
      },
      anchor: (i) => ({ x: (X(bins[i][0]) + X(bins[i][1])) / 2, y: y(bins[i][2]) - 4 }),
      highlight(i) {
        root.classList.toggle('is-dim', i >= 0);
        cols.forEach((c, j) => c.classList.toggle('is-hot', j === i));
      },
      tip: (i) => ({
        when: `${fmt(bins[i][0])}–${fmt(bins[i][1])} ${spec.unit}`,
        rows: [{ v: K.val(bins[i][2], spec.countUnit), name: spec.name || '次数' }],
        foot: `占 ${Math.round((bins[i][2] / total) * 100)}%`,
      }),
    };
  },
};
