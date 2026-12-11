// 工具栏. The controls come from the caller; this file holds no wording.

/** The class of a toolbar (a column of rows that reflows by its own width) and its parts: a row, a group, a separator,
 *  the part that takes the room left (a search), the end of a row, and the line saying what the filters found. */
export function toolbarClass(): string {
  return 'ch-toolbar';
}

export const TOOLBAR_PARTS = { row: 'ch-toolbar-row', group: 'ch-toolbar-group', sep: 'ch-toolbar-sep', grow: 'ch-toolbar-grow', end: 'ch-toolbar-end', result: 'ch-toolbar-result' } as const;
