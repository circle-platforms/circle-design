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

/** The class of a list of sources, one column, for products that write their own elements. */
export function sourcesClass(): string {
  return 'ch-sources';
}

/** The class of one source: wrap lets a long name take more lines (the console never cuts one); compact is one line. */
export function sourceClass({ wrap, compact }: { wrap?: boolean; compact?: boolean } = {}): string {
  return cx('ch-source', wrap && 'ch-source--wrap', compact && 'ch-source--compact');
}

/**
 * A source's parts: the head line with the icon, the name and the place in it, the state when it cannot be placed, the
 * way to the original (a link, or in the workbench a button: the desktop opens it), the quotation and the value marked in
 * it, the button that unfolds a long quotation, a quiet line under it (the rest left out), and the note above the list.
 * preview: the original's text shown in the page (the console's original page), a region at most 55 % of the window high
 * that scrolls inside, the quoted value marked in it.
 */
export const SOURCE_PARTS = { head: 'ch-source-head', icon: 'ch-source-icon', loc: 'ch-source-loc', file: 'ch-source-file', at: 'ch-source-at', state: 'ch-source-state', open: 'ch-source-open', quote: 'ch-source-quote', mark: 'ch-source-mark', more: 'ch-source-more', foot: 'ch-source-foot', note: 'ch-source-note', preview: 'ch-source-preview' } as const;
