// Charts drawn on a server, as the console writes them: the library's figure (title row, legend, plot, the same numbers
// as a table) with the plot drawn beforehand into a fixed viewBox that scales to the plot's width. Every point is a hit
// area that takes the keyboard in turn and names its values for readers; its readout is written out too, hidden, for a
// product's script to show one at a time in the plot's corner. Without a script the names and the table still read.
// Values come from the caller as observations; text comes from the caller too (words); this file holds no wording.
import { cx, h, icon, type Child, type El } from '../../lib/markup.ts';
import { BASE } from '../../lib/base.ts';
import { table } from '../data-table/markup.ts';

/** One series. s is its colour (data-s: 1–4 the chart palette, or pass, fail, warn, info, muted, other, area). */
export interface ChartSeries {
  name: string;
  s?: string;
  /** What a value counts or measures, after the number where a point is read alone (8 毫秒). */
  unit?: string;
  /** The head of its column in the table (耗时（毫秒）); the name when absent. */
  column?: string;
}
export interface ChartPoint { label: string; values: readonly number[] }
export type Format = (value: number) => string;

/** The figure's words and its heading: title is the plain text readers hear; heading what the title row shows. */
export interface FigureText {
  title: string;
  heading?: Child;
  /** The heading's element: h2–h4 in a page's outline; a plain span by default. */
  level?: 2 | 3 | 4;
  note?: Child;
  /** The table view's summary (以表格查看). */
  tableLabel: string;
  /** Every mark keeps 3:1 against the ground while others are pointed at or the figure reloads (ch-figure--legible). */
  legible?: boolean;
  /** The figure shows no title of its own: the head of the card it fills already names it. The title stays for assistive
   *  technology (ch-figure--untitled). */
  untitled?: boolean;
  /** The card's head carries figureSwitch(): the table stands in the plot's place when it is chosen, without a summary. */
  switched?: boolean;
}

const figureClass = (text: FigureText) => cx('ch-figure', text.legible && 'ch-figure--legible', text.untitled && 'ch-figure--untitled');

/** A figure's parts, for products that write their own: the title row (head) with the title and the note, and the table
 *  view (tableview: the same numbers as a table, behind a summary). */
export const FIGURE_PARTS = { head: 'ch-figure-head', title: 'ch-figure-title', note: 'ch-figure-note', tableview: 'ch-figure-tableview' } as const;

// Drawn at its own size at most (the text stays the size it was drawn at); narrower where the plot is narrower.
const svgAttrs = (width: number, height: number, label: string, role = 'img') => ({ class: 'ch-figure-svg', width, height, viewBox: `0 0 ${width} ${height}`, role, 'aria-label': label });
const finite = (n: number) => { if (!Number.isFinite(n) || n < 0) throw new RangeError('Chart values must be finite non-negative observations'); return n; };
const n2 = (value: number) => Number(value.toFixed(2));

function head(text: FigureText, legend: El | null): El {
  const title = h(text.level ? `h${text.level}` : 'span', { class: 'ch-figure-title' }, text.heading ?? text.title);
  return h('figcaption', { class: 'ch-figure-head' }, title, text.note == null ? null : h('span', { class: 'ch-figure-note' }, text.note), legend);
}

/** The legend: squares for bars and areas, short strokes for lines. Only for two series or more. hollow: an outline, as its part
 *  is drawn. */
export function legend(items: readonly { name: Child; s?: string; value?: Child; hollow?: boolean }[], line = false): El {
  return h('ul', { class: cx('ch-legend', line && 'ch-legend--line') }, items.map((item) => h('li', { class: cx('ch-legend-item', item.hollow && 'is-hollow'), 'data-s': item.s }, item.name, item.value == null ? null : [' ', h('b', null, item.value)])));
}

/** The same numbers as a table, named by the chart, behind a summary that opens it without a script; legible as the
 *  figure is. */
export function tableView(label: string, name: string, head: readonly string[], rows: readonly (readonly Child[])[], numeric: readonly number[] = [], legible = false, switched = false): El {
  const numbers = table({ label: name, legible, columns: head.map((name, i) => ({ head: name, num: numeric.includes(i) })), rows: rows.map((row) => ({ cells: row.map((value, i) => ({ value, num: numeric.includes(i) })) })) });
  return switched ? h('div', { class: 'ch-figure-tableview is-switched' }, numbers) : h('details', { class: 'ch-figure-tableview' }, h('summary', null, label), numbers);
}

const VIEW_ICONS = {
  chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  table: '<path d="M3 9h18"/><path d="M9 3v18"/><rect x="3" y="3" width="18" height="18" rx="2"/>',
} as const;

/**
 * The switch between a figure and its numbers, two icons at the end of the card's head, for a figure written switched.
 * Native radio buttons, so it works without a script: the card shows the view that is chosen, in the same place. name
 * is unique on the page; chart and table are the choices' words, read out and shown on hover.
 */
export function figureSwitch(p: { name: string; label: string; chart: string; table: string }): El {
  return h('div', { class: 'ch-figure-views', role: 'radiogroup', 'aria-label': p.label }, (['chart', 'table'] as const).map((view) =>
    h('label', { class: 'ch-figure-view', title: p[view] }, h('input', { type: 'radio', name: p.name, value: view, checked: view === 'chart' }), icon(VIEW_ICONS[view], { size: 14 }), h('span', { class: BASE.visuallyHidden }, p[view]))));
}

/** One readout: when, then each value with its name; extra lines after. */
interface Readout { when: Child; rows: readonly { value: Child; name?: Child; s?: string }[]; lines?: readonly Child[] }
function readouts(list: readonly Readout[], line = false): El {
  return h('div', { class: cx('ch-charttip', 'ch-charttip--inline', line && 'ch-charttip--line'), hidden: true, role: 'status' }, list.map((r, i) => h('div', { 'data-chart-tip': i, hidden: true },
    h('div', { class: 'ch-charttip-when' }, r.when),
    r.rows.map((row) => h('div', { class: cx('ch-charttip-row', row.name == null && 'is-plain'), 'data-s': row.s }, h('b', { class: 'ch-charttip-val' }, row.value), row.name == null ? null : h('span', { class: 'ch-charttip-name' }, row.name))),
    (r.lines ?? []).map((text) => h('p', { class: 'ch-charttip-line' }, text)))));
}

/** A point read alone: what it is, then each value with its unit; a single series with a unit is read by its unit. */
export function pointText(point: ChartPoint, series: readonly ChartSeries[], format: Format): string {
  const withUnit = (value: number, s: ChartSeries | undefined) => format(value) + (s?.unit ? ' ' + s.unit : '');
  return series.length === 1 && series[0].unit
    ? `${point.label}：${withUnit(point.values[0], series[0])}`
    : `${point.label}：${point.values.map((value, k) => `${series[k]?.name ?? ''} ${withUnit(value, series[k])}`.trim()).join('，')}`;
}

const W = 480, H = 224, L = 38, R = 20, T = 24, B = 32;
const scale = (values: readonly number[]) => { const peak = Math.max(1, ...values.map(finite)); const power = 10 ** Math.floor(Math.log10(peak)); return Math.ceil(peak / power) * power; };

/**
 * Bars (stacked when there are several series) or lines over a row of points, such as one a day. The value axis has
 * three round ticks; only the highest and the latest are labelled; a line ends in its name and last value. empty is
 * what stands in for a chart without points.
 */
export function chart(p: FigureText & { kind: 'bar' | 'line'; points: readonly ChartPoint[]; series: readonly ChartSeries[]; axisLabel: string; format: Format; empty: Child }): Child {
  const { points, series, format: fmt } = p;
  if (points.some((point) => point.values.length !== series.length)) throw new RangeError('Chart series and values differ');
  if (!points.length || !series.length) return p.empty;
  const bar = p.kind === 'bar';
  const max = scale(points.map((point) => bar ? point.values.reduce((sum, value) => sum + finite(value), 0) : Math.max(0, ...point.values)));
  const right = bar ? R : 110, pw = W - L - right, ph = H - T - B, band = pw / points.length, bw = Math.min(24, Math.max(2, band - 2)), step = points.length === 1 ? 0 : pw / (points.length - 1);
  const X = (i: number) => bar ? L + (i + 0.5) * band : L + i * step, Y = (v: number) => T + ph - finite(v) / max * ph;
  const ticks = [0, Math.ceil(max / 2), max].filter((value, index, all) => all.indexOf(value) === index);
  const grid = ticks.map((value) => [h('line', { class: value === 0 ? 'ch-figure-base' : 'ch-figure-grid', x1: L, x2: W - right, y1: n2(Y(value)), y2: n2(Y(value)) }), h('text', { class: 'ch-figure-tick', x: L - 8, y: n2(Y(value) + 4), 'text-anchor': 'end' }, fmt(value))]);
  const shown = (label: string) => [...label].length > 10 ? [...label].slice(0, 10).join('') + '…' : label;
  const dates = [0, Math.floor((points.length - 1) / 2), points.length - 1].filter((v, i, a) => a.indexOf(v) === i)
    .map((i) => h('text', { class: 'ch-figure-tick', x: n2(X(i)), y: H - 8, 'text-anchor': i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle' }, shown(points[i].label)));
  let marks: El;
  if (bar) {
    marks = h('g', { class: 'ch-bars' }, points.map((point, i) => {
      let used = 0;
      return h('g', { class: 'ch-bars-col', 'data-chart-mark': i }, point.values.map((value, k) => {
        const v = finite(value), height = v / max * ph, y = Y(used + v), x = X(i) - bw / 2, r = Math.min(4, height, bw / 2);
        used += v;
        return v > 0 ? h('path', { class: 'ch-bars-bar', 'data-s': series[k].s, d: `M ${n2(x)} ${n2(y + height)} V ${n2(y + r)} Q ${n2(x)} ${n2(y)} ${n2(x + r)} ${n2(y)} H ${n2(x + bw - r)} Q ${n2(x + bw)} ${n2(y)} ${n2(x + bw)} ${n2(y + r)} V ${n2(y + height)} Z` }) : null;
      }));
    }));
  } else {
    marks = h('g', { class: 'ch-lines' }, series.map((s, k) => [
      h('path', { class: 'ch-lines-line', 'data-s': s.s, d: points.map((point, i) => (i ? 'L' : 'M') + X(i).toFixed(2) + ' ' + Y(point.values[k] ?? 0).toFixed(2)).join(' ') }),
      h('circle', { class: 'ch-figure-dot', 'data-s': s.s, cx: n2(X(points.length - 1)), cy: n2(Y(points.at(-1)!.values[k] ?? 0)), r: 4 }),
    ]));
  }
  const ends = bar ? [] : series.map((s, k) => ({ label: s.name + ' ' + fmt(points.at(-1)!.values[k]), y: Y(points.at(-1)!.values[k]) })).sort((a, b) => a.y - b.y);
  let previous = T;
  for (let i = ends.length - 1; i >= 0; i--) ends[i].y = Math.min(ends[i].y, H - B - 18 * (ends.length - 1 - i));
  for (const end of ends) { end.y = Math.max(T, previous, end.y); previous = end.y + 18; }
  const names = ends.map((end) => h('text', { class: 'ch-figure-name', x: W - right + 8, y: n2(end.y + 4) }, end.label));
  const keys: El[] = [];
  if (bar) {
    const totals = points.map((point) => point.values.reduce((sum, value) => sum + value, 0)), peak = Math.max(...totals);
    for (const i of new Set([totals.indexOf(peak), points.length - 1])) keys.push(h('text', { class: 'ch-figure-label', x: n2(X(i)), y: n2(Y(totals[i]) - 8), 'text-anchor': 'middle' }, fmt(totals[i])));
  } else {
    const seen = new Set<string>();
    series.forEach((_, k) => {
      const values = points.map((point) => point.values[k]), peak = Math.max(...values), i = values.indexOf(peak), key = i + ':' + peak;
      if (i !== points.length - 1 && !seen.has(key)) { seen.add(key); keys.push(h('text', { class: 'ch-figure-label', x: n2(X(i) + 5), y: n2(Y(peak) - 8) }, fmt(peak))); }
    });
  }
  const targets = points.map((point, i) => {
    const text = pointText(point, series, fmt);
    const x = bar ? L + i * band : Math.max(L, X(i) - Math.max(step / 2, 8));
    const width = bar ? band : points.length === 1 ? pw : Math.min(step, pw - (x - L));
    return h('g', { class: 'ch-figure-point', 'data-chart-index': i, tabindex: i === 0 ? 0 : -1, role: 'img', 'aria-label': text },
      bar ? null : h('line', { class: 'ch-figure-cross', x1: n2(X(i)), x2: n2(X(i)), y1: T, y2: H - B }),
      h('rect', { class: 'ch-figure-hit', x: n2(x), y: T, width: n2(width), height: ph }, h('title', null, text)));
  });
  const withUnit = (value: number, s: ChartSeries | undefined) => fmt(value) + (s?.unit ? ' ' + s.unit : '');
  const tips = readouts(points.map((point) => ({ when: point.label, rows: point.values.map((value, k) => ({ value: withUnit(value, series[k]), name: series.length === 1 && series[k]?.unit ? undefined : series[k]?.name, s: series[k]?.s })) })), !bar);
  return h('figure', { class: figureClass(p), 'data-chart': '' },
    head(p, series.length < 2 ? null : legend(series.map((s) => ({ name: s.name, s: s.s })), !bar)),
    h('div', { class: 'ch-figure-body' }, h('div', { class: 'ch-figure-plot' }, h('svg', svgAttrs(W, H, p.title), grid, marks, dates, names, keys, targets), tips)),
    tableView(p.tableLabel, p.title, [p.axisLabel, ...series.map((s) => s.column ?? s.name)], points.map((point) => [point.label, ...point.values.map(fmt)]), series.map((_, k) => k + 1), p.legible, p.switched));
}

/** A part of a whole. hollow: drawn as an outline, for the part nothing is known of. */
export interface Part { name: string; value: number; s: string; hollow?: boolean }

/** The least share a part that is not nothing is drawn with, in percent: a segment gives 2 px to the gap after it, an outline 1.5 px more. */
const LEAST_SHARE = 1.5;
/** Each part's share of the bar in percent; what the least share adds to small parts comes off the others by their size. */
function sharesOf(values: readonly number[]): number[] {
  const sum = values.reduce((total, value) => total + value, 0);
  if (sum <= 0) return values.map(() => 0);
  const small = values.map((value) => value > 0 && value / sum * 100 < LEAST_SHARE), taken = small.filter(Boolean).length * LEAST_SHARE;
  const rest = values.reduce((total, value, i) => small[i] ? total : total + value, 0);
  return values.map((value, i) => small[i] ? LEAST_SHARE : rest > 0 ? value / rest * (100 - taken) : 0);
}

/** A thin bar of segments by their counts: title says the parts to who cannot see it. Each segment is a viewport of its own, as
 *  wide as its share, so the gaps and the outline keep their pixels at any width. */
export function partsBar(p: { title: string; rows: readonly Part[]; format: Format }): El {
  const shares = sharesOf(p.rows.map((row) => finite(row.value)));
  let x = 0;
  return h('svg', { class: 'ch-parts ch-parts--svg', role: 'img', 'aria-label': p.title }, p.rows.map((row, i) => {
    const width = shares[i], from = x;
    x += width;
    return width ? h('svg', { x: `${n2(from)}%`, width: `${n2(width)}%`, height: 8 }, h('rect', { class: cx('ch-parts-seg', row.hollow && 'is-hollow'), 'data-s': row.s, width: '100%', height: 8 }, h('title', null, `${p.format(row.value)} ${row.name}`))) : null;
  }));
}

const partsLegend = (p: { rows: readonly Part[]; format: Format }): El => legend(p.rows.map((row) => ({ name: row.name, s: row.s, hollow: row.hollow, value: p.format(row.value) })));

/** The bar with its legend, for a card whose head already names the whole: every part is written, one of 0 too. */
export function partsBox(p: { title: string; rows: readonly Part[]; format: Format }): El {
  return h('div', { class: 'ch-parts-box' }, partsBar(p), partsLegend(p));
}

/** The parts of one whole: the bar, the legend with the values, the same as a table. */
export function parts(p: FigureText & { rows: readonly Part[]; format: Format; head: readonly [string, string] }): El {
  return h('figure', { class: figureClass(p) },
    head(p, null),
    partsBar(p),
    partsLegend(p),
    tableView(p.tableLabel, p.title, p.head, p.rows.map((row) => [row.name, p.format(row.value)]), [1], p.legible, p.switched));
}

/** One line of a curve. A null value is an interval nobody has a reading for: the line breaks there, never drawn as 0. */
export interface CurveSeries { name: string; s?: string; values: readonly (number | null)[] }
export interface Curve extends FigureText {
  /** One per point, for the readout. */
  labels: readonly string[];
  series: readonly CurveSeries[];
  max: number;
  ticks: readonly number[];
  tick: (value: number) => string;
  value: (value: number) => string;
  /** The x axis: a point's index and its text. */
  xLabels: readonly (readonly [number, string])[];
  /** A moment on the curve: a vertical line with its name. */
  marks?: readonly { index: number; label: string; side?: 'left' | 'right'; low?: boolean }[];
  /** A known value off the sampled line, such as the heap in a crash report. */
  points?: readonly { index: number; value: number; label: string }[];
  /** Points one readout covers, so that a long curve stays a small page; it shows the largest, with least the smallest. */
  hoverEvery?: number;
  least?: boolean;
  table?: { head: readonly string[]; rows: readonly (readonly Child[])[]; numeric?: readonly number[] };
  /** The word for a stretch without readings (未知), and what stands in for a curve with none at all. */
  unknown: string;
  empty: Child;
}
const CW = 360, CH = 148, CL = 44, CR0 = 12, CT = 16, CB = 22;
/** The narrowest stretch with no reading that still has room for the word. */
const GAP_WORD_WIDTH = 32;
/** About how wide a label is drawn: Chinese at the full 12 px, the rest at 6.9. */
const labelWidth = (text: string): number => [...text].reduce((width, char) => width + (/[\u2e80-\uffef]/.test(char) ? 12 : 6.9), 0);

function gaps(series: readonly CurveSeries[], count: number): [number, number][] {
  const out: [number, number][] = [];
  let start: number | null = null;
  for (let i = 0; i <= count; i++) {
    const empty = i < count && series.every((line) => line.values[i] === null);
    if (empty && start === null) start = i;
    if (!empty && start !== null) { out.push([start, i - 1]); start = null; }
  }
  return out;
}

/** A line that may break, with readouts and a table like chart()'s. A single series writes its latest value at the line's end. */
export function curve(input: Curve): El {
  const lineLegend = input.series.length < 2 ? null : legend(input.series.map((s) => ({ name: s.name, s: s.s })), true);
  const fallback = input.table ? tableView(input.tableLabel, input.title, input.table.head, input.table.rows, input.table.numeric, input.legible, input.switched) : null;
  if (!input.series.some((line) => line.values.some((value) => value !== null)) && !input.points?.length) {
    const moments = (input.marks ?? []).filter((mark) => mark.label);
    return h('figure', { class: figureClass(input) }, head(input, lineLegend), input.empty,
      moments.length ? h('ul', null, moments.map((mark) => h('li', null, `${mark.label} · ${input.labels[mark.index]}`))) : null, fallback);
  }
  const only = input.series.length === 1 ? input.series[0].values : null, latest = only?.findLastIndex((value) => value !== null) ?? -1;
  const end = latest === -1 ? null : input.value(only![latest]!);
  // The plot gives up the room the value takes after the line, when the line reaches the plot's end.
  const atEdge = end !== null && latest === input.labels.length - 1;
  const CR = atEdge ? Math.ceil(labelWidth(end)) + 12 : CR0;
  const pw = CW - CL - CR, ph = CH - CT - CB, count = input.labels.length, every = input.hoverEvery ?? 1;
  const X = (i: number) => CL + (count <= 1 ? 0 : i / (count - 1) * pw), Y = (v: number) => CT + ph - Math.min(v, input.max) / input.max * ph;
  const f = (value: number) => value.toFixed(1);
  const grid = input.ticks.map((value) => [h('line', { class: value === 0 ? 'ch-figure-base' : 'ch-figure-grid', x1: CL, x2: CW - CR, y1: f(Y(value)), y2: f(Y(value)) }), h('text', { class: 'ch-figure-tick', x: CL - 6, y: f(Y(value) + 4), 'text-anchor': 'end' }, input.tick(value))]);
  const bands = gaps(input.series, count).map(([from, to]) => {
    const x = X(from === 0 ? 0 : from - 1), w = X(to === count - 1 ? count - 1 : to + 1) - x;
    return [h('rect', { class: 'ch-lines-gap', x: f(x), y: CT, width: f(Math.max(w, 1)), height: ph }), w >= GAP_WORD_WIDTH ? h('text', { class: 'ch-lines-unknown', x: f(x + w / 2), y: CT + ph / 2 + 4, 'text-anchor': 'middle' }, input.unknown) : null];
  });
  const lines = input.series.map((line) => {
    const runs: string[][] = [];
    let run: string[] | null = null;
    line.values.forEach((value, i) => { if (value === null) { run = null; return; } if (run === null) { run = []; runs.push(run); } run.push(f(X(i)) + ' ' + f(Y(value))); });
    const last = line.values.findLastIndex((value) => value !== null);
    const wash = input.series.length === 1 ? runs.map((pts) => h('path', { class: 'ch-lines-area', 'data-s': line.s, d: `M ${pts.join(' L ')} L ${pts.at(-1)!.split(' ')[0]} ${f(CT + ph)} L ${pts[0].split(' ')[0]} ${f(CT + ph)} Z` })) : null;
    return [wash, runs.map((pts) => h('path', { class: 'ch-lines-line', 'data-s': line.s, d: `M ${pts.join(' L ')}` })), last === -1 ? null : h('circle', { class: 'ch-figure-dot', 'data-s': line.s, cx: f(X(last)), cy: f(Y(line.values[last]!)), r: 4 })];
  });
  const marks = (input.marks ?? []).map((mark) => {
    const x = X(mark.index), right = mark.side !== 'left';
    return [h('line', { class: 'ch-lines-mark', x1: f(x), x2: f(x), y1: CT, y2: CT + ph }), h('text', { class: 'ch-lines-mark-label', x: f(x + (right ? 4 : -4)), y: mark.low ? CT + ph - 6 : CT + 10, 'text-anchor': right ? 'start' : 'end' }, mark.label)];
  });
  const pins = (input.points ?? []).map((point) => [h('circle', { class: 'ch-lines-pin', cx: f(X(point.index)), cy: f(Y(point.value)), r: 4 }), h('text', { class: 'ch-lines-mark-label', x: f(X(point.index)), y: CT - 6, 'text-anchor': 'end' }, point.label)]);
  const axis = input.xLabels.map(([index, text], i, all) => h('text', { class: 'ch-figure-tick', x: f(X(index)), y: CH - 6, 'text-anchor': i === 0 ? 'start' : i === all.length - 1 ? 'end' : 'middle' }, text));
  // A line that stops before the plot's end writes its value before the dot, clear of the band that follows.
  const last = end === null ? null : h('text', { class: 'ch-figure-label', x: f(X(latest) + (atEdge ? 8 : -8)), y: f(Y(only![latest]!) + (atEdge ? 4 : -8)), 'text-anchor': atEdge ? 'start' : 'end' }, end);
  const hits: El[] = [], tips: Readout[] = [];
  for (let start = 0, slot = 0; start < count; start += every, slot++) {
    const stop = Math.min(count, start + every), mid = Math.min(count - 1, start + Math.floor(every / 2));
    const fold = (values: readonly (number | null)[]) => { const inside = values.slice(start, stop).filter((value): value is number => value !== null); return inside.length === 0 ? null : input.least ? Math.min(...inside) : Math.max(...inside); };
    const row = input.series.map((line) => ({ name: line.name, s: line.s, value: fold(line.values) }));
    const read = (value: number | null) => value === null ? input.unknown : input.value(value);
    const left = Math.max(CL, start === 0 ? CL : (X(start - 1) + X(start)) / 2), right = stop >= count ? CW - CR : (X(stop - 1) + X(stop)) / 2;
    hits.push(h('g', { class: 'ch-figure-point', 'data-chart-index': slot, tabindex: slot === 0 ? 0 : -1, role: 'img', 'aria-label': input.labels[start] + '；' + row.map((item) => read(item.value) + ' ' + item.name).join('；') },
      h('line', { class: 'ch-figure-cross', x1: f(X(mid)), x2: f(X(mid)), y1: CT, y2: CT + ph }),
      h('rect', { class: 'ch-figure-hit', x: f(left), y: CT, width: f(Math.max(1, right - left)), height: ph })));
    tips.push({ when: input.labels[start], rows: row.map((item) => ({ value: read(item.value), name: item.name, s: item.s })) });
  }
  return h('figure', { class: figureClass(input), 'data-chart': '' },
    head(input, lineLegend),
    h('div', { class: 'ch-figure-body' }, h('div', { class: 'ch-figure-plot' }, h('svg', svgAttrs(CW, CH, input.title, 'group'), grid, bands, h('g', { class: 'ch-lines' }, lines), last, marks, pins, axis, hits), readouts(tips, true))),
    fallback);
}

/** One span of a run: from start to end (epoch milliseconds), or a moment when point is set. */
export interface Span { label: string; detail?: string; start: number; end: number; point?: boolean; href?: string }
/**
 * Spans on one time axis, one row each: the area's colour for elapsed time, a dot for a moment. The caller writes the
 * times (time), the row's words for readers (describe), its readout (readout) and the table.
 */
export function timeline(p: FigureText & {
  spans: readonly Span[];
  time: (epoch: number) => string;
  describe: (span: Span) => string;
  readout: (span: Span) => { value: Child; name: Child; lines: readonly Child[] };
  table: { head: readonly string[]; rows: readonly (readonly Child[])[]; numeric?: readonly number[] };
  empty: Child;
}): Child {
  if (!p.spans.length) return p.empty;
  const start = Math.min(...p.spans.map((s) => s.start)), end = Math.max(start + 1, ...p.spans.map((s) => s.end));
  const width = 680, left = 180, right = 30, top = 28, row = 30, height = top + row * p.spans.length + 28;
  const X = (time: number) => left + (time - start) / (end - start) * (width - left - right);
  const trim = (s: string) => [...s].length > 14 ? [...s].slice(0, 14).join('') + '…' : s;
  return h('figure', { class: figureClass(p), 'data-chart': '' },
    head(p, null),
    h('div', { class: 'ch-figure-body' }, h('div', { class: 'ch-figure-plot ch-figure-plot--wide' },
      h('svg', { ...svgAttrs(width, height, p.title), class: 'ch-figure-svg ch-figure-svg--timeline' },
        h('text', { class: 'ch-figure-tick', x: left, y: 16 }, p.time(start)),
        h('text', { class: 'ch-figure-tick', x: width - right, y: 16, 'text-anchor': 'end' }, p.time(end)),
        p.spans.map((span, index) => {
          const y = top + index * row, x = X(span.start), w = Math.max(1, X(span.end) - x), text = p.describe(span);
          return h('g', { class: 'ch-figure-point', 'data-chart-index': index, tabindex: index === 0 ? 0 : -1, role: 'img', 'aria-label': text, 'data-row-href': span.href },
            h('line', { class: 'ch-figure-grid', x1: 0, x2: width, y1: y + row, y2: y + row }),
            h('text', { class: 'ch-figure-name', x: 0, y: y + 20 }, trim(span.label)),
            span.point ? h('circle', { class: 'ch-figure-dot', cx: n2(x), cy: y + 15, r: 4 }) : h('rect', { class: 'ch-figure-span', 'data-chart-mark': index, x: n2(x), y: y + 8, width: n2(w), height: 14, rx: 4 }),
            h('rect', { class: 'ch-figure-hit', x: 0, y, width, height: row }, h('title', null, text)));
        })),
      readouts(p.spans.map((span) => { const r = p.readout(span); return { when: span.label, rows: [{ value: r.value, name: r.name }], lines: r.lines }; })))),
    tableView(p.tableLabel, p.title, p.table.head, p.table.rows, p.table.numeric, p.legible, p.switched));
}
