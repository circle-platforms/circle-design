// 表单, the parts a form without script lays its fields out with: fields two to a row, a field across the row, a part most
// people skip folded away. The fields themselves are the text field's field(). Words come from the caller; this file
// holds no wording.
import { cx, h, icon, type Attrs, type Child, type El } from '../../lib/markup.ts';

/** The classes of a form's parts, for products that write their own: the sectioned form's head, error summary, sections,
 *  fields and row, the action row and its note; the grid of fields two to a row, a field across it, and the fold. */
export const FORM_PARTS = { form: 'ch-form', head: 'ch-form-head', title: 'ch-form-title', desc: 'ch-form-desc', summary: 'ch-form-summary', section: 'ch-form-section', sectionHead: 'ch-form-section-head', fields: 'ch-form-fields', row: 'ch-form-row', actions: 'ch-form-actions', note: 'ch-form-note', grid: 'ch-form-grid', wide: 'ch-form-wide', fold: 'ch-form-fold', foldChev: 'ch-form-fold-chev', foldTitle: 'ch-form-fold-title', foldHint: 'ch-form-fold-hint', foldBody: 'ch-form-fold-body' } as const;

/** Fields two to a row (ch-form-grid); they stack where two columns of 220 px do not fit. single: one field to a row
 *  whatever the width (an editor that reads top to bottom). attrs: the product's own. */
export function formGrid(p: { children: Child; single?: boolean; attrs?: Attrs }): El {
  return h('div', { class: cx('ch-form-grid', p.single && 'ch-form-grid--single'), ...p.attrs }, p.children);
}

/** A field (or anything) that takes the whole row of the grid: a statement, a reference, a fold. */
export function formWide(child: Child): El {
  return h('div', { class: 'ch-form-wide' }, child);
}

// Lucide's chevron-right.
const CHEVRON_RIGHT = '<path d="m9 18 6-6-6-6"/>';

/**
 * A part of a form most people skip, folded away (结构化数据与适用条件): a details whose summary carries the arrow, the
 * title and a hint, its fields under it once open; it opens and closes without script. It takes the whole row of a grid.
 * open: open from the start, as it should be when a field in it holds a value or an error.
 */
export function formFold(p: { title: Child; hint?: Child; open?: boolean; attrs?: Attrs; children: Child }): El {
  return h('details', { class: 'ch-form-fold', ...p.attrs, open: p.open || undefined },
    h('summary', null,
      icon(CHEVRON_RIGHT, { size: 14, className: 'ch-form-fold-chev' }),
      h('span', { class: 'ch-form-fold-title' }, p.title),
      p.hint === undefined ? null : h('span', { class: 'ch-form-fold-hint' }, p.hint)),
    h('div', { class: 'ch-form-fold-body' }, p.children));
}
