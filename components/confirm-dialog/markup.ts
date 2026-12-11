// 确认. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class a dialog card adds when it confirms an action: danger for one that cannot be undone, share for sharing to the
 *  public space; with neither, the confirmation is a warning. Use it with dialogClass({ size: 'sm' }) for a short one. */
export function confirmClass({ tone }: { tone?: 'danger' | 'share' } = {}): string {
  return cx(tone && `ch-confirm--${tone}`);
}

/** A confirmation's parts: the main row with its icon and its text (the title, the consequences, a list of them); the
 *  preflight checks, each with its mark, its text and a fix; the field for typing a name to confirm. */
export const CONFIRM_PARTS = { main: 'ch-confirm-main', icon: 'ch-confirm-icon', text: 'ch-confirm-text', list: 'ch-confirm-list', checks: 'ch-confirm-checks', check: 'ch-confirm-check', mark: 'ch-confirm-mark', checkText: 'ch-confirm-check-text', fix: 'ch-confirm-fix', type: 'ch-confirm-type' } as const;
