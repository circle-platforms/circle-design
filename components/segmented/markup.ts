// 分段选择: a radio group (role="radiogroup", each option role="radio" with aria-checked, one Tab stop, arrow keys
// move the choice). This file gives the classes; the product writes the element and its keyboard handling.
import { cx } from '../../lib/markup.ts';

export function segClass({ size, block }: { size?: 'sm'; block?: boolean } = {}): string {
  return cx('ch-seg', size === 'sm' && 'ch-seg--sm', block && 'ch-seg--block');
}
