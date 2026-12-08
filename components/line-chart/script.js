/* Line chart: trends over days. 2 px round lines, an 8 px dot with a 2 px ground ring at the latest point, a 10 % wash
   under a single series. Up to four series are named at the line ends; the crosshair snaps to the nearest day. */
const TYPES = (CH.chartTypes = CH.chartTypes || {});
TYPES.line = {
  height: 200,
  lineLegend: true,
  legend: (spec) => (spec.series.length > 1 ? spec.series.map((s, j) => ({ name: s.name, s: s.s || String(j + 1) })) : []),
  summary(spec) {
    return spec.series.map((s) => `${s.name}最新 ${CH.fmt.num(s.values[s.values.length - 1])}${spec.unit ? ' ' + spec.unit : ''}`).join('，');
  },
  table(spec) {
    return {
      caption: spec.title,
      head: [spec.xLabel || '日期', ...spec.series.map((s) => (spec.unit ? `${s.name}（${spec.unit}）` : s.name))],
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
    const fmt = (v) => K.num(v);
    const left = K.axisLeft(ticks, fmt);
    const named = k > 1 && k <= 4 && spec.endLabels !== false;
    const right = w - (named ? Math.ceil(Math.max(...spec.series.map((s) => K.textW(s.name)))) + 16 : k === 1 ? 30 : 8);
    const top = 12;
    const bottom = h - 24;
    const y = (v) => bottom - (v / ticks.top) * (bottom - top);
    const xs = spec.x.map((_, i) => (n === 1 ? (left + right) / 2 : left + (i / (n - 1)) * (right - left)));
    const root = K.svg('g', { class: 'ch-lines' }, svg);
    K.yAxis(root, { ticks, y, left, right, fmt });
    const ends = [];
    spec.series.forEach((s, j) => {
      const g = K.svg('g', { 'data-s': sid(s, j) }, root);
      const pts = s.values.map((v, i) => [xs[i], y(v ?? 0)]);
      const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
      if (k === 1 && spec.area !== false) {
        const area = K.svg('path', { class: 'ch-lines-area', d: `${d}L${xs[n - 1]},${bottom}L${xs[0]},${bottom}Z` }, g);
        if (animate) K.after(area, 'ch-m-fade', 0.45);
      }
      const line = K.svg('path', { class: `ch-lines-line${animate ? ' ch-m-drawline' : ''}`, d, pathLength: 1 }, g);
      if (animate) line.style.setProperty('--i', j);
      const [lx, ly] = pts[n - 1];
      const dot = K.svg('circle', { class: 'ch-figure-dot', cx: lx, cy: ly, r: 4 }, g);
      if (animate) { K.after(dot, 'ch-m-pop', 1); dot.style.setProperty('transform-box', 'fill-box'); dot.style.setProperty('transform-origin', 'center'); }
      ends.push({ s, j, y: ly });
    });
    if (named) {
      /* Names at the line ends, nudged apart when two ends are within 14 px. */
      const order = [...ends].sort((a, b) => a.y - b.y);
      for (let i = 1; i < order.length; i++) if (order[i].y - order[i - 1].y < 14) order[i].y = order[i - 1].y + 14;
      const overflow = order.length ? Math.max(0, order[order.length - 1].y - bottom) : 0;
      for (const e of order) {
        const t = K.svg('text', { class: 'ch-figure-name', x: right + 10, y: e.y - overflow, 'dominant-baseline': 'middle' }, root);
        t.textContent = e.s.name;
        if (animate) K.after(t, 'ch-m-fade', 1);
      }
    } else if (k === 1) {
      const v = spec.series[0].values;
      const t = K.svg('text', { class: 'ch-figure-label', x: xs[n - 1] + 8, y: y(v[n - 1]), 'dominant-baseline': 'middle' }, root);
      t.textContent = K.num(spec.integer === false ? v[n - 1] : Math.round(v[n - 1]));
      if (animate) K.after(t, 'ch-m-fade', 1);
    }
    const cross = K.svg('line', { class: 'ch-figure-cross', x1: 0, x2: 0, y1: top, y2: bottom, visibility: 'hidden' }, root);
    const dots = spec.series.map((s, j) => K.svg('circle', { class: 'ch-figure-dot', r: 4, 'data-s': sid(s, j), visibility: 'hidden' }, root));
    K.xLabels(root, { labels: spec.x, xs, y: h - 6, left: 0, right: w });
    const step = n > 1 ? (right - left) / (n - 1) : right - left;
    return {
      count: n,
      nearest: (px) => (px < left - step / 2 || px > right + step / 2 ? -1 : Math.max(0, Math.min(n - 1, Math.round((px - left) / (step || 1))))),
      anchor: (i) => ({ x: xs[i], y: Math.min(...spec.series.map((s) => y(s.values[i] ?? 0))) - 6 }),
      highlight(i) {
        const on = i >= 0;
        cross.setAttribute('visibility', on ? 'visible' : 'hidden');
        root.classList.toggle('is-hover', on);
        if (!on) { for (const d of dots) d.setAttribute('visibility', 'hidden'); return; }
        const x = K.crisp(xs[i]);
        cross.setAttribute('x1', x);
        cross.setAttribute('x2', x);
        spec.series.forEach((s, j) => {
          dots[j].setAttribute('cx', xs[i]);
          dots[j].setAttribute('cy', y(s.values[i] ?? 0));
          dots[j].setAttribute('visibility', 'visible');
        });
      },
      tip: (i) => ({
        line: true,
        when: spec.xFull?.[i] || spec.x[i],
        rows: spec.series.map((s, j) => ({ v: K.val(s.values[i] ?? 0, spec.unit), name: s.name, s: sid(s, j) })),
      }),
    };
  },
};
