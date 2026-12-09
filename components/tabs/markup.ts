// 标签页, the link form the console uses for its page tabs: each tab is a link to its own address, the current one marked
// aria-current. Without the script the current tab draws its own underline. Text comes from the caller; this file holds no
// wording.
import { cx, h, type Attrs, type Child, type El } from '../../lib/markup.ts';

export interface TabLink { href: string; label: Child; count?: Child; current?: boolean }

/** sm: toolbars, panels and a page head's range switch. */
export function tabsClass({ size }: { size?: 'sm' } = {}): string {
  return cx('ch-tabs', size === 'sm' && 'ch-tabs--sm');
}

/** A row of link tabs named for assistive technology; attrs adds the caller's own data attributes to the nav. */
export function linkTabs(p: { label: string; items: readonly TabLink[]; size?: 'sm'; attrs?: Attrs }): El {
  return h('nav', { class: tabsClass(p), 'aria-label': p.label, ...p.attrs },
    h('div', { class: 'ch-tabs-list' }, p.items.map((item) => h('a', { class: 'ch-tabs-tab', href: item.href, 'aria-current': item.current ? 'page' : undefined },
      item.label,
      // The space keeps the name and the number apart in the text read aloud; between flex items it takes no room.
      item.count === undefined || item.count === null ? null : [' ', h('span', { class: 'ch-tabs-count' }, item.count)]))));
}
