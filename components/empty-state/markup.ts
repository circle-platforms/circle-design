// 空状态. Its words come from the caller; this file holds no wording.
import { cx, h, type Child, type El } from '../../lib/markup.ts';

/** center: words under the art, centred (a whole pane); compact: less space around (a panel or a list). */
export function emptyClass({ center, compact, framed, row }: { center?: boolean; compact?: boolean; framed?: boolean; row?: boolean } = {}): string {
  return cx('ch-empty', center && 'ch-empty--center', compact && 'ch-empty--compact', framed && 'ch-empty--framed', row && 'ch-empty--row');
}

/** The classes of an empty state's parts for products that write their own: the drawing (art), the words beside it in a
 *  row (body), the title, the line under it (text) and the actions. A drawer mode's line icon is a direct child with the
 *  icon's class (ch-i). */
export const EMPTY_PARTS = { art: 'ch-empty-art', body: 'ch-empty-body', title: 'ch-empty-title', text: 'ch-empty-text', actions: 'ch-empty-actions' } as const;

/**
 * An empty list as the console writes it: one fact as the title, one line on what appears here, at most one action.
 * framed draws the area's edge, for an empty list that stands on the page rather than inside a card.
 */
export function emptyState(p: { title: Child; text?: Child; action?: Child; framed?: boolean; center?: boolean; compact?: boolean }): El {
  return h('div', { class: emptyClass({ framed: p.framed, center: p.center, compact: p.compact }) },
    h('p', { class: 'ch-empty-title' }, p.title),
    p.text ? h('p', { class: 'ch-empty-text' }, p.text) : null,
    p.action ? h('div', { class: 'ch-empty-actions' }, p.action) : null);
}
