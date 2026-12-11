// 快捷键. The keys come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of one key, for products that write their own kbd element. sm: the small size; plain: without the key cap. */
export function kbdClass({ size, plain }: { size?: 'sm'; plain?: boolean } = {}): string {
  return cx('ch-kbd', size === 'sm' && 'ch-kbd--sm', plain && 'ch-kbd--plain');
}
