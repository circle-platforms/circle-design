// 时间. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a time (a time element whose title is the full moment); mono for a column of times, elapsed for a
 *  duration that counts. */
export function whenClass({ mono, elapsed }: { mono?: boolean; elapsed?: boolean } = {}): string {
  return cx('ch-when', mono && 'ch-when--mono', elapsed && 'ch-when--elapsed');
}
