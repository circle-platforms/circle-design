// 折叠面板. Words come from the caller; this file holds no wording.
import { cx, h, icon, type Attrs, type Child, type El } from '../../lib/markup.ts';

/** The class of paragraphs that open one by one (details elements, hairlines between, no boxes); sm for a detail
 *  panel's sections. */
export function accordionClass({ sm }: { sm?: boolean } = {}): string {
  return cx('ch-accordion', sm && 'ch-accordion--sm');
}

/** An accordion's parts: an item (details) with its chevron, title and meta in its summary and its body; the tools
 *  row for "expand all". */
export const ACCORDION_PARTS = { item: 'ch-accordion-item', chev: 'ch-accordion-chev', title: 'ch-accordion-title', meta: 'ch-accordion-meta', body: 'ch-accordion-body', tools: 'ch-accordion-tools' } as const;

/** Lucide chevron-right: the arrow before the title, turned down while the item is open. */
const CHEVRON_RIGHT = '<path d="m9 18 6-6-6-6"/>';

/**
 * One part folded away, as the console writes it: an accordion of one item, the arrow and the title in its summary, the
 * content (children) under it, opening without script. sm: the detail pane's or a table cell's size. open: open from the
 * start. id and attrs go on the item (the details element), attrs after its class and id; summaryTitle: a hint on the
 * summary, as its title attribute.
 */
export function accordion(p: { title: Child; children?: Child; sm?: boolean; open?: boolean; id?: string; attrs?: Attrs; summaryTitle?: string }): El {
  return h('div', { class: accordionClass({ sm: p.sm }) },
    h('details', { class: ACCORDION_PARTS.item, id: p.id, ...p.attrs, open: p.open || undefined },
      h('summary', { title: p.summaryTitle }, icon(CHEVRON_RIGHT, { size: 14, className: ACCORDION_PARTS.chev }), h('span', { class: ACCORDION_PARTS.title }, p.title)),
      h('div', { class: ACCORDION_PARTS.body }, p.children)));
}
