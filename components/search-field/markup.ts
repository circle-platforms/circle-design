// 搜索框. Text comes from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a search field's box (it holds the icon, the input and the clear button), for products that write their
 *  own elements. nav: the navigation's form. The clear button takes searchClearClass(). */
export function searchClass({ nav }: { nav?: boolean } = {}): string {
  return cx('ch-input', 'ch-search', nav && 'ch-search--nav');
}
export function searchClearClass(): string {
  return 'ch-search-clear';
}
