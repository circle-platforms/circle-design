// 记忆. Words come from the caller; this file holds no wording.

/** The class of the workbench's memory list: a listbox whose rows are option buttons. */
export function memoriesClass(): string {
  return 'ch-memories';
}

/** The class of one row of the list, an option button selected by its aria-selected. */
export function memoryClass(): string {
  return 'ch-memory';
}

/**
 * A memory's parts: the row's mark (filled while selected), its main column with the title, the line of facts, the state
 * (data-state enabled, disabled, conflicted or deleted) and the place at the line's end. The detail: its column, the
 * tags line, the title, where and when, the rendered body or the console's raw text, the versions under their
 * label, the actions at its foot and the line shown while nothing is chosen. The dialog: the fields, and after the check
 * the preview with its title and the text that will be saved.
 */
export const MEMORY_PARTS = {
  mark: 'ch-memory-mark',
  main: 'ch-memory-main',
  title: 'ch-memory-title',
  meta: 'ch-memory-meta',
  path: 'ch-memory-path',
  state: 'ch-memory-state',
  detail: 'ch-memory-detail',
  tags: 'ch-memory-tags',
  heading: 'ch-memory-heading',
  where: 'ch-memory-where',
  body: 'ch-memory-body',
  raw: 'ch-memory-raw',
  history: 'ch-memory-history',
  label: 'ch-memory-label',
  foot: 'ch-memory-foot',
  none: 'ch-memory-none',
  fields: 'ch-memory-fields',
  preview: 'ch-memory-preview',
  previewTitle: 'ch-memory-preview-title',
  previewText: 'ch-memory-preview-text',
} as const;
