/* Heatmap: activity by day and hour. One hue from light to dark (the page's area colour mixed into the ground),
   an empty hour in the grid colour, 2 px between cells. ← → ↑ ↓ move a cell at a time. */
const TYPES = (CH.chartTypes = CH.chartTypes || {});
const LEVELS = 5;
const pad = (n) => String(n).padStart(2, '0');
TYPES.heat = {
  height: 200,
  keys: '用方向键逐格查看',
  legend(spec) {
    const ul = document.createElement('ul');
    ul.className = 'ch-legend ch-legend--scale';
    ul.setAttribute('aria-label', '颜色越深，次数越多');
    const item = (text) => { const li = document.createElement('li'); li.className = 'ch-legend-item'; li.textContent = text; return li; };
    ul.append(item('少'));
    for (let l = 0; l <= LEVELS; l++) { const li = document.createElement('li'); li.className = 'ch-heat-key'; li.dataset.l = l; ul.append(li); }
    ul.append(item('多'));
    return ul;
  },
  summary(spec) {
    let best = [0, 0, -1];
    spec.values.forEach((row, r) => row.forEach((v, c) => { if (v > best[2]) best = [r, c, v]; }));
    return `最忙的一格是 ${spec.rows[best[0]]} ${pad(best[1])}:00，${CH.fmt.num(best[2])}${spec.unit ? ' ' + spec.unit : ''}`;
  },
  table(spec) {
    return {
      caption: spec.title,
      head: ['日期', ...Array.from({ length: 24 }, (_, hh) => `${hh} 时`)],
      rows: spec.rows.map((d, r) => [d, ...spec.values[r].map((v) => CH.fmt.num(v))]),
      numeric: Array.from({ length: 24 }, (_, i) => i + 1),
    };
  },
  draw({ spec, svg, w, K, animate }) {
    const rows = spec.rows.length;
    const cols = 24;
    const gap = 2;
    const left = Math.ceil(Math.max(...spec.rows.map((r) => K.textW(r)))) + 12;
    const cellW = Math.max(6, (w - left - gap * (cols - 1)) / cols);
    const cellH = Math.min(22, Math.max(12, cellW));
    const height = rows * cellH + (rows - 1) * gap + 22;
    const max = Math.max(1, ...spec.values.flat());
    const level = (v) => (v > 0 ? Math.max(1, Math.min(LEVELS, Math.ceil((v / max) * LEVELS))) : 0);
    const root = K.svg('g', { class: 'ch-heat' }, svg);
    const X = (c) => left + c * (cellW + gap);
    const Y = (r) => r * (cellH + gap);
    spec.rows.forEach((label, r) => {
      K.svg('text', { class: 'ch-figure-tick', x: left - 8, y: Y(r) + cellH / 2, 'text-anchor': 'end', 'dominant-baseline': 'middle' }, root).textContent = label;
      spec.values[r].forEach((v, c) => {
        const cell = K.svg('rect', { class: `ch-heat-cell${animate ? ' is-in' : ''}`, x: X(c), y: Y(r), width: cellW, height: cellH, rx: 2, 'data-l': level(v) }, root);
        if (animate) cell.style.setProperty('--i', r + c);
      });
    });
    const every = cellW >= 18 ? 3 : 6;
    for (let c = 0; c < cols; c += every) {
      K.svg('text', { class: 'ch-figure-tick', x: X(c) + cellW / 2, y: height - 6, 'text-anchor': 'middle' }, root).textContent = String(c);
    }
    const hot = K.svg('rect', { class: 'ch-heat-hot', width: cellW + 2, height: cellH + 2, rx: 3, visibility: 'hidden' }, root);
    const count = rows * cols;
    return {
      height,
      count,
      cols,
      start: 0,
      nearest(px, py) {
        const c = Math.floor((px - left + gap / 2) / (cellW + gap));
        const r = Math.floor((py + gap / 2) / (cellH + gap));
        return c < 0 || c >= cols || r < 0 || r >= rows ? -1 : r * cols + c;
      },
      anchor: (i) => ({ x: X(i % cols) + cellW / 2, y: Y(Math.floor(i / cols)) - 2 }),
      highlight(i) {
        if (i < 0) { hot.setAttribute('visibility', 'hidden'); return; }
        hot.setAttribute('x', X(i % cols) - 1);
        hot.setAttribute('y', Y(Math.floor(i / cols)) - 1);
        hot.setAttribute('visibility', 'visible');
      },
      tip(i) {
        const r = Math.floor(i / cols);
        const c = i % cols;
        return { when: `${spec.rows[r]} ${pad(c)}:00–${pad(c + 1)}:00`, rows: [{ v: K.val(spec.values[r][c], spec.unit), name: spec.name || '次数', plain: true }] };
      },
    };
  },
};
