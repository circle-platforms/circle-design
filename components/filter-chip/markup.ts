// 筛选标签, the link form the console uses: each filter is a link to its own address, the one in effect marked
// aria-current="true", each with the count it would show. Text comes from the caller; this file holds no wording.
import { h, type Child, type El } from '../../lib/markup.ts';

export interface ChipLink { href: string; label: Child; count?: Child; current?: boolean }

/** A row of filters as links, named for assistive technology. */
export function chipLinks(p: { label: string; items: readonly ChipLink[] }): El {
  return h('nav', { class: 'ch-chip-row', 'aria-label': p.label }, p.items.map((item) => h('a', { class: 'ch-chip', href: item.href, 'aria-current': item.current ? 'true' : undefined },
    item.label,
    // The space keeps the name and the number apart in the text read aloud; between flex items it takes no room.
    item.count === undefined || item.count === null ? null : [' ', h('span', { class: 'ch-chip-count' }, item.count)])));
}

/** The class of a filter chip, for products that write their own element: a button with aria-pressed, or a link with
 *  aria-current. */
export function chipClass(): string {
  return 'ch-chip';
}

/** The class of a row of filter chips (a group with a label). */
export function chipRowClass(): string {
  return 'ch-chip-row';
}
