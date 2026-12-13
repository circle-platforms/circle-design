// 切换按钮. Its name is the caller's; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a toggle button, added to a button's or an icon button's own classes (ch-icon-btn ch-toggle): pressed
 *  (aria-pressed="true") it takes the pressed ground and a 1-pixel line in the focus colour. accent: a mode's toggle,
 *  pressed in its area colour; plan: plan mode's, violet. */
export function toggleClass({ accent, plan }: { accent?: boolean; plan?: boolean } = {}): string {
  return cx('ch-toggle', accent && 'ch-toggle--accent', plan && 'ch-toggle--plan');
}
