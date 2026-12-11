// 回复. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of Circle's reply: the body's prose, the foot with the time and usage; interim when its words lead to
 *  more work (the foot shows on hover). */
export function replyClass({ interim }: { interim?: boolean } = {}): string {
  return cx('ch-reply', interim && 'is-interim');
}

/** The reply's prose (headings, lists, code, quotes, tables) outside a reply: a plan, a knowledge entry, a file read as
 *  text, the thinking body. */
export const PROSE = 'ch-prose';

export const REPLY_PARTS = { body: 'ch-reply-body', foot: 'ch-reply-foot', stopped: 'ch-reply-stopped', table: 'ch-reply-table', usage: 'ch-reply-usage' } as const;
