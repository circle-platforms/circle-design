// 进度条. Text comes from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a progress bar, for products that write their own elements: the track and its fill take PROGRESS_PARTS.
 *  lg: the large size. */
export function progressClass({ size }: { size?: 'lg' } = {}): string {
  return cx('ch-progress', size === 'lg' && 'ch-progress--lg');
}
export const PROGRESS_PARTS = { track: 'ch-progress-track', fill: 'ch-progress-fill', head: 'ch-progress-head', label: 'ch-progress-label', pct: 'ch-progress-pct', note: 'ch-progress-note' } as const;
