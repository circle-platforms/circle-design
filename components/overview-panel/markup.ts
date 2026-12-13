// 概览. Words come from the caller; this file holds no wording.

/** The class of the overview column beside the conversation. A card (OVERVIEW_PARTS.card) is a details element whose
 *  summary is its head, or a section whose head is a button with aria-expanded inside the card's heading. The drawer
 *  buttons are toggle icon buttons (iconBtnClass() with toggleClass()); sep is the thin line after the overview's own. */
export function overviewClass(): string {
  return 'ch-overview';
}

export const OVERVIEW_PARTS = { body: 'ch-overview-body', card: 'ch-overview-card', chev: 'ch-overview-chev', detail: 'ch-overview-detail', dot: 'ch-overview-dot', end: 'ch-overview-end', facts: 'ch-overview-facts', head: 'ch-overview-head', letter: 'ch-overview-letter', list: 'ch-overview-list', mark: 'ch-overview-mark', more: 'ch-overview-more', name: 'ch-overview-name', path: 'ch-overview-path', row: 'ch-overview-row', sep: 'ch-overview-sep', sub: 'ch-overview-sub', summary: 'ch-overview-summary', tag: 'ch-overview-tag', two: 'ch-overview-two' } as const;
