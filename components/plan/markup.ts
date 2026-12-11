// 计划. Words come from the caller; this file holds no wording.

/** The class of a plan: its steps with their marks. The card that asks what to do with a written plan, the plan read
 *  as a document and the line that says it is done have their parts in PLAN_PARTS. */
export function planClass(): string {
  return 'ch-plan';
}

export const PLAN_PARTS = { actions: 'ch-plan-actions', actionsNote: 'ch-plan-actions-note', card: 'ch-plan-card', cardFoot: 'ch-plan-card-foot', cardFrom: 'ch-plan-card-from', cardHead: 'ch-plan-card-head', count: 'ch-plan-count', cursor: 'ch-plan-cursor', doc: 'ch-plan-doc', docBody: 'ch-plan-doc-body', docHead: 'ch-plan-doc-head', docWhen: 'ch-plan-doc-when', done: 'ch-plan-done', file: 'ch-plan-file', fold: 'ch-plan-fold', head: 'ch-plan-head', mark: 'ch-plan-mark', more: 'ch-plan-more', note: 'ch-plan-note', now: 'ch-plan-now', state: 'ch-plan-state', step: 'ch-plan-step', steps: 'ch-plan-steps', text: 'ch-plan-text', title: 'ch-plan-title', toggle: 'ch-plan-toggle', words: 'ch-plan-words' } as const;
