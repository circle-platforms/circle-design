// 提及. Words come from the caller; this file holds no wording.

/** The class of the "@" files' completion list, a menu whose options (role="option") mark the one the keys are on with
 *  aria-selected. */
export function mentionClass(): string {
  return 'ch-mention';
}

export const MENTION_PARTS = { lang: 'ch-mention-lang', path: 'ch-mention-path' } as const;
