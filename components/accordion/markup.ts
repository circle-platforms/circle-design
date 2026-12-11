// 折叠面板. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of paragraphs that open one by one (details elements, hairlines between, no boxes); sm for a detail
 *  panel's sections. */
export function accordionClass({ sm }: { sm?: boolean } = {}): string {
  return cx('ch-accordion', sm && 'ch-accordion--sm');
}

/** An accordion's parts: an item (details) with its chevron, title and meta in its summary and its body; the tools
 *  row for "expand all". */
export const ACCORDION_PARTS = { item: 'ch-accordion-item', chev: 'ch-accordion-chev', title: 'ch-accordion-title', meta: 'ch-accordion-meta', body: 'ch-accordion-body', tools: 'ch-accordion-tools' } as const;
