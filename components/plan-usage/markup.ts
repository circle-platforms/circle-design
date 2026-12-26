// 套餐用量. Words come from the caller; this file holds no wording.

/** The class of the limits of the plan a connection is on: the body of the overview's card, a list with an item for each
 *  limit. The card, its head and the short words in the head are the overview's (OVERVIEW_PARTS). */
export function usageClass(): string {
  return 'ch-usage';
}

/** The parts of the list. A limit is a row (row, with data-state="near" close to the limit and "over" once it is used up):
 *  its name (name), a thin meter (meterClass({ thin: true }), METER_PARTS, with the same data-state), how much of it is
 *  used, or that it is used up (pct), and when it starts again (reset). The quiet line under the rows says from when the
 *  numbers are, where newer ones could not be read (note). top goes on the thin meter that stands in the card's head
 *  while the card is folded. */
export const USAGE_PARTS = { row: 'ch-usage-row', name: 'ch-usage-name', pct: 'ch-usage-pct', reset: 'ch-usage-reset', note: 'ch-usage-note', top: 'ch-usage-top' } as const;
