// 数据表格, as the console writes it today: a frame holding a named scroll region, the table named again by its caption,
// numeric columns marked, a selected row and row links carried as attributes. Text comes from the caller; this file
// holds no wording.
import { cx, h, escapeHtml, type Child, type El } from '../../lib/markup.ts';

export interface Column { head: Child; num?: boolean }
export interface Cell { value: Child; num?: boolean }
export interface Row { cells: readonly Cell[]; selected?: boolean; href?: string }

/**
 * The frame (ch-table-wrap) clips; the region inside it (ch-table-scroll) scrolls, so it is the one that takes focus and
 * carries the name: a keyboard scrolls what has focus, and Safari does not give a scrolling box focus by itself. The
 * caption names the table for assistive technology; the heading above it already does for a sighted reader.
 */
export function table(p: { label: string; view?: string; columns: readonly Column[]; rows: readonly Row[] }): El {
  return h('div', { class: 'ch-table-wrap' },
    h('div', { class: 'ch-table-scroll', tabindex: '0', role: 'region', 'aria-label': p.label },
      h('table', { class: 'ch-table', 'data-view': p.view },
        h('caption', { class: 'ch-visually-hidden' }, p.label),
        h('thead', null, h('tr', null, p.columns.map((c) => h('th', { scope: 'col', class: c.num ? 'is-num' : undefined }, c.head)))),
        h('tbody', null, p.rows.map((r) => h('tr', {
          class: r.selected ? 'is-selected' : undefined,
          'aria-selected': r.selected ? 'true' : undefined,
          'data-row-href': r.href || undefined,
        }, r.cells.map((c) => h('td', { class: c.num ? 'is-num' : undefined }, c.value))))))));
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

/** The classes of a table for products that write their own: the frame (flush: the whole body of a card; on2: on the
 *  second surface; fixed: a capped height that scrolls), the scroll region in it, then the table. */
export function tableWrapClass({ flush, on2, fixed }: { flush?: boolean; on2?: boolean; fixed?: boolean } = {}): string {
  return cx('ch-table-wrap', flush && 'ch-table-wrap--flush', on2 && 'ch-table-wrap--on2', fixed && 'ch-table-wrap--fixed');
}

export function tableClass(): string {
  return 'ch-table';
}

/** The classes of a table's parts and cells: the scroll region, a header's sort button, a number column (is-num), a cell
 *  that keeps to one line, a quiet one, a row's title and the line under it, a code, the selected row. */
export const TABLE_PARTS = { scroll: 'ch-table-scroll', sort: 'ch-table-sort', num: 'is-num', nowrap: 'is-nowrap', muted: 'is-muted', title: 'ch-table-title', sub: 'ch-table-sub', code: 'ch-table-code', inline: 'ch-table-inline', selected: 'is-selected' } as const;
