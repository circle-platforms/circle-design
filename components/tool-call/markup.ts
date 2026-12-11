// 工具调用. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of one tool call: a details element whose summary is the row, or, when the row holds other buttons (the
 *  file it acted on, open in terminal), a div whose row (TOOLCALL_PARTS.row) has a head button with aria-expanded that
 *  opens and folds it. Its state goes in data-state: running, failed, waiting, rejected, cancelled or unknown; a call
 *  that finished has none. */
export function toolCallClass(): string {
  return 'ch-toolcall';
}

/** The class of a list of calls; stack draws one step's calls in one block, a hairline between them. */
export function toolCallsClass({ stack }: { stack?: boolean } = {}): string {
  return cx('ch-toolcalls', stack && 'ch-toolcalls--stack');
}

export const TOOLCALL_PARTS = { act: 'ch-toolcall-act', agent: 'ch-toolcall-agent', agents: 'ch-toolcall-agents', block: 'ch-toolcall-block', body: 'ch-toolcall-body', chev: 'ch-toolcall-chev', copy: 'ch-toolcall-copy', diff: 'ch-toolcall-diff', done: 'ch-toolcall-done', end: 'ch-toolcall-end', head: 'ch-toolcall-head', icon: 'ch-toolcall-icon', io: 'ch-toolcall-io', label: 'ch-toolcall-label', meta: 'ch-toolcall-meta', more: 'ch-toolcall-more', note: 'ch-toolcall-note', obj: 'ch-toolcall-obj', peek: 'ch-toolcall-peek', row: 'ch-toolcall-row', spin: 'ch-toolcall-spin', state: 'ch-toolcall-state', time: 'ch-toolcall-time', verb: 'ch-toolcall-verb' } as const;
