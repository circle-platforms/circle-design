// 上下文用量. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of the context's usage bar (its width from the --v custom property); lg for the bar in the overview's
 *  context card. */
export function ctxMeterClass({ lg }: { lg?: boolean } = {}): string {
  return cx('ch-ctx-meter', lg && 'ch-ctx-meter--lg');
}

/** The context card's parts: the percentage, a file the context holds, a memory loaded into it. */
export const CTX_PARTS = { pct: 'ch-ctx-pct', file: 'ch-ctx-file', memory: 'ch-ctx-memory' } as const;
