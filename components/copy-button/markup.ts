// 复制按钮. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a copy button beside the value it copies: label when a word follows the icon, xs for the 24-pixel size, md for the 30-pixel size,
 *  corner for the top right of a block of text. Once it has copied, data-state="copied" for 1.2 seconds turns the icon
 *  into a drawn check. In a code block's tools the copy button is the code block's own (CODE_PARTS.copy). */
export function copyClass({ label, xs, md, corner }: { label?: boolean; xs?: boolean; md?: boolean; corner?: boolean } = {}): string {
  return cx('ch-copy', label && 'ch-copy--label', xs && 'ch-copy--xs', md && 'ch-copy--md', corner && 'ch-copy--corner');
}

/** A copy button's parts: the square holding its two marks (the copy icon while idle, the check once done), the word
 *  with its replacements, and a value written with its button. */
export const COPY_PARTS = { marks: 'ch-copy-marks', idle: 'ch-copy-idle', done: 'ch-copy-done', label: 'ch-copy-label', value: 'ch-copy-value', code: 'ch-copy-code', codeRow: 'ch-copy-code-row', codeValue: 'ch-copy-code-value' } as const;
