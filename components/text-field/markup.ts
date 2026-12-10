// 文本框与字段, as the console writes a field: the whole field is the label, its name above, the control in the input box,
// an error under it. The words come from the caller; this file holds no wording.
import { h, type Child, type El } from '../../lib/markup.ts';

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
