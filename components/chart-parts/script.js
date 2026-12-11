/* icons: chart-column table-2 */
/* Chart kit. Every chart has one anatomy and is read one way.
   <figure class="ch-figure" data-chart='{…}'> becomes: title and note, a legend when there are two or more series,
   a [图表 | 表格] switch, the plot (one tab stop; ← → step through the data, the pointer finds the nearest point),
   the tip, and the same numbers as a data table.
   Chart types register a renderer in CH.chartTypes; this script loads after them and mounts every figure.
   Static marks anywhere can carry data-tip="第一行\n其余各行" (or the same JSON a renderer returns) and share the tip. */
const NS = 'http://www.w3.org/2000/svg';
const K = (CH.chart = CH.chart || {});
const TYPES = (CH.chartTypes = CH.chartTypes || {});

K.svg = (tag, attrs = {}, parent) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null && v !== false) el.setAttribute(k, v);
  parent?.append(el);
  return el;
};
K.html = (tag, cls, text) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined && text !== null) el.textContent = text;
  return el;
};
K.num = (v) => CH.fmt.num(Math.round(v * 100) / 100);
K.val = (v, unit) => (unit ? `${K.num(v)} ${unit}` : K.num(v));
/* Approximate widths, enough to reserve margins: 11 px mono, 12 px text with Chinese at full width. */
K.monoW = (s) => String(s).length * 6.7;
K.textW = (s) => [...String(s)].reduce((w, c) => w + (/[⺀-￯]/.test(c) ? 12 : 6.9), 0);
K.crisp = (v) => Math.round(v) + 0.5;

/* Round ticks: steps of 1, 2 or 5 × 10ⁿ (2.5 too for fractions), three to five of them, the least headroom wins:
   47 → 0 10 20 30 40 50, 1,860 → 0 500 … 2,000, 1.7 → 0 0.5 … 2. */
K.ticks = (max, { integer = true, fewest = 3, most = 5 } = {}) => {
  if (!(max > 0)) return { top: 4, values: [0, 1, 2, 3, 4] };
  const base = 10 ** Math.floor(Math.log10(max));
  const options = [];
  for (const p of [base / 100, base / 10, base, base * 10]) {
    for (const m of integer ? [1, 2, 5] : [1, 2, 2.5, 5]) {
      const s = m * p;
      if (integer && (s < 1 || Math.abs(s - Math.round(s)) > 1e-9)) continue;
      const n = Math.ceil(max / s - 1e-9);
      if (n >= fewest && n <= most) options.push({ s, n, waste: n * s - max });
    }
  }
  options.sort((a, b) => a.waste - b.waste || a.n - b.n);
  let best = options[0];
  if (!best) { const s = integer ? Math.max(1, Math.ceil(max / most)) : max / most; best = { s, n: Math.ceil(max / s - 1e-9) }; }
  const values = Array.from({ length: best.n + 1 }, (_, i) => Math.round(i * best.s * 1e6) / 1e6);
  return { top: values[values.length - 1], values };
};

/* A bar: square on the baseline, a 4 px radius at its value end. */
K.bar = (x, y, w, h, r = 4) => {
  if (!(w > 0 && h > 0)) return '';
  r = Math.min(r, w / 2, h);
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
};

/* Value axis: horizontal grid only, round labels in small mono on the left. */
K.yAxis = (g, { ticks, y, left, right, fmt = K.num }) => {
  for (const v of ticks.values) {
    const yy = K.crisp(y(v));
    K.svg('line', { class: v === 0 ? 'ch-figure-base' : 'ch-figure-grid', x1: left, x2: right, y1: yy, y2: yy }, g);
    K.svg('text', { class: 'ch-figure-tick', x: left - 8, y: yy, 'text-anchor': 'end', 'dominant-baseline': 'middle' }, g).textContent = fmt(v);
  }
};
K.axisLeft = (ticks, fmt = K.num) => Math.ceil(Math.max(...ticks.values.map((v) => K.monoW(fmt(v))))) + 12;

/* Category labels under the plot. When they would collide, every k-th one, counted back from the latest. */
K.xLabels = (g, { labels, xs, y, left = 0, right = Infinity, every = 0 }) => {
  const widest = Math.max(...labels.map((l) => K.monoW(l)));
  const gap = xs.length > 1 ? Math.abs(xs[1] - xs[0]) : Infinity;
  const step = every || Math.max(1, Math.ceil((widest + 12) / gap));
  const last = labels.length - 1;
  labels.forEach((l, i) => {
    if ((last - i) % step) return;
    const w = K.monoW(l);
    let anchor = 'middle';
    if (xs[i] + w / 2 > right) anchor = 'end';
    else if (xs[i] - w / 2 < left) anchor = 'start';
    K.svg('text', { class: 'ch-figure-tick', x: anchor === 'end' ? Math.min(xs[i] + 4, right) : xs[i], y, 'text-anchor': anchor }, g).textContent = l;
  });
};

/* Legend: squares for bars and areas, short strokes for lines; hatched or hollow keys for verdict kinds. */
K.legend = (items, { line = false } = {}) => {
  const ul = K.html('ul', `ch-legend${line ? ' ch-legend--line' : ''}`);
  for (const it of items) {
    const li = K.html('li', 'ch-legend-item', it.name);
    if (it.s) li.dataset.s = it.s;
    for (const f of ['hatched', 'hollow']) if (it[f]) li.classList.add(`is-${f}`);
    ul.append(li);
  }
  return ul;
};

/* Table view: the same numbers as a data table (numbers right-aligned in mono, the header stays on top). */
K.table = ({ caption, head, rows, numeric = [] }) => {
  const wrap = K.html('div', 'ch-table-wrap ch-table-wrap--fixed');
  const scroll = K.html('div', 'ch-table-scroll');
  scroll.tabIndex = 0;
  scroll.setAttribute('role', 'region');
  scroll.setAttribute('aria-label', `${caption || '图表'}的数据`);
  const t = K.html('table', 'ch-table');
  if (caption) t.append(K.html('caption', 'ch-visually-hidden', caption));
  const hr = t.createTHead().insertRow();
  head.forEach((h, i) => { const th = K.html('th', numeric.includes(i) ? 'is-num' : null, h); th.scope = 'col'; hr.append(th); });
  const tb = t.createTBody();
  for (const r of rows) {
    const tr = tb.insertRow();
    r.forEach((c, i) => tr.append(K.html('td', numeric.includes(i) ? 'is-num' : i ? null : 'is-nowrap', c)));
  }
  scroll.append(t);
  wrap.append(scroll);
  return wrap;
};

/* [图表 | 表格]: a small icon segmented control at the end of the title row. The segmented control's own script
   gives it the keyboard (arrows switch) and the glide; readers hear which of the two is checked. */
K.switcher = () => {
  const seg = K.html('div', 'ch-seg ch-seg--sm ch-figure-switch');
  seg.setAttribute('role', 'radiogroup');
  seg.setAttribute('aria-label', '显示方式');
  for (const [value, name, icon] of [['chart', '图表', 'chart-column'], ['table', '表格', 'table-2']]) {
    const id = CH.uid('ch-view');
    const b = K.html('button');
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(value === 'chart'));
    b.setAttribute('aria-label', name);
    b.setAttribute('interestfor', id);
    b.dataset.value = value;
    b.innerHTML = CH.icon(icon, 14);
    const tip = K.html('div', 'ch-tooltip', name);
    tip.id = id;
    tip.setAttribute('popover', 'hint');
    seg.append(b, tip);
  }
  return seg;
};

/* Switching views: both sit in one grid cell; the old one blurs out as the new one blurs in, and the box eases from
   one height to the other. Works for any root holding a .ch-figure-switch and a .ch-figure-body with
   [data-view="chart"] and [data-view="table"] children (charts built here, timelines and strips built on a server). */
K.views = (root) => {
  const seg = root.querySelector('.ch-figure-switch');
  const body = root.querySelector('.ch-figure-body');
  if (!seg || !body || seg._views) return;
  seg._views = true;
  seg.addEventListener('ch-change', (e) => {
    const next = body.querySelector(`:scope > [data-view="${e.detail.value}"]`);
    const prev = [...body.children].find((v) => v !== next && !v.hidden);
    if (!next || !prev) return;
    K.hideTip();
    const ms = CH.motionOK() ? CH.dur('dur-slow', body) : 0;
    const h0 = body.getBoundingClientRect().height;
    clearTimeout(body._t);
    for (const v of body.children) v.classList.remove('is-entering', 'is-leaving');
    next.hidden = false;
    if (!ms) { prev.hidden = true; return; }
    const h1 = next.getBoundingClientRect().height;
    body.classList.add('is-switching');
    body.style.setProperty('height', `${h0}px`);
    void body.offsetHeight;
    body.style.setProperty('height', `${h1}px`);
    prev.classList.add('is-leaving');
    next.classList.add('is-entering');
    body._t = setTimeout(() => {
      prev.hidden = true;
      prev.classList.remove('is-leaving');
      next.classList.remove('is-entering');
      body.classList.remove('is-switching');
      body.style.removeProperty('height');
    }, ms);
  });
};

/* The tip: one per page, in the top layer, above the data it describes. */
let tipEl;
K.tipEl = () => {
  if (tipEl?.isConnected) return tipEl;
  tipEl = K.html('div', 'ch-charttip');
  tipEl.setAttribute('popover', 'manual');
  tipEl.setAttribute('aria-hidden', 'true');
  document.body.append(tipEl);
  return tipEl;
};
K.showTip = (anchor, content, near) => {
  const el = K.tipEl();
  el.replaceChildren();
  el.classList.toggle('ch-charttip--line', !!content.line);
  if (typeof content === 'string') {
    content.split('\n').forEach((line, i) => el.append(K.html('div', i ? 'ch-charttip-line' : 'ch-charttip-head', line)));
  } else {
    if (content.head) el.append(K.html('div', 'ch-charttip-head', content.head));
    if (content.when) el.append(K.html('div', 'ch-charttip-when', content.when));
    for (const r of content.rows || []) {
      const row = K.html('div', 'ch-charttip-row');
      if (r.s) row.dataset.s = r.s;
      for (const f of ['hatched', 'hollow', 'plain']) if (r[f]) row.classList.add(`is-${f}`);
      row.append(K.html('b', 'ch-charttip-val', r.v), K.html('span', 'ch-charttip-name', r.name));
      el.append(row);
    }
    for (const line of content.lines || []) el.append(K.html('div', 'ch-charttip-line', line));
    if (content.foot) el.append(K.html('div', 'ch-charttip-foot', content.foot));
  }
  const themed = (near || anchor)?.closest?.('[data-theme]');
  if (themed && themed !== document.documentElement) el.dataset.theme = themed.dataset.theme;
  else delete el.dataset.theme;
  if (!el.matches(':popover-open')) el.showPopover();
  CH.place(anchor, el, { placement: 'top', gap: 10 });
  K.tipOwner = near || anchor;
};
K.hideTip = () => { K.tipOwner = null; if (tipEl?.matches(':popover-open')) tipEl.hidePopover(); };
K.tipText = (c) => (typeof c === 'string' ? c.replace(/\n/g, '，') : [c.head, c.when, ...(c.rows || []).map((r) => `${r.name} ${r.v}`), ...(c.lines || []), c.foot].filter(Boolean).join('，'));

/* One tab stop per plot. The pointer picks the nearest point, ← → (and ↑ ↓ on grids) step, Esc puts the tip away. */
K.interact = (plot, getApi) => {
  let cur = -1;
  const set = (i, keys) => {
    const api = getApi();
    if (!api?.count) return;
    cur = Math.max(0, Math.min(api.count - 1, i));
    api.highlight(cur);
    const tip = api.tip(cur);
    const p = api.anchor(cur);
    const r = plot.getBoundingClientRect();
    K.showTip({ x: r.left + p.x, y: r.top + p.y }, tip, plot);
    if (keys) CH.announce(K.tipText(tip));
  };
  const clear = () => { if (cur < 0) return; cur = -1; getApi()?.highlight(-1); if (K.tipOwner === plot) K.hideTip(); };
  plot.addEventListener('pointermove', (e) => {
    const api = getApi();
    if (!api?.count || e.pointerType === 'touch' && e.buttons) return;
    const r = plot.getBoundingClientRect();
    const i = api.nearest(e.clientX - r.left, e.clientY - r.top);
    if (i < 0) clear();
    else if (i !== cur || K.tipOwner !== plot) set(i, false);
  });
  plot.addEventListener('pointerleave', clear);
  plot.addEventListener('focus', () => { if (plot.matches(':focus-visible')) set(cur >= 0 ? cur : getApi()?.start ?? (getApi()?.count ?? 1) - 1, true); });
  plot.addEventListener('blur', clear);
  plot.addEventListener('keydown', (e) => {
    const api = getApi();
    if (!api?.count) return;
    const cols = api.cols || 0;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    let next = null;
    if (step) next = cur < 0 ? (api.start ?? api.count - 1) : cur + step;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = api.count - 1;
    else if (e.key === 'Escape') { clear(); return; }
    if (next === null || next < 0 || next >= api.count) { if (step) e.preventDefault(); return; }
    e.preventDefault();
    set(next, true);
  });
  return { refresh: () => { if (cur >= 0) set(cur, false); }, clear };
};

/* Stagger for the first appearance: at most ten steps however many marks, so long series still finish quickly. */
K.step = (i, n) => Math.round((i / Math.max(1, n - 1)) * Math.min(n - 1, 10));
/* Mark something to enter after the bars have grown (labels, dots, notes). */
K.after = (el, cls = 'ch-m-fade', share = 0.75) => {
  el.classList.add(cls);
  el.style.setProperty('animation-delay', `calc(var(--dur-grow) * ${share})`);
  return el;
};

/* Mount a figure from its data-chart JSON. It draws the first time it comes into view, and that first drawing
   grows (bars rise, lines draw, cells light up). Resizes redraw at once. CH.chart.update() moves to new data. */
K.mount = (fig, { swap = false } = {}) => {
  let spec;
  try { spec = JSON.parse(fig.dataset.chart); } catch (err) { console.error('[chart] data-chart is not JSON', err); return; }
  const type = TYPES[spec.type];
  if (!type) { console.warn('[chart] no renderer for', spec.type); return; }
  fig.replaceChildren();
  const head = K.html('figcaption', 'ch-figure-head');
  if (spec.title) head.append(K.html('span', 'ch-figure-title', spec.title));
  const note = K.html('span', 'ch-figure-note', spec.note || '');
  if (spec.note) head.append(note);
  const legend = type.legend ? type.legend(spec) : (spec.series?.length > 1 ? spec.series.map((s, i) => ({ name: s.name, s: s.s || String(i + 1) })) : null);
  if (legend instanceof Element) head.append(legend);
  else if (legend?.length) head.append(K.legend(legend, { line: !!type.lineLegend }));
  const plot = K.html('div', 'ch-figure-plot');
  plot.tabIndex = 0;
  plot.setAttribute('role', 'group');
  plot.setAttribute('aria-roledescription', '图表');
  const label = (sp) => [sp.title || '图表', type.summary?.(sp), type.keys || '用左右键逐个查看'].filter(Boolean).join('。');
  plot.setAttribute('aria-label', label(spec));
  const tableOf = (sp) => (type.table && sp.table !== false ? K.table(type.table(sp)) : null);
  const table = tableOf(spec);
  if (table) head.append(K.switcher());
  if (head.childElementCount) fig.append(head);
  const body = K.html('div', 'ch-figure-body');
  plot.dataset.view = 'chart';
  body.append(plot);
  if (table) {
    const view = K.html('div', 'ch-figure-tableview');
    view.dataset.view = 'table';
    view.hidden = true;
    view.append(table);
    table.style.setProperty('--table-max', `${Math.max(220, (spec.height || type.height || 180) + 40)}px`);
    body.append(view);
  }
  fig.append(body);
  plot.style.setProperty('min-height', `${spec.height || type.height || 180}px`);
  if (table) { CH.scan(head); CH.wireHints?.(head); K.views(fig); }

  const st = { spec, type, seen: false, api: null, lastW: 0, first: true };
  const draw = (animate) => {
    const w = Math.floor(plot.clientWidth);
    if (!w) return;
    st.lastW = w;
    const h = st.spec.height || type.height || 180;
    const svg = K.svg('svg', { class: 'ch-figure-svg', width: w, height: h, viewBox: `0 0 ${w} ${h}`, 'aria-hidden': 'true', focusable: 'false' });
    st.api = type.draw({ spec: st.spec, svg, w, h, K, fig, animate });
    const old = plot.querySelector(':scope > svg');
    if (old) old.replaceWith(svg); else plot.prepend(svg);
    if (st.api?.height && st.api.height !== h) {
      svg.setAttribute('height', st.api.height);
      svg.setAttribute('viewBox', `0 0 ${w} ${st.api.height}`);
      plot.style.setProperty('min-height', `${st.api.height}px`);
    }
    if (swap && st.first) svg.classList.add('ch-m-swap');
    st.first = false;
  };
  st.redraw = (animate = false) => { if (st.seen) draw(animate); };
  const hover = K.interact(plot, () => st.api);
  st.hover = hover;
  new ResizeObserver(() => { if (st.seen && Math.floor(plot.clientWidth) !== st.lastW) { draw(false); hover.clear(); } }).observe(plot);
  CH.inView(fig, () => { st.seen = true; draw(!swap && CH.motionOK()); }, { threshold: 0.15 });

  /* New data. Same categories and series: every value travels to its new place over --dur-slow on the new scale.
     Anything else: the new chart comes in with a soft blur. Title note, summary and table follow. */
  st.update = (next) => {
    fig.dataset.chart = JSON.stringify(next);
    const prev = st.spec;
    const same = prev.type === next.type && prev.x?.length === next.x?.length && prev.series?.length === next.series?.length && prev.series?.every((s, j) => s.values.length === next.series[j].values.length);
    if (!same) { K.mount(fig, { swap: true }); return; }
    if (next.note !== undefined) note.textContent = next.note;
    plot.setAttribute('aria-label', label(next));
    const t = tableOf(next);
    const oldTable = fig.querySelector('.ch-figure-tableview > .ch-table-wrap');
    if (t && oldTable) { t.style.setProperty('--table-max', oldTable.style.getPropertyValue('--table-max')); oldTable.replaceWith(t); }
    hover.clear();
    const ms = CH.dur('dur-slow', fig);
    if (!st.seen || !ms || !CH.motionOK()) { st.spec = next; st.redraw(false); return; }
    const scale = type.scaleMax ? type.scaleMax(next) : Math.max(0, ...next.series.flatMap((s) => s.values));
    const from = prev.series.map((s) => s.values.slice());
    const t0 = performance.now();
    cancelAnimationFrame(st.tween);
    const frame = (now) => {
      const p = Math.min(1, (now - t0) / ms);
      const e = 1 - Math.pow(1 - p, 3);
      st.spec = p < 1
        ? { ...next, _scaleMax: scale, series: next.series.map((s, j) => ({ ...s, values: s.values.map((v, i) => from[j][i] + (v - from[j][i]) * e) })) }
        : next;
      draw(false);
      if (p < 1) st.tween = requestAnimationFrame(frame);
    };
    st.tween = requestAnimationFrame(frame);
  };
  fig._chart = st;
};
K.update = (fig, next) => (fig._chart ? fig._chart.update(next) : (fig.dataset.chart = JSON.stringify(next), K.mount(fig)));
// A figure drawn on a server (markup.ts) carries an empty data-chart: it is drawn already, and its product's script reads it.
CH.init('.ch-figure[data-chart]:not([data-chart=""])', K.mount);
CH.init('[data-views]', K.views);
/* Replaying a stage draws its charts again from nothing (the event starts on the stage, above the figures). */
document.addEventListener('ch:replay', (e) => {
  for (const fig of e.target.querySelectorAll?.('.ch-figure') || []) fig._chart?.redraw(CH.motionOK());
});

/* Static marks with data-tip share the tip, on hover and on keyboard focus. */
let tipTarget = null;
const tipFor = (el) => {
  let c = el.dataset.tip;
  if (c.startsWith('{')) { try { c = JSON.parse(c); } catch { /* plain text */ } }
  tipTarget = el;
  K.showTip(el, c, el);
};
const drop = () => { if (tipTarget) { tipTarget = null; K.hideTip(); } };
document.addEventListener('pointerover', (e) => {
  const el = e.target.closest?.('[data-tip]');
  if (el && el !== tipTarget) tipFor(el);
  else if (!el) drop();
});
document.addEventListener('focusin', (e) => { const el = e.target.closest?.('[data-tip]'); if (el && el.matches(':focus-visible')) tipFor(el); });
document.addEventListener('focusout', (e) => { if (e.target.closest?.('[data-tip]') === tipTarget) drop(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') drop(); });
addEventListener('scroll', () => { drop(); K.hideTip(); }, { passive: true, capture: true });
