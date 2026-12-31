// 错误状态. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/**
 * The class of an error state, for products that write their own element: the fact first, then what to do about it.
 * inline: inside a block, an icon and the words beside it; framed: a hairline round it; center: centred in an empty pane; page: the whole
 * of a page of its own (a warning a browser shows in place of a site): a column in the middle of the window.
 */
export function errorClass({ inline, framed, center, page }: { inline?: boolean; framed?: boolean; center?: boolean; page?: boolean } = {}): string {
  return cx('ch-error', inline && 'ch-error--inline', framed && 'ch-error--framed', center && 'ch-error--center', page && 'ch-error--page');
}

/** The classes of an error state's parts: icon (inline only), body > title, text, fix, actions; on a page of its own also code (the
 *  error's name), ends (the actions at the two ends of the column) and details (what opens under them). */
export const ERROR_PARTS = { art: 'ch-error-art', icon: 'ch-error-icon', body: 'ch-error-body', title: 'ch-error-title', text: 'ch-error-text', fix: 'ch-error-fix', actions: 'ch-error-actions', ends: 'ch-error-actions--ends', code: 'ch-error-code', details: 'ch-error-details', server: 'ch-error-server', more: 'ch-error-more' } as const;
