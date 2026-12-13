// 被拒绝的调用. Words come from the caller (the server's own words as it sent them); this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a refusal: the workbench share dialog's block, or line for the one line under the sync settings' facts. */
export function refusalClass({ line }: { line?: boolean } = {}): string {
  return cx('ch-refusal', line && 'ch-refusal--line');
}

/** A refusal's parts: the head with its icon and title, and each paragraph of the server's words. */
export const REFUSAL_PARTS = { head: 'ch-refusal-head', icon: 'ch-refusal-icon', title: 'ch-refusal-title', text: 'ch-refusal-text' } as const;

/** The class of the console's list of refusals: one error a line, the server's own words. */
export function refusalsClass(): string {
  return 'ch-refusals';
}

/** A list of refusals' parts: the list (list), on each line the error's code (code) and, after the message, the fix and
 *  what else the server said (fix); the line under the list (more: how many more and where to read them all). */
export const REFUSALS_PARTS = { list: 'ch-refusals-list', code: 'ch-refusals-code', fix: 'ch-refusals-fix', more: 'ch-refusals-more' } as const;
