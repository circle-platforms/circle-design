// 空状态. Its words come from the caller; this file holds no wording.
import { cx, h, type Child, type El } from '../../lib/markup.ts';

/** center: words under the art, centred (a whole pane); compact: less space around (a panel or a list); card: inside a
 *  card, no frame of its own and the card's inset around it. */
export function emptyClass({ center, compact, framed, row, card }: { center?: boolean; compact?: boolean; framed?: boolean; row?: boolean; card?: boolean } = {}): string {
  return cx('ch-empty', center && 'ch-empty--center', compact && 'ch-empty--compact', framed && 'ch-empty--framed', row && 'ch-empty--row', card && 'ch-empty--card');
}

/** The classes of an empty state's parts for products that write their own: the drawing (art), the words beside it in a
 *  row (body), the title, the line under it (text) and the actions. A drawer mode's line icon is a direct child with the
 *  icon's class (ch-i). */
export const EMPTY_PARTS = { art: 'ch-empty-art', body: 'ch-empty-body', title: 'ch-empty-title', text: 'ch-empty-text', actions: 'ch-empty-actions' } as const;

/**
 * An empty list as the console writes it: one fact as the title, one line on what appears here, at most one action.
 * framed draws the area's edge, for an empty list that stands on the page rather than inside a card; card is the one
 * inside a card: the card's edge is its frame, and it stands off that edge by the card's inset.
 */
export function emptyState(p: { title: Child; text?: Child; action?: Child; framed?: boolean; center?: boolean; compact?: boolean; card?: boolean }): El {
  return h('div', { class: emptyClass({ framed: p.framed, center: p.center, compact: p.compact, card: p.card }) },
    h('p', { class: 'ch-empty-title' }, p.title),
    p.text ? h('p', { class: 'ch-empty-text' }, p.text) : null,
    p.action ? h('div', { class: 'ch-empty-actions' }, p.action) : null);
}
