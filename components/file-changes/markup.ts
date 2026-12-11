// 文件改动. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a pull request's state in the overview's changes card: run while checks run, fail when one failed. */
export function changesStateClass(state?: 'run' | 'fail'): string {
  return cx(state && `ch-changes-state--${state}`);
}

/** The changes card's parts: the counts, the pull request row and its title. */
export const CHANGES_PARTS = { n: 'ch-changes-n', pr: 'ch-changes-pr', title: 'ch-changes-title' } as const;
