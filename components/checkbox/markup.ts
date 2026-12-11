// 复选框. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a checkbox row (the label: the box with the input and its marks, then the words). area: the area's
 *  colour when checked. */
export function checkClass({ area }: { area?: boolean } = {}): string {
  return cx('ch-check', area && 'ch-check--area');
}

/** The class of a group of checkboxes; nested: one level under a parent box. */
export function checkGroupClass({ nested }: { nested?: boolean } = {}): string {
  return cx('ch-check-group', nested && 'ch-check-group--nested');
}

export const CHECK_PARTS = { box: 'ch-check-box', tick: 'ch-check-tick', dash: 'ch-check-dash', text: 'ch-check-text', hint: 'ch-check-hint' } as const;

/** The marks drawn over the box, in a 16 by 16 view box: the tick when checked, the dash when partly checked. */
export const CHECK_MARKS = { viewBox: '0 0 16 16', tick: 'M4 8.5 7 11.5 12 5', dash: 'M4.5 8h7' } as const;
