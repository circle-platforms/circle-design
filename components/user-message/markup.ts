// 用户消息. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a message from the person; shell when it is a command run in the shell (its exit under it). */
export function msgClass({ shell }: { shell?: boolean } = {}): string {
  return cx('ch-msg', shell && 'ch-msg--shell');
}

export const MSG_PARTS = { att: 'ch-msg-att', attName: 'ch-msg-att-name', atts: 'ch-msg-atts', bubble: 'ch-msg-bubble', exit: 'ch-msg-exit', foot: 'ch-msg-foot', text: 'ch-msg-text' } as const;
