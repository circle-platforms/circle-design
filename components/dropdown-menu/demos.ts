// 菜单库写出的菜单（工作台的 Radix 菜单）：项目只有 menuitem 角色、没有类名，当前项由菜单库标 data-highlighted。
import { h } from '../../lib/markup.ts';
import { menuClass } from './markup.ts';

export const cases = {
  roles: () => h('div', { class: menuClass(), role: 'menu', 'aria-label': '会话' },
    h('div', { role: 'menuitem', tabindex: '-1' }, '重命名'),
    h('div', { role: 'menuitem', tabindex: '-1', 'data-highlighted': '' }, '固定到顶部'),
    h('div', { role: 'menuitem', tabindex: '-1', 'data-disabled': '', 'aria-disabled': 'true' }, '分享（需要先登录 Hub）'),
    h('div', { role: 'separator' }),
    h('div', { role: 'menuitem', tabindex: '-1' }, '删除')),
};
