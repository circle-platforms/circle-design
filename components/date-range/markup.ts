// 时间范围, the form a page without script uses: the presets are the page's period tabs (links, pageTabs()), and a range of
// its own is two date boxes, from and to, among the page's filters. Words come from the caller; this file holds no wording.
import { h, type Attrs, type Child, type El } from '../../lib/markup.ts';
import { toolbarField } from '../toolbar/markup.ts';

export interface DateBox {
  /** The words beside the box (从, 到). */
  label: Child;
  name: string;
  value?: string;
  /** The form a date takes (2026-11-01). */
  placeholder?: string;
  /** The input's own attributes (type="date", aria-invalid, aria-describedby). */
  attrs?: Attrs;
}

/**
 * A range of one's own without a calendar or script (ch-daterange-fields): from and to as two text boxes, each named by
 * its words beside it, kept together when the filters wrap. They go in the page's filter form (toolbarFilters()), whose
 * button applies them; the presets beside the filters are the page's period tabs. label: the pair's name for assistive
 * technology.
 */
export function dateRangeFields(p: { label?: string; from: DateBox; to: DateBox }): El {
  const box = (b: DateBox) => toolbarField({ label: b.label, control: h('input', { class: 'ch-control', name: b.name, value: b.value ?? '', placeholder: b.placeholder, autocomplete: 'off', ...b.attrs }) });
  return h('span', { class: 'ch-daterange-fields', role: p.label ? 'group' : undefined, 'aria-label': p.label }, box(p.from), box(p.to));
}
