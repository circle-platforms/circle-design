// 搜索框. Text comes from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a search field's box (it holds the icon, the input and the clear button), for products that write their
 *  own elements. nav: the navigation's form; size 'sm': the small box of a navigation or a toolbar (a find bar), 'lg': the one search a page is about, in the middle
 *  of it (the console's overview). The
 *  clear button takes searchClearClass(). */
export function searchClass({ nav, size }: { nav?: boolean; size?: 'sm' | 'lg' } = {}): string {
  return cx('ch-input', 'ch-search', nav && 'ch-search--nav', size === 'sm' && 'ch-input--sm', size === 'lg' && 'ch-search--lg');
}
export function searchClearClass(): string {
  return 'ch-search-clear';
}

/** The class of a find bar that floats over a terminal or a page: the input, the count (SEARCH_PARTS.count) and the
 *  small icon buttons for previous, next and close go inside it; the product places it over what it searches. */
export function findBarClass(): string {
  return 'ch-search-find';
}
/** A find bar's parts: the floating bar and its count; band, find in a conversation as a band across its top (the search
 *  box, the count and the buttons inside it); match, the item the find is on. */
export const SEARCH_PARTS = { find: 'ch-search-find', count: 'ch-search-find-count', band: 'ch-search-band', match: 'ch-search-match' } as const;
