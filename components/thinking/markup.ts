// 思考. Words come from the caller; this file holds no wording.

/** The class of a model's thinking folded under a quiet line (a details element): the chevron, the icon, the label, the
 *  newest heading on the line, the full text in the body. data-heading-only when there is nothing more to open;
 *  data-state="active" while the model thinks. */
export function thinkClass(): string {
  return 'ch-think';
}

export const THINK_PARTS = { chev: 'ch-think-chev', icon: 'ch-think-icon', label: 'ch-think-label', line: 'ch-think-line', body: 'ch-think-body' } as const;
