// 单选. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a radio row (the label: the input, then its words). card: a card with its consequence written on it. */
export function radioClass({ card }: { card?: boolean } = {}): string {
  return cx('ch-radio', card && 'ch-radio--card');
}

/** The class of a group of radios: rows under each other, or side by side (row) for short options. */
export function radioGroupClass({ row }: { row?: boolean } = {}): string {
  return cx('ch-radio-group', row && 'ch-radio-group--row');
}

export const RADIO_PARTS = { text: 'ch-radio-text', title: 'ch-radio-title', hint: 'ch-radio-hint', icon: 'ch-radio-icon', cards: 'ch-radio-cards' } as const;
