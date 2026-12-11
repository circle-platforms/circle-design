// 卡片. Words come from the caller; this file holds no wording.

/** The class of a card: a bordered surface with a head line, a body and an optional foot. */
export function cardClass(): string {
  return 'ch-card';
}

/** A card's parts: the head with the mark (a connection card's tile), the titles block (the name with a line under it),
 *  the title, the meta line and the tail at the head's end; the body, stacked for a connection card; the foot and a note;
 *  checks, the list of what a connection lets Circle do, a check before each line. */
export const CARD_PARTS = { head: 'ch-card-head', mark: 'ch-card-mark', titles: 'ch-card-titles', title: 'ch-card-title', meta: 'ch-card-meta', tail: 'ch-card-tail', body: 'ch-card-body', stack: 'ch-card-body--stack', foot: 'ch-card-foot', note: 'ch-card-note', checks: 'ch-card-checks' } as const;
