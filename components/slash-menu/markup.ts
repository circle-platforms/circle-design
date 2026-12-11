// 斜杠命令. Words come from the caller; this file holds no wording.

/** The class of the "/" commands' completion list, a menu whose options (role="option") mark the one the keys are on
 *  with aria-selected. */
export function slashClass(): string {
  return 'ch-slash';
}

export const SLASH_PARTS = { cmd: 'ch-slash-cmd', desc: 'ch-slash-desc' } as const;
