/* Stacked bars: the parts of each day's total. Two to four series in fixed order from the baseline up, 2 px of ground
   between parts, only the top of the stack rounded. Verdict series may be hatched (由模型判断) or hollow (无结论). */
const TYPES = (CH.chartTypes = CH.chartTypes || {});
const totalAt = (spec, i) => spec.series.reduce((n, s) => n + (s.values[i] ?? 0), 0);
const sid = (s, j) => s.s || String(j + 1);
TYPES.stack = {
  height: 190,
  scaleMax: (spec) => Math.max(0, ...spec.x.map((_, i) => totalAt(spec, i))),
  legend: (spec) => spec.series.map((s, j) => ({ name: s.name, s: sid(s, j), hatched: s.hatched, hollow: s.hollow })),
  summary(spec) {
    const t = spec.x.map((_, i) => totalAt(spec, i));
    const i = t.indexOf(Math.max(...t));
    return `${spec.series.map((s) => s.name).join('、')}；合计最高 ${CH.fmt.num(t[i])}，在 ${spec.x[i]}；最新 ${CH.fmt.num(t[t.length - 1])}`;
  },
  table(spec) {
    const n = spec.series.length;
    return {
      caption: spec.title,
      head: [spec.xLabel || '日期', ...spec.series.map((s) => s.name), spec.unit ? `合计（${spec.unit}）` : '合计'],
      rows: spec.x.map((x, i) => [spec.xFull?.[i] || x, ...spec.series.map((s) => CH.chart.num(s.values[i] ?? 0)), CH.chart.num(totalAt(spec, i))]),
      numeric: Array.from({ length: n + 1 }, (_, i) => i + 1),
    };
  },
  draw({ spec, svg, w, h, K, animate }) {
    const n = spec.x.length;
    const totals = spec.x.map((_, i) => totalAt(spec, i));
    const ticks = K.ticks(spec._scaleMax ?? Math.max(0, ...totals), { integer: spec.integer !== false });
    const left = K.axisLeft(ticks);
    const right = w - 2;
    const top = 18;
    const bottom = h - 24;
    const y = (v) => bottom - (v / ticks.top) * (bottom - top);
    const root = K.svg('g', { class: 'ch-stack' }, svg);
    /* Hatching for verdicts a model gave: one pattern per hatched series, coloured by its own data-s. */
    const defs = K.svg('defs', {}, root);
    const hatch = {};
    spec.series.forEach((s, j) => {
      if (!s.hatched) return;
      const id = CH.uid('ch-hatch');
      const p = K.svg('pattern', { id, width: 4, height: 4, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
      K.svg('rect', { class: 'ch-stack-hatch', width: 4, height: 4, 'data-s': sid(s, j) }, p);
      K.svg('rect', { class: 'ch-stack-stripe', width: 1.6, height: 4, 'data-s': sid(s, j) }, p);
      hatch[j] = id;
    });
    K.yAxis(root, { ticks, y, left, right });
    const band = (right - left) / n;
    const barW = Math.min(24, band * 0.62);
    const xs = spec.x.map((_, i) => left + band * (i + 0.5));
    const cols = xs.map((cx, i) => {
      const col = K.svg('g', { class: `ch-stack-col${animate ? ' ch-m-grow-y' : ''}` }, root);
      if (animate) col.style.setProperty('--i', K.step(i, n));
      const parts = spec.series.map((s, j) => ({ s, j, v: s.values[i] ?? 0 })).filter((p) => p.v > 0);
      let sum = 0;
      parts.forEach((p, idx) => {
        const base = y(sum) - (idx ? 2 : 0);
        sum += p.v;
        const topY = y(sum);
        const hh = Math.max(1, base - topY);
        const x0 = cx - barW / 2;
        const last = idx === parts.length - 1;
        const inset = p.s.hollow ? 0.75 : 0;
        const d = last
          ? K.bar(x0 + inset, topY + inset, barW - inset * 2, hh - inset * 2)
          : `M${x0 + inset},${topY + inset}h${barW - inset * 2}v${hh - inset * 2}h${-(barW - inset * 2)}Z`;
        const seg = K.svg('path', { class: `ch-stack-seg${p.s.hollow ? ' is-hollow' : ''}`, d, 'data-s': sid(p.s, p.j) }, col);
        if (hatch[p.j]) { seg.style.setProperty('fill', `url(#${hatch[p.j]})`); seg.classList.add('is-hatched'); }
      });
      return col;
    });
    const iMax = totals.indexOf(Math.max(...totals));
    for (const i of new Set([iMax, n - 1])) {
      if (totals[i] > 0) {
        const t = K.svg('text', { class: 'ch-figure-label', x: xs[i], y: y(totals[i]) - 6, 'text-anchor': 'middle' }, root);
        t.textContent = K.num(Math.round(totals[i]));
        if (animate) K.after(t);
      }
    }
    K.xLabels(root, { labels: spec.x, xs, y: h - 6, left: 0, right: w });
    return {
      count: n,
      nearest: (px) => (px < left || px > right ? -1 : Math.min(n - 1, Math.floor((px - left) / band))),
      anchor: (i) => ({ x: xs[i], y: y(totals[i]) - 4 }),
      highlight(i) {
        root.classList.toggle('is-dim', i >= 0);
        cols.forEach((c, j) => c.classList.toggle('is-hot', j === i));
      },
      tip: (i) => ({
        when: spec.xFull?.[i] || spec.x[i],
        rows: spec.series.map((s, j) => ({ v: K.val(s.values[i] ?? 0, spec.unit), name: s.name, s: sid(s, j), hatched: s.hatched, hollow: s.hollow })),
        foot: `合计 ${K.val(totals[i], spec.unit)}`,
      }),
    };
  },
};
