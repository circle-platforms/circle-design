// 控制台写出的分页，由 markup.ts 生成：本页显示了什么，再是上一页、下一页；没有的那一步不写。
import { h } from '../../lib/markup.ts';
import { pager } from './markup.ts';

export const cases = {
  // 按游标往后翻的列表：只有下一页。
  console: () => pager({ label: '分页', info: ['本页 ', h('b', null, '30'), ' 次运行 · 按开始时间排列'], next: { href: '#', label: '下一页' } }),
  // 按位置翻的列表：上一页和下一页都在。
  steps: () => pager({ label: '分页', previous: { href: '#', label: '上一页' }, next: { href: '#', label: '下一页' } }),
};
