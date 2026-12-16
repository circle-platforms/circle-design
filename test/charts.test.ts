// Charts and stats drawn on a server (components/chart-parts, components/stat).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { h, toHtml } from '../lib/markup.ts';
import { chart, curve, figureSwitch, parts, partsBox, pointText, timeline } from '../components/chart-parts/markup.ts';
import { stat, stats } from '../components/stat/markup.ts';

const fmt = (n: number) => n.toLocaleString('en-US');
const words = { tableLabel: '以表格查看', format: fmt, axisLabel: '日期', empty: h('p', null, '空') };
const count = (html: string, pattern: RegExp) => (html.match(pattern) ?? []).length;

test('a bar chart: the figure, one hit area per point taking the keyboard in turn, its readouts and the table', () => {
  const out = toHtml(chart({ ...words, kind: 'bar', title: '每日运行', level: 3, points: [{ label: '12/1', values: [3] }, { label: '12/2', values: [1284] }], series: [{ name: '运行', column: '运行次数', unit: '次运行' }] }));
  assert.match(out, /^<figure class="ch-figure" data-chart=""><figcaption class="ch-figure-head"><h3 class="ch-figure-title">每日运行<\/h3><\/figcaption>/);
  assert.match(out, /<svg class="ch-figure-svg" width="480" height="224" viewBox="0 0 480 224" role="img" aria-label="每日运行">/);
  assert.doesNotMatch(out, /ch-legend/, 'one series has no legend');
  assert.equal(count(out, /<g class="ch-figure-point"/g), 2);
  assert.match(out, /data-chart-index="0" tabindex="0" role="img" aria-label="12\/1：3 次运行"/);
  assert.match(out, /data-chart-index="1" tabindex="-1" role="img" aria-label="12\/2：1,284 次运行"/);
  assert.equal(count(out, /<g class="ch-bars-col" data-chart-mark="\d">/g), 2);
  assert.match(out, /<div class="ch-charttip ch-charttip--inline" hidden role="status"><div data-chart-tip="0" hidden><div class="ch-charttip-when">12\/1<\/div><div class="ch-charttip-row is-plain"><b class="ch-charttip-val">3 次运行<\/b><\/div><\/div>/);
  assert.match(out, /<details class="ch-figure-tableview"><summary>以表格查看<\/summary><div class="ch-table-wrap"><div class="ch-table-scroll" tabindex="0" role="region" aria-label="每日运行">/);
  assert.match(out, /<th scope="col" class="is-num">运行次数<\/th>/);
  assert.match(out, /<td class="is-num">1,284<\/td>/);
  assert.doesNotMatch(out, /style=/);
});

test('lines: a legend of strokes, each line ending in its name and last value; readouts name every series', () => {
  const series = [{ name: '查询工作流', s: '1', unit: '次' }, { name: '其他', s: '2', unit: '次' }];
  const out = toHtml(chart({ ...words, kind: 'line', title: '工具调用趋势', points: [{ label: '12/1', values: [4, 1] }, { label: '12/2', values: [6, 2] }], series }));
  assert.match(out, /<ul class="ch-legend ch-legend--line"><li class="ch-legend-item" data-s="1">查询工作流<\/li><li class="ch-legend-item" data-s="2">其他<\/li><\/ul>/);
  assert.equal(count(out, /<path class="ch-lines-line"/g), 2);
  assert.match(out, /<text class="ch-figure-name"[^>]*>查询工作流 6<\/text>/);
  assert.match(out, /<span class="ch-figure-title">工具调用趋势<\/span>/, 'a plain span without a level');
  assert.equal(pointText({ label: '12/2', values: [6, 2] }, series, fmt), '12/2：查询工作流 6 次，其他 2 次');
});

test('a chart refuses what is not an observation, and gives way to the caller\'s empty state', () => {
  assert.throws(() => chart({ ...words, kind: 'bar', title: 't', points: [{ label: 'a', values: [-1] }], series: [{ name: 's' }] }), RangeError);
  assert.throws(() => chart({ ...words, kind: 'bar', title: 't', points: [{ label: 'a', values: [1, 2] }], series: [{ name: 's' }] }), RangeError);
  assert.equal(toHtml(chart({ ...words, kind: 'bar', title: 't', points: [], series: [{ name: 's' }] })), '<p>空</p>');
});

test('a curve breaks where nobody has a reading and names the gap; with no reading at all the caller\'s empty state stands in', () => {
  const base = { title: '堆已用', tableLabel: '以表格查看', unknown: '未知', max: 4, ticks: [0, 2, 4], tick: String, value: (v: number) => `${v} GB`, empty: h('p', null, '没有样本') };
  const labels = Array.from({ length: 12 }, (_, i) => `${i}:00`);
  const values = labels.map((_, i) => (i >= 4 && i < 8 ? null : 1 + i / 10));
  const out = toHtml(curve({ ...base, labels, series: [{ name: '堆', values }], xLabels: [[0, '0:00'], [11, '11:00']], marks: [{ index: 9, label: '异常退出' }] }));
  assert.equal(count(out, /<path class="ch-lines-line"/g), 2, 'two runs, no line across the gap');
  assert.match(out, /<rect class="ch-lines-gap"/);
  assert.match(out, /<text class="ch-lines-unknown"[^>]*>未知<\/text>/);
  assert.match(out, /<line class="ch-lines-mark"/);
  assert.match(out, /aria-label="4:00；未知 堆"/);
  const none = toHtml(curve({ ...base, labels, series: [{ name: '堆', values: labels.map(() => null) }], xLabels: [], marks: [{ index: 3, label: '异常退出' }] }));
  assert.match(none, /<p>没有样本<\/p><ul><li>异常退出 · 3:00<\/li><\/ul>/);
});

test('a curve of one series writes its latest value at the line end, in the room it leaves for it; several series do not', () => {
  const base = { title: '堆已用', tableLabel: '以表格查看', unknown: '未知', max: 4, ticks: [0, 2, 4], tick: String, value: (v: number) => `${v} GB`, empty: h('p', null, '没有样本'), labels: ['0:00', '1:00', '2:00'], xLabels: [[0, '0:00'], [2, '2:00']] as const };
  const label = /<text class="ch-figure-label" x="([\d.]+)" y="[\d.]+" text-anchor="(start|end)">([^<]*)<\/text>/g;
  const ends = (html: string) => [...html.matchAll(label)].map(([, x, anchor, text]) => ({ x: Number(x), anchor, text }));
  const [whole] = ends(toHtml(curve({ ...base, series: [{ name: '堆', values: [1, 2, 3] }] })));
  assert.equal(whole.text, '3 GB');
  assert.equal(whole.anchor, 'start');
  assert.ok(whole.x + 4 * 6.9 <= 360, 'the value stays inside the drawing');
  const [cut] = ends(toHtml(curve({ ...base, series: [{ name: '堆', values: [1, 2, null] }] })));
  assert.deepEqual([cut.text, cut.anchor], ['2 GB', 'end'], 'the latest reading, not the missing one');
  assert.equal(ends(toHtml(curve({ ...base, series: [{ name: '堆', values: [1, 2, 3] }, { name: '上限', values: [4, 4, 4] }] }))).length, 0);
});

test('a timeline: one row a step, a span or a dot, a link where the step has a page', () => {
  const t0 = Date.UTC(2026, 11, 11, 2);
  const out = toHtml(timeline({ title: '执行过程', tableLabel: '以表格查看', time: () => '时间', empty: null,
    spans: [{ label: '启动任务', start: t0, end: t0 + 1000, href: '/console/tasks/1' }, { label: '核对', start: t0 + 1000, end: t0 + 1000, point: true }],
    describe: (span) => span.label, readout: (span) => ({ value: span.point ? '时间点' : '1,000 毫秒', name: '跨度', lines: [] }),
    table: { head: ['步骤'], rows: [['启动任务'], ['核对']] } }));
  assert.match(out, /data-chart-index="0" tabindex="0" role="img" aria-label="启动任务" data-row-href="\/console\/tasks\/1"/);
  assert.match(out, /<rect class="ch-figure-span" data-chart-mark="0"/);
  assert.match(out, /<circle class="ch-figure-dot"/);
  assert.match(out, /class="ch-figure-svg ch-figure-svg--timeline"/);
});

test('parts: a segment a part by its count, the legend with the values, the same as a table', () => {
  const out = toHtml(parts({ title: '检查项结果', tableLabel: '以表格查看', format: fmt, head: ['状态', '数量'], rows: [{ name: '正确', value: 3, s: 'pass' }, { name: '未知', value: 0, s: 'muted' }, { name: '错误', value: 1, s: 'fail' }] }));
  assert.match(out, /<svg class="ch-parts ch-parts--svg" role="img" aria-label="检查项结果"><svg x="0%" width="75%" height="8"><rect class="ch-parts-seg" data-s="pass" width="100%" height="8"><title>3 正确<\/title><\/rect><\/svg><svg x="75%" width="25%" height="8"><rect class="ch-parts-seg" data-s="fail" width="100%" height="8">/);
  assert.match(out, /<li class="ch-legend-item" data-s="muted">未知 <b>0<\/b><\/li>/);
});

test('a parts box: the bar and its legend without a figure; the part nothing is known of is hollow in both', () => {
  const out = toHtml(partsBox({ title: '检查结果', format: fmt, rows: [{ name: '通过', value: 1, s: 'pass' }, { name: '没有结果', value: 1, s: 'muted', hollow: true }] }));
  assert.match(out, /^<div class="ch-parts-box"><svg class="ch-parts ch-parts--svg" role="img" aria-label="检查结果">/);
  assert.match(out, /<rect class="ch-parts-seg is-hollow" data-s="muted"/);
  assert.match(out, /<li class="ch-legend-item is-hollow" data-s="muted">没有结果 <b>1<\/b><\/li>/);
  assert.doesNotMatch(out, /<figure|<details/);
});

test('a parts bar: a part of one in hundreds is still drawn, and the parts fill the bar', () => {
  const widths = (values: number[]) => [...toHtml(partsBox({ title: 'P', format: fmt, rows: values.map((value, i) => ({ name: `n${i}`, value, s: 'pass' })) })).matchAll(/<svg x="[\d.]+%" width="([\d.]+)%"/g)].map((m) => Number(m[1]));
  assert.deepEqual(widths([498, 1, 0, 1]), [97, 1.5, 1.5]);
  assert.deepEqual(widths([3, 1]), [75, 25]);
  assert.deepEqual(widths([0, 0]), []);
});

test('a switched figure: two radio buttons in the card\'s head choose between the plot and the table, which has no summary of its own', async () => {
  const out = toHtml(figureSwitch({ name: 'calls', label: '显示方式', chart: '图表', table: '表格' }));
  assert.match(out, /^<div class="ch-figure-views" role="radiogroup" aria-label="显示方式">/);
  assert.equal(count(out, /<input type="radio" name="calls"/g), 2);
  assert.match(out, /value="chart" checked/);
  assert.doesNotMatch(out, /value="table" checked/);
  const figure = toHtml(chart({ ...words, kind: 'bar', title: 'T', switched: true, points: [{ label: 'a', values: [1] }], series: [{ name: 'n' }] }));
  assert.match(figure, /<div class="ch-figure-tableview is-switched"><div class="ch-table-wrap">/);
  assert.doesNotMatch(figure, /<summary>/);
  const { cssFor } = await import('../lib/render.mjs');
  assert.doesNotMatch(cssFor(['chart-parts']), /\.ch-figure-switch \{[^}]*background/, 'the switch script.js builds keeps the segmented control\'s look');
});

test('stats: a name, the value with its unit, a note; a value without a reading is drawn quiet', () => {
  assert.equal(toHtml(stat({ label: '已写入', value: '1,284', unit: '行', note: '最近一批' })),
    '<div class="ch-stat"><span class="ch-stat-label">已写入</span><span class="ch-stat-value">1,284 <span class="ch-stat-unit">行</span></span><span class="ch-stat-note">最近一批</span></div>');
  assert.match(toHtml(stat({ label: 'p95', value: '未知', empty: true })), /<span class="ch-stat-value is-empty">未知<\/span>/);
  assert.match(toHtml(stats({ label: '观测自身', plain: true, items: [{ label: 'a', value: '1' }] })), /^<section class="ch-stats ch-stats--plain" aria-label="观测自身"><div class="ch-stat">/);
});

test('a legible figure: every kind writes its modifier, which keeps the dimmed and the reloading marks at 90 %', async () => {
  const bars = toHtml(chart({ ...words, kind: 'bar', title: 'T', legible: true, points: [{ label: 'a', values: [1] }], series: [{ name: 'n' }] }));
  assert.match(bars, /^<figure class="ch-figure ch-figure--legible" data-chart="">/);
  assert.match(toHtml(chart({ ...words, kind: 'bar', title: 'T', points: [{ label: 'a', values: [1] }], series: [{ name: 'n' }] })), /^<figure class="ch-figure" data-chart="">/);
  assert.match(toHtml(parts({ title: 'P', tableLabel: '以表格查看', format: fmt, head: ['状态', '数量'], legible: true, rows: [{ name: 'a', value: 1, s: 'pass' }] })), /^<figure class="ch-figure ch-figure--legible">/);
  assert.match(toHtml(curve({ title: 'C', tableLabel: '以表格查看', legible: true, labels: ['a', 'b'], series: [{ name: 'n', values: [1, 2] }], max: 2, ticks: [0, 2], tick: String, value: String, xLabels: [[0, 'a']], unknown: '未知', empty: '空' })), /^<figure class="ch-figure ch-figure--legible" data-chart="">/);
  assert.match(String(toHtml(timeline({ title: 'L', tableLabel: '以表格查看', legible: true, spans: [{ label: 's', start: 0, end: 1 }], time: String, describe: () => 'd', readout: () => ({ value: 'v', name: 'n', lines: [] }), table: { head: ['步骤'], rows: [['s']] }, empty: '空' }))), /^<figure class="ch-figure ch-figure--legible" data-chart="">/);
  const { cssFor } = await import('../lib/render.mjs');
  const css = cssFor(['chart-parts', 'bar-chart']);
  assert.match(css, /\.ch-figure--legible \{ --chart-dim: \.9; --chart-loading: \.9; \}/);
  assert.match(css, /\.ch-figure--legible\.is-loading \{ --chart-dim: 1; \}/);
  assert.match(css, /\.ch-bars\.is-dim \.ch-bars-col:not\(\.is-hot\) \{ opacity: var\(--chart-dim, \.45\); \}/);
  assert.match(css, /\.ch-figure\.is-loading \.ch-figure-plot \{ opacity: var\(--chart-loading, \.5\); \}/);
});

test('an untitled figure: its card names it, the title is read and not shown', async () => {
  const out = toHtml(chart({ ...words, kind: 'bar', title: '每日运行次数', level: 3, untitled: true, legible: true, points: [{ label: 'a', values: [1] }], series: [{ name: 'n' }] }));
  assert.match(out, /^<figure class="ch-figure ch-figure--legible ch-figure--untitled" data-chart=""><figcaption class="ch-figure-head"><h3 class="ch-figure-title">每日运行次数<\/h3>/);
  assert.match(toHtml(parts({ title: 'P', tableLabel: '以表格查看', format: fmt, head: ['状态', '数量'], untitled: true, rows: [{ name: 'a', value: 1, s: 'pass' }] })), /^<figure class="ch-figure ch-figure--untitled">/);
  const { cssFor } = await import('../lib/render.mjs');
  const css = cssFor(['chart-parts']);
  assert.match(css, /\.ch-figure--untitled \.ch-figure-title \{ position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset\(50%\); white-space: nowrap; \}/);
  assert.match(css, /\.ch-figure--untitled \.ch-figure-head \{ min-height: 0; \}/);
});

test('a stat led by a dot: the dot and the name on one centred line; rows of stats stand apart', async () => {
  assert.equal(toHtml(stat({ lead: h('span', { class: 'ch-dot' }), label: '任务', value: '12' })),
    '<div class="ch-stat"><span class="ch-stat-label has-lead"><span class="ch-dot"></span>任务</span><span class="ch-stat-value">12</span></div>');
  assert.match(toHtml(stat({ label: '任务', value: '12' })), /^<div class="ch-stat"><span class="ch-stat-label">任务<\/span>/);
  const { cssFor } = await import('../lib/render.mjs');
  const css = cssFor(['stat']);
  assert.match(css, /\.ch-stat-label\.has-lead \{ display: flex; align-items: center; gap: var\(--space-2\); \}/);
  assert.match(css, /\.ch-stats \+ \.ch-stats \{ margin-top: var\(--space-2\); \}/);
});

test('a legible figure\'s table view is a legible table', () => {
  const out = toHtml(chart({ ...words, kind: 'bar', title: 'T', legible: true, points: [{ label: 'a', values: [1] }], series: [{ name: 'n' }] }));
  assert.match(out, /<details class="ch-figure-tableview"><summary>以表格查看<\/summary><div class="ch-table-wrap ch-table-wrap--legible">/);
  assert.match(toHtml(chart({ ...words, kind: 'bar', title: 'T', points: [{ label: 'a', values: [1] }], series: [{ name: 'n' }] })), /<summary>以表格查看<\/summary><div class="ch-table-wrap">/);
});
