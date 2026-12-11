// 来源块, as the console writes it: where the quotation is (the source's name and the place in it), the way to it, and the
// quotation itself, verbatim. Text comes from the caller; this file holds no wording.
import { cx, h, icon, type Attrs, type Child, type El } from '../../lib/markup.ts';

/** Lucide arrow-up-right: the way out to the original or the entry. */
const OPEN = '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>';

export interface SourceOpen {
  href: string;
  /** What the link does: 打开原文, 选择位置, 查看条目. */
  label: Child;
  /** The source, said after the label to assistive technology only, so that several links on a page tell apart. */
  name?: Child;
}

function present(child: Child): boolean {
  return child !== undefined && child !== null && child !== false && child !== '' && !(Array.isArray(child) && child.length === 0);
}

/**
 * One source. The name wraps instead of being cut off when wrap is set (the console never cuts a name). unavailable stands
 * where the way to it would, at the end of the head (无法打开); more goes under the quotation (the reference, for a reader
 * who asks for it).
 */
export function source(p: {
  file: Child;
  at?: Child;
  state?: Child;
  open?: SourceOpen;
  unavailable?: Child;
  quote?: Child;
  more?: Child;
  wrap?: boolean;
  attrs?: Attrs;
}): El {
  return h('figure', { class: cx('ch-source', p.wrap && 'ch-source--wrap'), ...p.attrs },
    h('figcaption', { class: 'ch-source-head' },
      h('span', { class: 'ch-source-loc' }, h('span', { class: 'ch-source-file' }, p.file), present(p.at) ? h('span', { class: 'ch-source-at' }, p.at) : null),
      present(p.state) ? h('span', { class: 'ch-source-state' }, p.state) : null,
      p.open
        ? h('a', { class: 'ch-source-open', href: p.open.href }, p.open.label, icon(OPEN, { size: 12 }), present(p.open.name) ? h('span', { class: 'ch-visually-hidden' }, '：', p.open.name) : null)
        : present(p.unavailable) ? h('span', { class: 'ch-source-at' }, p.unavailable) : null),
    present(p.quote) ? h('blockquote', { class: 'ch-source-quote' }, p.quote) : null,
    present(p.more) ? p.more : null);
}

/** The sources of one thing, one column. */
export function sources(p: { label?: string; items: readonly Child[] }): El {
  return h('ul', { class: 'ch-sources', 'aria-label': p.label }, p.items.map((item) => h('li', null, item)));
}
