// 文本框与字段, as the console writes a field: the whole field is the label, its name above, the control in the input box,
// an error under it. The words come from the caller; this file holds no wording.
import { cx, h, type Child, type El } from '../../lib/markup.ts';

/**
 * A field whose label wraps it all, so a click anywhere on it reaches the control. title carries the field's hint for
 * pointer users (the name may carry the same hint as a tooltip). The control is an input, a select or a textarea; a
 * textarea's rows attribute sizes the box.
 */
export function field(p: { label: Child; control: Child; title?: string; error?: Child }): El {
  return h('label', { class: 'ch-field', title: p.title || undefined },
    h('span', { class: 'ch-field-label' }, p.label),
    h('span', { class: 'ch-input' }, p.control),
    p.error);
}

/** The class of an input box, for products that write their own: the input, textarea or select goes inside it. sm: the
 *  small height. */
export function inputClass({ size }: { size?: 'sm' } = {}): string {
  return cx('ch-input', size === 'sm' && 'ch-input--sm');
}

/** The class of a bare input or textarea drawn as the input box itself, for products that write the control with no box
 *  around it. sm: the small height; block: the whole width. */
export function controlClass({ size, block }: { size?: 'sm'; block?: boolean } = {}): string {
  return cx('ch-control', size === 'sm' && 'ch-control--sm', block && 'ch-control--block');
}

/** The classes of a field's parts: a label above, the control, then a hint, an error or a count. */
export const FIELD_PARTS = { field: 'ch-field', label: 'ch-field-label', foot: 'ch-field-foot', hint: 'ch-field-hint', error: 'ch-field-error', count: 'ch-field-count', control: 'ch-field-control' } as const;
