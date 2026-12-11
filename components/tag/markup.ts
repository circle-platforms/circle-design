// 标签. Text comes from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a tag, for products that write their own element. mono: an identifier; soft: on a tinted ground; sm: small. */
export function tagClass({ mono, soft, size }: { mono?: boolean; soft?: boolean; size?: 'sm' } = {}): string {
  return cx('ch-tag', mono && 'ch-tag--mono', soft && 'ch-tag--soft', size === 'sm' && 'ch-tag--sm');
}
/** A row of tags. */
export function tagsClass(): string {
  return 'ch-tags';
}
