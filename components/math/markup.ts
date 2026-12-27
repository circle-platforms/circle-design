// 公式. The formula's markup comes from lib/tex.ts; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a formula, on the element around its MathML. block: on a line of its own, scrolling when it is wider than its
 *  room; source: one that cannot be read, shown as it was written. */
export function mathClass({ block, source }: { block?: boolean; source?: boolean } = {}): string {
  return cx('ch-math', block && 'ch-math--block', source && 'ch-math--source');
}
