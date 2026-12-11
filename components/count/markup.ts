// 数量. The number comes from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a number that follows a name. pill: on its own ground; tone new: something arrived, alert: something
 *  failed (both pills). */
export function countClass({ pill, tone }: { pill?: boolean; tone?: 'new' | 'alert' } = {}): string {
  return cx('ch-count', pill && !tone && 'ch-count--pill', tone && `ch-count--${tone}`);
}
