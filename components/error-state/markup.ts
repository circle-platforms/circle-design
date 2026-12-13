// 错误状态. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/**
 * The class of an error state, for products that write their own element: the fact first, then what to do about it.
 * inline: inside a block, an icon and the words beside it; framed: a hairline round it; center: centred in an empty pane.
 */
export function errorClass({ inline, framed, center }: { inline?: boolean; framed?: boolean; center?: boolean } = {}): string {
  return cx('ch-error', inline && 'ch-error--inline', framed && 'ch-error--framed', center && 'ch-error--center');
}

/** The classes of an error state's parts: icon (inline only), body > title, text, fix, actions. */
export const ERROR_PARTS = { art: 'ch-error-art', icon: 'ch-error-icon', body: 'ch-error-body', title: 'ch-error-title', text: 'ch-error-text', fix: 'ch-error-fix', actions: 'ch-error-actions', server: 'ch-error-server', more: 'ch-error-more' } as const;
