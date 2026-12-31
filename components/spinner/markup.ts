// 加载中. This file holds no wording: the product says what is loading next to it.
import { cx } from '../../lib/markup.ts';

/** The class of a spinner, for products that write their own element. size: sm or lg; accent: the accent
 *  colour. */
export function spinnerClass({ size, accent }: { size?: 'sm' | 'lg'; accent?: boolean } = {}): string {
  return cx('ch-spinner', size && `ch-spinner--${size}`, accent && 'ch-spinner--accent');
}
