/* Line chart: trends over days or over the last 24 hours. 2 px round lines, an 8 px dot with a 2 px ground ring at the
   latest reading, a 10 % wash under a single series. Up to four series are named at the line ends; the crosshair snaps
   to the nearest point.
   A value of null is a stretch nobody has a reading for: the line breaks there and a grey band says 未知; it is never
   drawn as 0. marks: [{ i, label, side }] draws a moment as a vertical line (异常退出, 请求开始); pins: [{ i, v, label }] a
   known value off the sampled line (崩溃报告 1.9 GB). */
const TYPES = (CH.chartTypes = CH.chartTypes || {});
const known = (v) => v !== null && v !== undefined;
TYPES.line = {
  height: 200,
  lineLegend: true,
  legend: (spec) => (spec.series.length > 1 ? spec.series.map((s, j) => ({ name: s.name, s: s.s || String(j + 1) })) : []),
  summary(spec) {
    return spec.series.map((s) => {
      const last = s.values.findLast(known);
      return `${s.name}最新 ${known(last) ? CH.fmt.num(last) + (spec.unit ? ' ' + spec.unit : '') : '未知'}`;
    }).join('，');
  },
  table(spec) {
    return {
      caption: spec.title,
      head: [spec.xLabel || '日期', ...spec.series.map((s) => s.column || (spec.unit ? `${s.name}（${spec.unit}）` : s.name))],
      rows: spec.x.map((x, i) => [spec.xFull?.[i] || x, ...spec.series.map((s) => (known(s.values[i]) ? CH.chart.num(s.values[i]) : '未知'))]),
      numeric: spec.series.map((_, i) => i + 1),
    };
  },
  draw({ spec, svg, w, h, K, animate }) {
    const n = spec.x.length;
    const k = spec.series.length;
    const sid = (s, j) => s.s || (k > 1 ? String(j + 1) : undefined);
    const readings = spec.series.flatMap((s) => s.values.filter(known)).concat((spec.pins || []).map((p) => p.v));
    const max = spec._scaleMax ?? Math.max(0, ...readings);
    const ticks = K.ticks(max, { integer: spec.integer !== false });
    const fmt = (v) => K.num(v);
    const left = K.axisLeft(ticks, fmt);
    const named = k > 1 && k <= 4 && spec.endLabels !== false;
    const right = w - (named ? Math.ceil(Math.max(...spec.series.map((s) => K.textW(s.name)))) + 16 : k === 1 ? 30 : 8);
    const top = 12;
    const bottom = h - 24;
    const y = (v) => bottom - (Math.min(v, ticks.top) / ticks.top) * (bottom - top);
    const xs = spec.x.map((_, i) => (n === 1 ? (left + right) / 2 : left + (i / (n - 1)) * (right - left)));
    const root = K.svg('g', { class: 'ch-lines' }, svg);
    K.yAxis(root, { ticks, y, left, right, fmt });

    /* Stretches where no series has a reading: a band from the last reading before to the first after, and 未知 when it fits. */
    let from = null;
    for (let i = 0; i <= n; i++) {
      const empty = i < n && spec.series.every((s) => !known(s.values[i]));
      if (empty && from === null) from = i;
      if (!empty && from !== null) {
        const x0 = xs[Math.max(0, from - 1)], x1 = xs[Math.min(n - 1, i)];
        K.svg('rect', { class: 'ch-lines-gap', x: x0, y: top, width: Math.max(1, x1 - x0), height: bottom - top }, root);
        if (x1 - x0 >= 32) K.svg('text', { class: 'ch-figure-name ch-lines-unknown', x: (x0 + x1) / 2, y: (top + bottom) / 2, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, root).textContent = '未知';
        from = null;
      }
    }

    const ends = [];
    spec.series.forEach((s, j) => {
      const g = K.svg('g', { 'data-s': sid(s, j) }, root);
      const runs = [];
      let run = null;
      s.values.forEach((v, i) => { if (!known(v)) { run = null; return; } if (!run) runs.push((run = [])); run.push([xs[i], y(v)]); });
      for (const pts of runs) {
        const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
        if (k === 1 && spec.area !== false) {
          const area = K.svg('path', { class: 'ch-lines-area', d: `${d}L${pts[pts.length - 1][0]},${bottom}L${pts[0][0]},${bottom}Z` }, g);
          if (animate) K.after(area, 'ch-m-fade', 0.45);
        }
        const line = K.svg('path', { class: `ch-lines-line${animate ? ' ch-m-drawline' : ''}`, d, pathLength: 1 }, g);
        if (animate) line.style.setProperty('--i', j);
      }
      const last = s.values.findLastIndex(known);
      if (last < 0) return;
      const dot = K.svg('circle', { class: 'ch-figure-dot', cx: xs[last], cy: y(s.values[last]), r: 4 }, g);
      if (animate) { K.after(dot, 'ch-m-pop', 1); dot.style.setProperty('transform-box', 'fill-box'); dot.style.setProperty('transform-origin', 'center'); }
      ends.push({ s, j, y: y(s.values[last]), x: xs[last], v: s.values[last] });
    });

    /* Moments and pinned values, in the failure colour: they mark what went wrong. */
    for (const m of spec.marks || []) {
      const x = K.crisp(xs[m.i]);
      K.svg('line', { class: 'ch-lines-mark', x1: x, x2: x, y1: top, y2: bottom }, root);
      if (m.label) {
        const leftSide = m.side === 'left';
        K.svg('text', { class: 'ch-figure-label ch-lines-mark-label', x: x + (leftSide ? -4 : 4), y: m.low ? bottom - 6 : top + 10, 'text-anchor': leftSide ? 'end' : 'start' }, root).textContent = m.label;
      }
    }
    for (const p of spec.pins || []) {
      K.svg('circle', { class: 'ch-lines-pin', cx: xs[p.i], cy: y(p.v), r: 4 }, root);
      K.svg('text', { class: 'ch-figure-label', x: xs[p.i], y: top - 2, 'text-anchor': 'end' }, root).textContent = p.label;
    }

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
    } else if (k === 1 && ends.length && spec.endValue !== false) {
      const e = ends[0];
      const t = K.svg('text', { class: 'ch-figure-label', x: e.x + 8, y: e.y, 'dominant-baseline': 'middle' }, root);
      t.textContent = K.num(spec.integer === false ? e.v : Math.round(e.v));
      if (animate) K.after(t, 'ch-m-fade', 1);
    }
    const cross = K.svg('line', { class: 'ch-figure-cross', x1: 0, x2: 0, y1: top, y2: bottom, visibility: 'hidden' }, root);
    const dots = spec.series.map((s, j) => K.svg('circle', { class: 'ch-figure-dot', r: 4, 'data-s': sid(s, j), visibility: 'hidden' }, root));
    K.xLabels(root, { labels: spec.x, xs, y: h - 6, left: 0, right: w });
    const step = n > 1 ? (right - left) / (n - 1) : right - left;
    return {
      count: n,
      nearest: (px) => (px < left - step / 2 || px > right + step / 2 ? -1 : Math.max(0, Math.min(n - 1, Math.round((px - left) / (step || 1))))),
      anchor: (i) => ({ x: xs[i], y: Math.min(bottom, ...spec.series.filter((s) => known(s.values[i])).map((s) => y(s.values[i]))) - 6 }),
      highlight(i) {
        const on = i >= 0;
        cross.setAttribute('visibility', on ? 'visible' : 'hidden');
        root.classList.toggle('is-hover', on);
        if (!on) { for (const d of dots) d.setAttribute('visibility', 'hidden'); return; }
        const x = K.crisp(xs[i]);
        cross.setAttribute('x1', x);
        cross.setAttribute('x2', x);
        spec.series.forEach((s, j) => {
          const v = s.values[i];
          dots[j].setAttribute('visibility', known(v) ? 'visible' : 'hidden');
          if (!known(v)) return;
          dots[j].setAttribute('cx', xs[i]);
          dots[j].setAttribute('cy', y(v));
        });
      },
      tip: (i) => ({
        line: true,
        when: spec.xFull?.[i] || spec.x[i],
        rows: spec.series.map((s, j) => ({ v: known(s.values[i]) ? K.val(s.values[i], spec.unit) : '未知', name: s.name, s: sid(s, j) })),
      }),
    };
  },
};
