// 下拉选择. Options come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a select, the native element itself. sm: the small height; block: the whole width. */
export function selectClass({ size, block }: { size?: 'sm'; block?: boolean } = {}): string {
  return cx('ch-select', size === 'sm' && 'ch-select--sm', block && 'ch-select--block');
}
