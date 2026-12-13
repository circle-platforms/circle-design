// 批量操作条. Words come from the caller; this file holds no wording.
import { cx, h, type Attrs, type Child, type El } from '../../lib/markup.ts';

/**
 * The class of the bar of a list's checked rows. sticky: it stays at the bottom of the scrolling list it serves. auto:
 * without script, it shows only while a checkbox in the block that holds it is checked (the bar's parent, a form around
 * the bar and its list), rising in each time it appears; with script the bar is hidden and shown by its hidden attribute.
 */
export function bulkBarClass({ sticky, auto }: { sticky?: boolean; auto?: boolean } = {}): string {
  return cx('ch-bulkbar', sticky && 'ch-bulkbar--sticky', auto && 'ch-bulkbar--auto');
}

/** The parts of the bar: what is checked, the actions at its end, a hairline between groups of actions. */
export const BULKBAR_PARTS = { count: 'ch-bulkbar-count', actions: 'ch-bulkbar-actions', sep: 'ch-bulkbar-sep' } as const;

/**
 * The bar as a page without script writes it (the console): what is checked, then the actions at the bar's end. Put it
 * in the block that holds the list's checkboxes, beside the list (a form whose submit buttons are the actions), and
 * give it auto so that it shows only while one of them is checked. The count is a polite live region (role="status"):
 * when the page's script writes the new count, it is read out. label: its name for assistive technology, which makes it
 * a toolbar; give one only when the bar holds three or more actions (the WAI-ARIA toolbar pattern): with fewer, the
 * count and the buttons say what the bar is for. attrs: the product's own.
 */
export function bulkBar(p: { count: Child; actions: Child; label?: string; auto?: boolean; sticky?: boolean; attrs?: Attrs }): El {
  return h('div', { class: bulkBarClass({ sticky: p.sticky, auto: p.auto }), role: p.label ? 'toolbar' : undefined, 'aria-label': p.label || undefined, ...p.attrs },
    h('span', { class: BULKBAR_PARTS.count, role: 'status' }, p.count),
    h('div', { class: BULKBAR_PARTS.actions }, p.actions));
}
