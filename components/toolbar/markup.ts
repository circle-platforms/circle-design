// 工具栏. The controls come from the caller; this file holds no wording.
import { cx, h, type Attrs, type Child, type El } from '../../lib/markup.ts';

/** The class of a toolbar (a column of rows that reflows by its own width) and its parts: a row, a group, a separator,
 *  the part that takes the room left (a search), the end of a row, and the line saying what the filters found. */
export function toolbarClass(): string {
  return 'ch-toolbar';
}

/** The parts above, and the filters a person fills in: their form (filters) and each control with its visible name
 *  beside it (field). */
export const TOOLBAR_PARTS = { row: 'ch-toolbar-row', group: 'ch-toolbar-group', sep: 'ch-toolbar-sep', grow: 'ch-toolbar-grow', end: 'ch-toolbar-end', result: 'ch-toolbar-result', filters: 'ch-toolbar-filters', field: 'ch-toolbar-field' } as const;

/**
 * A control with its visible name beside it (成员, 工具, 从): the label holds the name and the control, so the name is
 * the control's name and a click on it reaches the control. A text box in it is as wide as a name or a date; grow: it
 * takes the room left in the row (a keyword). title: a hint for pointer users.
 */
export function toolbarField(p: { label: Child; control: Child; grow?: boolean; title?: string }): El {
  return h('label', { class: cx('ch-toolbar-field', p.grow && 'ch-toolbar-grow'), title: p.title || undefined }, p.label, p.control);
}

/**
 * The filters a person fills in, as a form that needs no script: its labelled controls, then the button that applies them
 * (both from the caller). It reads with GET, so the address keeps the filters. After the row's other parts (a time range,
 * result chips) it takes the row's end. label: its name for assistive technology; attrs: the product's own attributes.
 */
export function toolbarFilters(p: { action: string; label?: string; attrs?: Attrs; children: Child }): El {
  return h('form', { class: 'ch-toolbar-filters', method: 'get', action: p.action, 'aria-label': p.label, ...p.attrs }, p.children);
}
