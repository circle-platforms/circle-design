// 标签页, the console's page tab strip: each tab is a link to its own address, the current one marked aria-current. Without
// the script the current tab draws its own block. Text comes from the caller; this file holds no wording.
import { h, type Attrs, type Child, type El } from '../../lib/markup.ts';

export interface TabLink { href: string; label: Child; count?: Child; current?: boolean }

/** The tabs or the periods of a console page, named for assistive technology; attrs adds the caller's data attributes. */
export function pageTabs(p: { label: string; items: readonly TabLink[]; attrs?: Attrs }): El {
  return h('nav', { class: 'ch-page-tabs', 'aria-label': p.label, ...p.attrs }, p.items.map((item) => h('a', { href: item.href, 'aria-current': item.current ? 'page' : undefined },
    item.label,
    // The space keeps the name and the number apart in the text read aloud; between flex items it takes no room.
    item.count === undefined || item.count === null ? null : [' ', h('span', { class: 'ch-page-tabs-count' }, item.count)])));
}
