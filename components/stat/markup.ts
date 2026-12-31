// 统计数字, as the console writes it: one number that says one thing. The name above, the value with its unit after it,
// one line under it saying what was counted. Values come formatted from the caller (1,284; 12 毫秒; 未知); this file
// holds no wording.
import { classed, cx, h, type Attrs, type Child, type El } from '../../lib/markup.ts';

export interface StatItem {
  /** The name. With an explanation, the caller passes the tooltip trigger (tip()) here. Left out where the card around the
   *  number already names it (its head). */
  label?: Child;
  /** Before the name: a state's dot (the overview's figures). The name then lines up with it (has-lead). */
  lead?: Child;
  /** The value as it is read, already formatted. */
  value: Child;
  /** The unit, after the value in the smaller quiet type (毫秒, 行, GB). */
  unit?: Child;
  /** After the unit: the change against the period before. The arrow is drawn from the direction; text is what is
   *  seen (12.5%), spoken what a screen reader hears before it, title the figure compared with. */
  change?: { direction: 'up' | 'down' | 'flat'; text: Child; spoken: string; title?: string };
  /** One line under the value: the range or the rule it was counted by. */
  note?: Child;
  /** No reading: the value is drawn quiet. */
  empty?: boolean;
  attrs?: Attrs;
}

/** The class of one number (stat()), for products that write their own element. */
export function statClass(): string {
  return 'ch-stat';
}

/** The class of a row of numbers (stats()): compact, the detail pane's size, two to a row; plain, without the frame and
 *  the lines between them. */
export function statsClass({ compact, plain }: { compact?: boolean; plain?: boolean } = {}): string {
  return cx('ch-stats', compact && 'ch-stats--compact', plain && 'ch-stats--plain');
}

/** A number's parts: the name (label), the value and its unit after it (value, unit), and the line under it (note). */
export const STAT_PARTS = { label: 'ch-stat-label', value: 'ch-stat-value', unit: 'ch-stat-unit', change: 'ch-stat-change', note: 'ch-stat-note' } as const;

function present(child: Child): boolean {
  return child !== undefined && child !== null && child !== false && child !== '' && !(Array.isArray(child) && child.length === 0);
}

/** One number. A row of them goes in stats(); a single one may stand alone (a chart with one row becomes one). */
export function stat(item: StatItem): El {
  return h('div', classed('ch-stat', item.attrs),
    present(item.lead) ? h('span', { class: 'ch-stat-label has-lead' }, item.lead, item.label) : present(item.label) ? h('span', { class: 'ch-stat-label' }, item.label) : null,
    // A space before the unit keeps the text "8 毫秒"; between flex items it takes no room (the gap spaces them).
    h('span', { class: cx('ch-stat-value', item.empty && 'is-empty') }, item.value, present(item.unit) ? [' ', h('span', { class: 'ch-stat-unit' }, item.unit)] : null,
      item.change ? [' ', h('span', { class: 'ch-stat-change', 'data-change': item.change.direction, title: item.change.title }, h('span', { class: 'ch-visually-hidden' }, item.change.spoken), item.change.text)] : null),
    present(item.note) ? h('span', { class: 'ch-stat-note' }, item.note) : null);
}

/**
 * A row of numbers, as many columns as fit (one on a narrow container). label names the row for readers. compact: the
 * detail pane's size, two to a row; plain: without the frame and the lines between them.
 */
export function stats(p: { label?: string; compact?: boolean; plain?: boolean; items: readonly StatItem[]; attrs?: Attrs }): El {
  return h('section', { ...classed(cx('ch-stats', p.compact && 'ch-stats--compact', p.plain && 'ch-stats--plain'), p.attrs), 'aria-label': p.label }, p.items.map(stat));
}
