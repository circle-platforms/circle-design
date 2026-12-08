/* Sparkline: a trend the size of a word. <svg class="ch-spark" data-spark='{"kind":"bars","values":[…]}'>
   Bars: the current period in the area colour, the rest in the grid colour. Line: 1.5 px with a dot on the latest.
   It reads its own size, so it fits a stat tile, a table cell or a list row. The first time it is seen the bars
   grow (or the line draws and its dot pops); svg._spark.update(values) moves it to new numbers. */
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); parent.append(e); return e; };
const num = (v) => CH.fmt.num(Math.round(v * 100) / 100);
const step = (i, n) => Math.round((i / Math.max(1, n - 1)) * Math.min(n - 1, 10));

CH.init('.ch-spark[data-spark]', (svg) => {
  let spec;
  try { spec = JSON.parse(svg.dataset.spark); } catch { return; }
  const label = () => {
    const v = spec.values || [];
    if (spec.label && v.length) {
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', `${spec.label}，最高 ${num(Math.max(...v))}，最新 ${num(v[v.length - 1])}${spec.unit ? ' ' + spec.unit : ''}`);
    } else svg.setAttribute('aria-hidden', 'true');
  };
  label();
  let lastW = 0;
  let seen = false;
  const draw = (values, animate) => {
    const box = svg.getBoundingClientRect();
    const w = Math.floor(box.width);
    const h = Math.floor(box.height) || 28;
    const n = values.length;
    if (!w || !n) return;
    lastW = w;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.replaceChildren();
    const max = Math.max(...spec.values, spec.max ?? 0) || 1;
    if ((spec.kind || 'bars') === 'bars') {
      const gap = n > 40 ? 1 : 2;
      const bw = Math.max(1, Math.min(24, (w - gap * (n - 1)) / n));
      const current = spec.current ?? 1;
      values.forEach((x, i) => {
        const hh = x > 0 ? Math.max(2, (x / max) * h) : 1;
        const x0 = i * (bw + gap);
        const r = Math.min(2, bw / 2, hh);
        const y = h - hh;
        const bar = el('path', { class: `${i >= n - current ? 'ch-spark-now' : 'ch-spark-base'}${animate ? ' ch-m-grow-y' : ''}`, d: `M${x0},${h}V${y + r}Q${x0},${y} ${x0 + r},${y}H${x0 + bw - r}Q${x0 + bw},${y} ${x0 + bw},${y + r}V${h}Z` }, svg);
        if (animate) bar.style.setProperty('--i', step(i, n));
      });
    } else {
      const top = 3;
      const bottom = h - 3;
      const x = (i) => (n === 1 ? w / 2 : 3 + (i / (n - 1)) * (w - 6));
      const y = (val) => bottom - (val / max) * (bottom - top);
      const d = values.map((val, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(val).toFixed(1)}`).join('');
      const later = (node, cls, share) => { node.classList.add(cls); node.style.setProperty('animation-delay', `calc(var(--dur-grow) * ${share})`); };
      if (spec.area !== false) { const a = el('path', { class: 'ch-spark-area', d: `${d}L${x(n - 1)},${h}L${x(0)},${h}Z` }, svg); if (animate) later(a, 'ch-m-fade', 0.5); }
      el('path', { class: `ch-spark-line${animate ? ' ch-m-drawline' : ''}`, d, pathLength: 1 }, svg);
      const dot = el('circle', { class: 'ch-spark-dot', cx: x(n - 1), cy: y(values[n - 1]), r: 2.5 }, svg);
      if (animate) later(dot, 'ch-m-pop', 1);
    }
  };
  new ResizeObserver(() => { const w = Math.floor(svg.getBoundingClientRect().width); if (seen && w !== lastW) draw(spec.values, false); }).observe(svg);
  CH.inView(svg, () => { seen = true; draw(spec.values, CH.motionOK()); }, { threshold: 0.1 });
  svg._spark = {
    redraw: (animate) => { if (seen) draw(spec.values, animate); },
    /* New numbers travel from the old ones over --dur-slow. */
    update(values) {
      const from = spec.values.slice();
      spec = { ...spec, values };
      svg.dataset.spark = JSON.stringify(spec);
      label();
      const ms = CH.dur('dur-slow', svg);
      if (!seen || !ms || !CH.motionOK() || from.length !== values.length) { draw(values, false); return; }
      const t0 = performance.now();
      const frame = (now) => {
        const p = Math.min(1, (now - t0) / ms);
        const e = 1 - Math.pow(1 - p, 3);
        draw(values.map((v, i) => from[i] + (v - from[i]) * e), false);
        if (p < 1) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    },
  };
});
document.addEventListener('ch:replay', (e) => {
  for (const s of e.target.querySelectorAll?.('.ch-spark') || []) s._spark?.redraw(CH.motionOK());
});
