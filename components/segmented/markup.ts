// 分段选择: a radio group (role="radiogroup", each option role="radio" with aria-checked, one Tab stop, arrow keys
// move the choice). segClass() gives the classes to a product that writes the element and its keyboard handling;
// segmented() writes the group for a product whose own script drives it (the console's theme switch). Words come from
// the caller; this file holds no wording.
import { cx, h, type Attrs, type Child, type El } from '../../lib/markup.ts';

export function segClass({ size, block }: { size?: 'sm'; block?: boolean } = {}): string {
  return cx('ch-seg', size === 'sm' && 'ch-seg--sm', block && 'ch-seg--block');
}

export interface SegChoice {
  /** The choice's words. */
  label: Child;
  /** The chosen one: aria-checked="true", and the group's Tab stop. */
  checked?: boolean;
  /** The choice's own attributes, after its role: the data- attribute a script reads its value from. */
  attrs?: Attrs;
}

/**
 * A segmented choice whose behaviour is the product's own script (the console's theme switch): a radio group named by
 * label, with attrs after its class (what the script finds it by; hidden, when the script shows it), each choice a button
 * with role="radio" and aria-checked, and one Tab stop by tabindex: the checked choice, or the first when none is. The
 * script moves the choice and the Tab stop with the arrow keys, Home and End.
 */
export function segmented(p: { label: string; choices: readonly SegChoice[]; attrs?: Attrs; size?: 'sm'; block?: boolean }): El {
  const stop = Math.max(0, p.choices.findIndex((choice) => choice.checked));
  return h('div', { class: segClass(p), ...p.attrs, role: 'radiogroup', 'aria-label': p.label },
    p.choices.map((choice, i) => h('button', { type: 'button', role: 'radio', ...choice.attrs, 'aria-checked': choice.checked ? 'true' : 'false', tabindex: i === stop ? '0' : '-1' }, choice.label)));
}
