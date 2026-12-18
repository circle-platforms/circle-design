// 数据表格, as the console writes it today: a frame holding a named scroll region, the table named again by its caption,
// numeric columns marked, a selected row and row links carried as attributes. Text comes from the caller; this file
// holds no wording.
import { cx, h, escapeHtml, type Child, type El } from '../../lib/markup.ts';

export interface Column {
  head: Child;
  /** A column of numbers, or of one measure with its unit (a size, a duration): the head and the cells right-aligned in
   *  tabular figures, on one line. A ratio (17 / 20) or a number in a sentence is text. A cell's own num: false keeps that
   *  cell as text. */
  num?: boolean;
  /** The column's cells keep their text on one line (who, a time, a short state). */
  nowrap?: boolean;
  /** A column of long text (a statement, a description) stays at least this wide however the table is squeezed:
   *  sm 192 px, md 224 px, lg 288 px at the base text size. */
  min?: 'sm' | 'md' | 'lg';
  /** The row's main words (its name, its statement). A plain link in it reads as text until pointed at or focused; in a
   *  folding table it is each card's title, written without its label. */
  primary?: boolean;
  /** The selection column: narrow, its cells hold the row's checkbox (input.ch-table-checkbox). */
  check?: boolean;
  /** The words a folding table writes before each value of the column; the head when the head is text. */
  label?: string;
}
export interface Cell { value: Child; num?: boolean; nowrap?: boolean; check?: boolean }
export interface Row { cells: readonly Cell[]; selected?: boolean; href?: string }

/**
 * The frame (ch-table-wrap) clips; the region inside it (ch-table-scroll) scrolls, so it is the one that takes focus and
 * carries the name: a keyboard scrolls what has focus, and Safari does not give a scrolling box focus by itself. The
 * caption names the table for assistive technology; the heading above it already does for a sighted reader.
 *
 * width: 'content' makes each column as wide as its text (a long cell wraps at about 40 characters) and the table at
 * least as wide as its region, scrolling inside it when wider; without it the table fills its region and long cells wrap.
 * fold: below 560 px of region each row folds into a card, the primary cell its title and the others "label value".
 * tight: a table of many columns pads its cells less and lets its heads wrap below 640 px of region.
 * flush: the table is the whole body of a card (the card's flush body): no frame of its own, its first and last cells at
 * the card's inset, lined up with the card's title.
 * legible: while it reloads (aria-busy on the frame) its rows fade to 90 % instead of 55 %, so its words keep 4.5:1.
 */
export function table(p: { label: string; view?: string; columns: readonly Column[]; rows: readonly Row[]; width?: 'content'; fold?: boolean; tight?: boolean; flush?: boolean; legible?: boolean }): El {
  const columnOf = (index: number): Column => p.columns[index] ?? { head: null };
  return h('div', { class: tableWrapClass({ flush: p.flush, content: p.width === 'content', fold: p.fold, tight: p.tight, legible: p.legible }) },
    h('div', { class: 'ch-table-scroll', tabindex: '0', role: 'region', 'aria-label': p.label },
      h('table', { class: 'ch-table', 'data-view': p.view },
        h('caption', { class: 'ch-visually-hidden' }, p.label),
        h('thead', null, h('tr', null, p.columns.map((c) => h('th', {
          scope: 'col',
          class: cx(c.check && 'ch-table-check', c.num && 'is-num', c.min && `is-min-${c.min}`) || undefined,
        }, c.head)))),
        h('tbody', null, p.rows.map((r) => h('tr', {
          class: r.selected ? 'is-selected' : undefined,
          'aria-selected': r.selected ? 'true' : undefined,
          'data-row-href': r.href || undefined,
        }, r.cells.map((cell, index) => {
          const column = columnOf(index);
          const check = cell.check ?? column.check;
          return h('td', {
            class: cx(check && 'ch-table-check', column.primary && 'is-primary', (cell.num ?? column.num) && 'is-num', (cell.nowrap ?? column.nowrap) && 'is-nowrap') || undefined,
            'data-label': p.fold && !check && !column.primary ? labelOf(column) : undefined,
          }, cell.value);
        })))))));
}

function labelOf(column: Column): string | undefined {
  return column.label ?? (typeof column.head === 'string' ? column.head : undefined);
}

/**
 * Names the tables in a stretch of markup that still carry the placeholder name: the scroll region and the caption take
 * `name`. Tables already named are left as they are. It matches exactly what table() writes, which is why it lives here.
 */
export function nameTables(markup: string, name: string, placeholder: string): string {
  const unnamed = escapeHtml(placeholder);
  const pattern = new RegExp(`<div class="ch-table-scroll" tabindex="0" role="region" aria-label="${escapeRegExp(unnamed)}"><table class="ch-table"( data-view="[^"]*")?><caption class="ch-visually-hidden">${escapeRegExp(unnamed)}</caption>`, 'g');
  const label = escapeHtml(name);
  return markup.replace(pattern, (_all, view: string | undefined) =>
    `<div class="ch-table-scroll" tabindex="0" role="region" aria-label="${label}"><table class="ch-table"${view ?? ''}><caption class="ch-visually-hidden">${label}</caption>`);
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** The classes of a table for products that write their own: the frame (flush: the whole body of a card, its first and
 *  last cells at the card's inset; on2: on the second surface; fixed: a capped height that scrolls; content: columns as
 *  wide as their text; fold: rows fold into cards when narrow; tight: many columns pad less when narrow; legible: reloading
 *  rows fade to 90 %), the scroll region in it, then the table. */
export function tableWrapClass({ flush, on2, fixed, content, fold, tight, legible }: { flush?: boolean; on2?: boolean; fixed?: boolean; content?: boolean; fold?: boolean; tight?: boolean; legible?: boolean } = {}): string {
  return cx('ch-table-wrap', flush && 'ch-table-wrap--flush', on2 && 'ch-table-wrap--on2', fixed && 'ch-table-wrap--fixed', content && 'ch-table-wrap--content', fold && 'ch-table-wrap--fold', tight && 'ch-table-wrap--tight', legible && 'ch-table-wrap--legible');
}

export function tableClass(): string {
  return 'ch-table';
}

/** The classes of a table's parts and cells: the scroll region, a header's sort button, a number column (is-num), a cell
 *  that keeps to one line, a quiet one, a row's title and the line under it, a code, the selected row, the selection
 *  column and its checkbox, the row's main cell (is-primary) and the least widths of a long text column (is-min-*); the
 *  buttons that act on the table, under its frame at its end (actions). */
export const TABLE_PARTS = { scroll: 'ch-table-scroll', sort: 'ch-table-sort', num: 'is-num', nowrap: 'is-nowrap', muted: 'is-muted', title: 'ch-table-title', sub: 'ch-table-sub', code: 'ch-table-code', aside: 'ch-table-aside', empty: 'ch-table-empty', inline: 'ch-table-inline', selected: 'is-selected', check: 'ch-table-check', checkbox: 'ch-table-checkbox', primary: 'is-primary', minSm: 'is-min-sm', minMd: 'is-min-md', minLg: 'is-min-lg', actions: 'ch-table-actions' } as const;
