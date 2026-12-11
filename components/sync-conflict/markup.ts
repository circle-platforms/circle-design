// 同步冲突. Words come from the caller; this file holds no wording.

/** The class of the resolving part of the "处理冲突" dialog's body. */
export function conflictClass(): string {
  return 'ch-conflict';
}

/** Its parts: the fields (content and candidate), after the check the preview with its title and the text that will be
 *  saved, the line once it is resolved; and where a conflict shows elsewhere: the state, the sync line, a refused change
 *  and the console's line. */
export const CONFLICT_PARTS = { edit: 'ch-conflict-edit', preview: 'ch-conflict-preview', previewTitle: 'ch-conflict-preview-title', previewText: 'ch-conflict-preview-text', done: 'ch-conflict-done', state: 'ch-conflict-state', sync: 'ch-conflict-sync', refusal: 'ch-conflict-refusal', line: 'ch-conflict-line' } as const;
