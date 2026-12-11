// 知识条目. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a list of entries. The workbench's list is a listbox whose entries are option buttons. */
export function entriesClass(): string {
  return 'ch-entries';
}

/** The class of one entry: compact for the one-line memory row of the workbench's overview. An option button is
 *  selected by its aria-selected; a list item by selected (is-selected). */
export function entryClass({ compact, selected }: { compact?: boolean; selected?: boolean } = {}): string {
  return cx('ch-entry', compact && 'ch-entry--compact', selected && 'is-selected');
}

export type EntryTone = 'pass' | 'warn' | 'fail' | 'pending';

/** The class of an entry's state in words after its dot, in the state's tone (none: the plain grey dot). */
export function entryStateClass(tone?: EntryTone): string {
  return cx('ch-entry-state', tone && `ch-entry-state--${tone}`);
}

/**
 * An entry's parts: the leading mark (a dot in the state's tone, or the icon of a folder or a source), the main column
 * with the title, the place and the line of facts, the state in it, the actions, the time and a memory's load state.
 * Then the workbench's detail of the chosen entry in the page's right column, as the memory page draws a memory's: the
 * column, its type and state, the title, where and when, a section (sources, files, versions) under its label, the
 * actions at its foot and the line shown while nothing is chosen; and the dialog that changes it: the fields, and after
 * the check the preview with its title and the text that will be saved.
 */
export const ENTRY_PARTS = {
  mark: 'ch-entry-mark',
  main: 'ch-entry-main',
  title: 'ch-entry-title',
  path: 'ch-entry-path',
  meta: 'ch-entry-meta',
  state: 'ch-entry-state',
  swap: 'ch-entry-swap',
  actions: 'ch-entry-actions',
  time: 'ch-entry-time',
  load: 'ch-entry-load',
  detail: 'ch-entry-detail',
  tags: 'ch-entry-tags',
  heading: 'ch-entry-heading',
  where: 'ch-entry-where',
  section: 'ch-entry-section',
  label: 'ch-entry-label',
  foot: 'ch-entry-foot',
  none: 'ch-entry-none',
  fields: 'ch-entry-fields',
  preview: 'ch-entry-preview',
  previewTitle: 'ch-entry-preview-title',
  previewText: 'ch-entry-preview-text',
} as const;
