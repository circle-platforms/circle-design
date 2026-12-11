// 加载中. This file holds no wording: the product says what is loading next to it.
import { cx } from '../../lib/markup.ts';

/** The class of a spinner, for products that write their own element. size: sm or lg; kind: ring or orbit; accent: the
 *  accent colour. */
export function spinnerClass({ size, kind, accent }: { size?: 'sm' | 'lg'; kind?: 'ring' | 'orbit'; accent?: boolean } = {}): string {
  return cx('ch-spinner', size && `ch-spinner--${size}`, kind && `ch-spinner--${kind}`, accent && 'ch-spinner--accent');
}
