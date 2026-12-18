// 差异. Paths and lines come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a change for products that write their own. plain: no line numbers; compact: the small one under a tool
 *  call; copy: rows copied as they were, the sign and number in one gutter and a newline between rows; fill: it takes
 *  the height its room gives it (the changes mode's view), ending with its last line when short and scrolling its body
 *  when long, with no cap of its own. */
export function diffClass({ plain, compact, copy, fill }: { plain?: boolean; compact?: boolean; copy?: boolean; fill?: boolean } = {}): string {
  return cx('ch-diff', plain && 'ch-diff--plain', compact && 'ch-diff--compact', copy && 'ch-diff--copy', fill && 'ch-diff--fill');
}

/** The classes of a change's parts: the head (path, its folder, the added and removed counts, a tag, tools), the body and
 *  its rows (a row: sign, number, code; or the one gutter of the copied form), a hunk line. A row adds is-add or is-del. */
export const DIFF_PARTS = { head: 'ch-diff-head', path: 'ch-diff-path', dir: 'ch-diff-dir', stat: 'ch-diff-stat', tag: 'ch-diff-tag', tools: 'ch-diff-tools', body: 'ch-diff-body', rows: 'ch-diff-rows', row: 'ch-diff-row', sign: 'ch-diff-sign', num: 'ch-diff-num', gutter: 'ch-diff-gutter', code: 'ch-diff-code', hunk: 'ch-diff-hunk', word: 'ch-diff-word', add: 'is-add', del: 'is-del' } as const;
