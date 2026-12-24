// 文本框与字段, as the console writes a field: the whole field is the label, its name above, the control in the input box,
// an error under it. The words come from the caller; this file holds no wording.
import { cx, h, icon, type Child, type El } from '../../lib/markup.ts';

/**
 * A field whose label wraps it all, so a click anywhere on it reaches the control. title carries the field's hint for
 * pointer users (the name may carry the same hint as a tooltip). The control is an input, a select or a textarea; a
 * textarea's rows attribute sizes the box. A control that already stands in its own box (selectBox(), or boxed: true for
 * a box the product wrote) is held as it is, not boxed a second time.
 */
export function field(p: { label: Child; control: Child; title?: string; error?: Child; boxed?: boolean }): El {
  return h('label', { class: 'ch-field', title: p.title || undefined },
    h('span', { class: 'ch-field-label' }, p.label),
    (p.boxed ?? isBoxed(p.control)) ? p.control : h('span', { class: 'ch-input' }, p.control),
    p.error);
}

/** An element whose class names the input box (ch-input) is a box already. */
function isBoxed(control: Child): boolean {
  if (typeof control !== 'object' || control === null || Array.isArray(control) || !('tag' in control)) return false;
  const cls = (control as El).attrs.class;
  return typeof cls === 'string' && cls.split(' ').includes('ch-input');
}

// Lucide's chevron-down.
const CHEVRON_DOWN = '<path d="m6 9 6 6 6-6"/>';

/**
 * A native select in the input box (ch-input ch-input--select): the select fills the box and the chevron after it lets
 * clicks through. This is the select of pages without script and of the console, whose content security policy refuses
 * the data: image the library's own select (ch-select) draws its arrow with. sm: the small height, for toolbars.
 */
export function selectBox(p: { select: Child; size?: 'sm' }): El {
  return h('span', { class: cx(inputClass({ size: p.size }), 'ch-input--select') }, p.select, icon(CHEVRON_DOWN, { size: 14 }));
}

/** The class of an input box, for products that write their own: the input, textarea or select goes inside it. sm: the
 *  small height. */
export function inputClass({ size }: { size?: 'sm' } = {}): string {
  return cx('ch-input', size === 'sm' && 'ch-input--sm');
}

/** The class of a bare input or textarea drawn as the input box itself, for products that write the control with no box
 *  around it. sm: the small height; block: the whole width; code: the monospace face; grow: a textarea of the whole width
 *  that grows with what is typed in it, from two lines to ten. */
export function controlClass({ size, block, code, grow }: { size?: 'sm'; block?: boolean; code?: boolean; grow?: boolean } = {}): string {
  return cx('ch-control', size === 'sm' && 'ch-control--sm', block && 'ch-control--block', code && 'ch-control--code', grow && 'ch-control--grow');
}

/** The class of a field, for products that write their own. inline: its label at the left in a column of its own (settings
 *  pages); short: one short value with its name beside it, as wide as its words, and a control of 160 px. */
export function fieldClass({ inline, short }: { inline?: boolean; short?: boolean } = {}): string {
  return cx('ch-field', inline && 'ch-field--inline', short && 'ch-field--short');
}

/** The classes of a field's parts: a label above, the control, then a hint, an error or a count. row: fields side by
 *  side on one line (an address and its port, the narrow last one; a control and the button that sends it), each going
 *  under the one before when the line runs out. */
export const FIELD_PARTS = { field: 'ch-field', label: 'ch-field-label', foot: 'ch-field-foot', hint: 'ch-field-hint', error: 'ch-field-error', count: 'ch-field-count', control: 'ch-field-control', row: 'ch-field-row' } as const;
