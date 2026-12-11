// 用量. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/**
 * The class of a meter (used out of a limit), for products that write their own elements: its parts take METER_PARTS,
 * the track carries role="meter" and its values, and data-state="near" or "over" on the meter colours the fill (the words
 * must say it too). thin: the 4 px track.
 */
export function meterClass({ thin }: { thin?: boolean } = {}): string {
  return cx('ch-meter', thin && 'ch-meter--thin');
}

export const METER_PARTS = { head: 'ch-meter-head', label: 'ch-meter-label', value: 'ch-meter-value', track: 'ch-meter-track', fill: 'ch-meter-fill', limit: 'ch-meter-limit', note: 'ch-meter-note' } as const;
