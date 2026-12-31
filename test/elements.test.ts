// What the Hub's and Circle's UI tests proved about single elements, proved once here on the elements themselves
// (owner, 2026-12-31: every UI test is a test of a circle-design component or element; the products check only that they
// call them, what goes in and comes out, and where things stand). Those drawn in a browser are in browser/elements.test.ts.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { h, toHtml } from '../lib/markup.ts';
import { cssFor } from '../lib/render.mjs';
import { chart, curve } from '../components/chart-parts/markup.ts';
import { secretField } from '../components/secret-field/markup.ts';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

// ── Tokens ──────────────────────────────────────────────────────────────────────────────────────────────────────

type RGBA = readonly [number, number, number, number];
const tokens = new Map<string, string | { dark: string; light: string }>(JSON.parse(read('tokens.json')).color.tokens.map((t: { name: string; value: string }) => [t.name, t.value]));
function colourOf(theme: 'dark' | 'light', name: string): RGBA {
  const token = tokens.get(name);
  assert.ok(token, `no colour token ${name}`);
  const value = typeof token === 'string' ? token : token[theme];
  const ref = /^\{([^}]+)\}$/.exec(value);
  if (ref) return colourOf(theme, ref[1]);
  if (/^#[0-9a-f]{6}$/i.test(value)) return [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16) / 255).concat(1) as unknown as RGBA;
  const rgba = /^rgba\((\d+),(\d+),(\d+),([\d.]+)\)$/.exec(value.replaceAll(' ', ''));
  assert.ok(rgba, `${name}: ${value}`);
  return [+rgba[1] / 255, +rgba[2] / 255, +rgba[3] / 255, +rgba[4]];
}
const over = (fg: RGBA, bg: RGBA): RGBA => [0, 1, 2].map((i) => fg[i] * fg[3] + bg[i] * (1 - fg[3])).concat(1) as unknown as RGBA;
const alpha = (c: RGBA, a: number): RGBA => [c[0], c[1], c[2], a];
const luminance = (c: RGBA) => [0.2126, 0.7152, 0.0722].reduce((sum, k, i) => sum + k * (c[i] <= 0.04045 ? c[i] / 12.92 : ((c[i] + 0.055) / 1.055) ** 2.4), 0);
const ratio = (fg: RGBA, bg: RGBA) => {
  const [a, b] = [luminance(over(fg, bg)), luminance(bg)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

test('tokens: text, control edges, rows, badges and chart marks meet their contrast on their actual surfaces in both themes', () => {
  const low: string[] = [];
  let checked = 0;
  for (const theme of ['dark', 'light'] as const) {
    const c = (name: string) => colourOf(theme, name);
    const need = (role: string, fg: RGBA, bg: RGBA, least = 4.5) => {
      checked++;
      if (ratio(fg, bg) < least) low.push(`${theme} ${role} ${ratio(fg, bg).toFixed(2)} < ${least}`);
    };
    const surfaces = ['surface-0', 'surface-1', 'surface-2', 'surface-3', 'surface-sunken'];
    const main = c('surface-1');
    for (const name of surfaces) {
      const base = c(name);
      for (const fg of ['text-primary', 'text-secondary', 'text-tertiary', 'text-link']) need(`${name} ${fg}`, c(fg), base);
      need(`${name} control`, c('line-control'), base, 3);
      need(`${name} focus`, c('focus-ring'), base, 3);
      for (const status of ['pass', 'fail', 'warn', 'info']) {
        need(`${name} status ${status} words`, c(`status-${status}-text`), base);
        if (name !== 'surface-sunken') need(`${name} status ${status} tinted`, c(`status-${status}-text`), over(c(`status-${status}-bg`), base));
      }
      need(`${name} primary edge`, c('inverse-surface'), base, 3);
      const solidHover = over(alpha(c('inverse-surface'), 0.88), base);
      need(`${name} primary hover words`, over(alpha(c('text-inverse'), 0.88), base), solidHover);
      need(`${name} primary hover edge`, solidHover, base, 3);
      const danger = over(c('status-fail-bg'), base);
      need(`${name} danger words`, c('status-fail-text'), base);
      need(`${name} danger hover words`, c('status-fail-text'), danger);
      need(`${name} danger hover edge`, c('line-control'), danger, 3);
      for (const state of ['surface-hover', 'surface-pressed']) {
        const bg = over(c(state), base);
        need(`${name} ${state} helper`, c('text-secondary'), bg);
        need(`${name} ${state} words`, c('text-primary'), bg);
        need(`${name} ${state} edge`, c(state === 'surface-pressed' ? 'focus-ring' : 'line-control'), bg, 3);
      }
      const hover = over(c('surface-hover'), base);
      need(`${name} hovered quiet words`, c('text-tertiary'), hover);
      need(`${name} hovered link`, c('text-link'), hover);
      need(`${name} hovered focus`, c('focus-ring'), hover, 3);
    }
    const areas = ['area-knowledge', 'area-workflow', 'area-task', 'text-secondary'];
    for (const name of ['surface-1', 'surface-2', 'surface-3']) {
      const base = c(name);
      const hit = over(alpha(c('area-knowledge'), 0.2), base);
      need(`${name} marked quotation`, c('text-primary'), hit);
      need(`${name} marked quotation edge`, c('focus-ring'), hit, 3);
      for (const tone of [...tokens.keys()].filter((key) => /^status-.+-bg$/.test(key)).map((key) => key.slice(7, -3))) need(`${name} badge ${tone}`, c(`status-${tone}-text`), over(c(`status-${tone}-bg`), base));
      for (const area of areas) for (const opacity of [0.08, 0.09]) {
        const selected = over(alpha(c(area), opacity), base);
        for (const bg of [selected, over(c('surface-hover'), selected)]) {
          need(`${name} ${area} ${opacity} selected helper`, c('text-secondary'), bg);
          need(`${name} ${area} ${opacity} selected words`, c('text-primary'), bg);
        }
      }
    }
    for (const area of areas) for (const opacity of [0.08, 0.09, 0.12]) {
      const tint = over(alpha(c(area), opacity), main);
      need(`surface-1 ${area} ${opacity} quiet`, c('text-tertiary'), tint);
      need(`surface-1 ${area} ${opacity} link`, c('text-link'), tint);
    }
    // A chart mark dimmed or reloading in a legible figure is drawn at 90 %
    for (const name of ['chart-1', 'chart-2', 'chart-3', 'chart-4']) {
      need(name, c(name), main, 3);
      need(`${name} at 90 %`, alpha(c(name), 0.9), main, 3);
    }
    for (const name of ['status-pass', 'status-fail', 'status-warn', 'status-info', 'status-muted']) need(`part ${name}`, c(name), main, 3);
    for (const name of ['text-primary', 'text-secondary', 'text-tertiary']) need(`reloading ${name}`, alpha(c(name), 0.9), main);
    need('primary button', c('text-inverse'), c('inverse-surface'));
  }
  // The message box's frame in the brand colours, against the white main surface
  for (const name of ['brand-blue', 'brand-orange']) assert.ok(ratio(colourOf('light', name), colourOf('light', 'surface-1')) >= 3, name);
  assert.deepEqual(low, []);
  assert.ok(checked > 250, String(checked));
});

// ── Charts and fields written by markup ────────────────────────────────────────────────────────────────────────

test('a figure keeps every observation, a zero among them, escapes a series name, and refuses what is not a number', () => {
  const words = { tableLabel: '以表格查看', format: String, axisLabel: '日期', empty: '空' };
  const out = toHtml(chart({ ...words, kind: 'line', title: 'T', points: [{ label: '11-01', values: [48000, 0] }], series: [{ name: '甲 <script>' }, { name: '乙' }] }));
  assert.match(out, /<td class="is-num">48000<\/td><td class="is-num">0<\/td>/);
  assert.match(out, /甲 &lt;script&gt;/);
  assert.doesNotMatch(out, /<script/);
  assert.throws(() => chart({ ...words, kind: 'bar', title: 'T', points: [{ label: 'a', values: [NaN] }], series: [{ name: 's' }] }), RangeError);
});

test('a curve reads a zero as a reading, groups its read-outs by the largest or the smallest, and keeps its table and known points', () => {
  const base = { title: 'C', tableLabel: '以表格查看', unknown: '未知', max: 10, ticks: [0, 10], tick: String, value: (v: number) => `${v} 个`, empty: h('p', null, '没有样本'), labels: ['甲', '乙', '丙', '丁'], xLabels: [[0, '甲'], [3, '丁']] as const, table: { head: ['时间', '值'], rows: [['甲', 9], ['乙', 1]] } };
  const readouts = (html: string) => [...html.matchAll(/<b class="ch-charttip-val">([^<]*)<\/b>/g)].map((m) => m[1]);
  assert.doesNotMatch(toHtml(curve({ ...base, series: [{ name: 's', values: [0, 0, 0, 0] }] })), /ch-lines-gap/);
  const series = [{ name: 's', values: [9, 1, null, 4] }];
  const most = toHtml(curve({ ...base, series, hoverEvery: 2, points: [{ index: 3, value: 7, label: '报告 7' }] }));
  assert.deepEqual(readouts(most), ['9 个', '4 个']);
  assert.match(most, /class="ch-lines-pin"/);
  assert.match(most, /报告 7/);
  assert.match(most, /<details class="ch-figure-tableview">/);
  assert.deepEqual(readouts(toHtml(curve({ ...base, series, hoverEvery: 2, least: true }))), ['1 个', '4 个']);
  // Nothing sampled: no scale, and the table still there; a known point alone is still drawn
  const none = [{ name: 's', values: [null, null, null, null] }];
  const empty = toHtml(curve({ ...base, series: none }));
  assert.doesNotMatch(empty, /<svg class="ch-figure-svg"/);
  assert.match(empty, /没有样本<\/p>.*<details class="ch-figure-tableview">/s);
  assert.match(toHtml(curve({ ...base, series: none, points: [{ index: 1, value: 7, label: '报告 7' }] })), /class="ch-lines-pin"/);
});

test('the copy button the library writes is never the default button of a form', () => {
  const out = toHtml(secretField({ id: 't', label: 'L', value: 'v', show: 'S', copy: 'C', unscripted: 'v' }));
  assert.match(out, /<button type="button" class="ch-copy"/);
});
test('status words take the text colours, their dots the dot colours', () => {
  const css = cssFor(['badge'], { foundation: false });
  // No word in the badge's sheet takes a dot's colour; a status line colours its word only where it failed
  assert.doesNotMatch(css, /(?<![-a-z])color: var\(--status-(pass|fail|warn|info)\)/);
  assert.match(css, /\.ch-status--fail \{[^}]*(?<![-a-z])color: var\(--status-fail-text\);/);
  for (const tone of ['pass', 'fail', 'warn', 'info']) {
    assert.match(css, new RegExp(`\\.ch-badge--${tone} \\{[^}]*(?<![-a-z])color: var\\(--status-${tone}-text\\);`), tone);
    assert.match(css, new RegExp(`\\.ch-status--${tone} > \\.ch-dot \\{ background: var\\(--status-${tone}\\); \\}`));
  }
});
