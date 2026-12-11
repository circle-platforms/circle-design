// 弹出层. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a popover, the small panel a button opens: wide for 380 pixels instead of 300. */
export function popoverClass({ wide }: { wide?: boolean } = {}): string {
  return cx('ch-float', 'ch-popover', wide && 'ch-popover--wide');
}

/** A popover's parts: its head with the title, its body with sections and their labels, its foot with the actions (a
 *  secondary one such as "clear" at the left), the count on the button that opens a filter panel, and a read-only
 *  field with its copy button. A form may wrap the head, the body and the foot. */
export const POPOVER_PARTS = { head: 'ch-popover-head', title: 'ch-popover-title', body: 'ch-popover-body', section: 'ch-popover-section', label: 'ch-popover-label', foot: 'ch-popover-foot', count: 'ch-popover-count', copy: 'ch-popover-copy' } as const;
