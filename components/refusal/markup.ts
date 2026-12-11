// 被拒绝的调用. Words come from the caller (the server's own words as it sent them); this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a refusal: the workbench share dialog's block, or line for the one line under the sync settings' facts. */
export function refusalClass({ line }: { line?: boolean } = {}): string {
  return cx('ch-refusal', line && 'ch-refusal--line');
}

/** A refusal's parts: the head with its icon and title, and each paragraph of the server's words. */
export const REFUSAL_PARTS = { head: 'ch-refusal-head', icon: 'ch-refusal-icon', title: 'ch-refusal-title', text: 'ch-refusal-text' } as const;
