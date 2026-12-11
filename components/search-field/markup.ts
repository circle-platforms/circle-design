// 搜索框. Text comes from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a search field's box (it holds the icon, the input and the clear button), for products that write their
 *  own elements. nav: the navigation's form; size 'sm': the small box of a navigation or a toolbar (a find bar). The
 *  clear button takes searchClearClass(). */
export function searchClass({ nav, size }: { nav?: boolean; size?: 'sm' } = {}): string {
  return cx('ch-input', 'ch-search', nav && 'ch-search--nav', size === 'sm' && 'ch-input--sm');
}
export function searchClearClass(): string {
  return 'ch-search-clear';
}
