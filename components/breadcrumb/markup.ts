// 面包屑. The landmark's name, the levels and the page's name come from the caller; this file holds no wording.
import { h, type Child, type El } from '../../lib/markup.ts';

/** One level above the page: where it leads and its name. */
export interface Crumb {
  readonly href: string;
  readonly label: Child;
}

/**
 * Where the page is: the levels above as links, then the page itself as a link to itself marked aria-current, in an
 * ordered list inside a named navigation landmark. The separators are drawn by the style sheet, so a screen reader reads
 * the names only. Without script a trail that does not fit wraps between levels; collapse lets the library's script
 * fold the middle levels into "…" instead.
 */
export function crumbs({ label, above, current, collapse = false }: { label: string; above: readonly Crumb[]; current: Child; collapse?: boolean }): El {
  return h('nav', { class: 'ch-crumbs', 'aria-label': label, 'data-collapse': collapse },
    h('ol', { class: 'ch-crumbs-list' },
      above.map((level) => h('li', { class: 'ch-crumbs-item' }, h('a', { class: 'ch-crumbs-link', href: level.href }, level.label))),
      h('li', { class: 'ch-crumbs-item' }, h('a', { class: 'ch-crumbs-current', href: '', 'aria-current': 'page' }, current))));
}
