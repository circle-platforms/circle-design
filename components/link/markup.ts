// 链接. Text comes from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/**
 * The class of a link, for products that write their own element. quiet: secondary text that turns to the link colour
 * on hover; standalone: a link on its own line; out: it leaves the product (an arrow follows); more: it opens more of the
 * same; sm: the small size.
 */
export function linkClass({ quiet, standalone, out, more, size }: { quiet?: boolean; standalone?: boolean; out?: boolean; more?: boolean; size?: 'sm' } = {}): string {
  return cx('ch-link', quiet && 'ch-link--quiet', standalone && 'ch-link--standalone', out && 'ch-link--out', more && 'ch-link--more', size === 'sm' && 'ch-link--sm');
}
