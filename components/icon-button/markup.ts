// 图标按钮. Its name is the caller's aria-label; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The classes of an icon button. sm is the compact 26-pixel size the workbench uses in its bars and rows, xs the 24-pixel
 *  one for a line of small words (a message's actions); away marks
 *  what it opens as open in a window of its own (a dot under the icon). */
export function iconBtnClass({ size, bordered, danger, away }: { size?: 'sm' | 'xs'; bordered?: boolean; danger?: boolean; away?: boolean } = {}): string {
  return cx('ch-icon-btn', size === 'sm' && 'ch-icon-btn--sm', size === 'xs' && 'ch-icon-btn--xs', bordered && 'ch-icon-btn--bordered', danger && 'ch-icon-btn--danger', away && 'ch-icon-btn--away');
}
