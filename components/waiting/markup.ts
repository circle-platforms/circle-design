// 等待状态. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a wait (data-state says what for); block when it stands on its own line rather than in a row. */
export function waitClass({ block }: { block?: boolean } = {}): string {
  return cx('ch-wait', block && 'ch-wait--block');
}

export const WAIT_PARTS = { cancel: 'ch-wait-cancel', elapsed: 'ch-wait-elapsed', mark: 'ch-wait-mark', n: 'ch-wait-n', note: 'ch-wait-note', roll: 'ch-wait-roll', text: 'ch-wait-text' } as const;
