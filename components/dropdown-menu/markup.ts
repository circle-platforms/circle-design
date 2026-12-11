// 下拉菜单. Text comes from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/**
 * The class of a menu's surface, for products that write their own elements (the workbench's Radix menus). Inside it,
 * items with a menuitem role look like ch-menu-item without a class of their own; data-highlighted marks the current
 * one. wide: room for a description under each item.
 */
export function menuClass({ wide }: { wide?: boolean } = {}): string {
  return cx('ch-float', 'ch-menu', wide && 'ch-menu--wide');
}
/** An item that needs more than its role gives: danger for one that destroys; tall for two lines. */
export function menuItemClass({ danger, tall }: { danger?: boolean; tall?: boolean } = {}): string {
  return cx('ch-menu-item', danger && 'ch-menu-item--danger', tall && 'ch-menu-item--tall');
}
export const MENU_PARTS = { heading: 'ch-menu-heading', separator: 'ch-menu-sep', text: 'ch-menu-text', search: 'ch-menu-search', label: 'ch-menu-label', desc: 'ch-menu-desc', kbd: 'ch-menu-kbd', meta: 'ch-menu-meta', empty: 'ch-menu-empty' } as const;
