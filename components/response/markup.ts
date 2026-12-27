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

/** The class of a turn's own actions on its foot's row (the workbench's file undo), which fade in and out. quiet: an
 *  older turn's, unseen until the turn or its row is pointed at, or one of them has the keyboard; they keep their place
 *  on the row. */
export function replyActionsClass({ quiet }: { quiet?: boolean } = {}): string {
  return cx('ch-reply-actions', quiet && 'is-quiet');
}

/** Parts of the prose. task: a list item that is a task, its first child the library's checkbox box (CHECK_PARTS.box) with a
 *  disabled input; notes: the footnotes under the text, notesTitle their heading. */
export const PROSE_PARTS = { task: 'ch-prose-task', notes: 'ch-prose-notes', notesTitle: 'ch-prose-notes-title' } as const;

export const REPLY_PARTS = { body: 'ch-reply-body', foot: 'ch-reply-foot', stopped: 'ch-reply-stopped', table: 'ch-reply-table', usage: 'ch-reply-usage' } as const;
