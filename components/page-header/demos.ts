// 控制台写出的页头，由 markup.ts 生成：详情页上面有位置，事实一条一个元素，分隔点由样式画；右侧是操作。
import { pageHead, backLink } from './markup.ts';
import { crumbs } from '../breadcrumb/markup.ts';
import { button, linkButton } from '../button/markup.ts';
import { heroHead } from './markup.ts';
import { h } from '../../lib/markup.ts';
import { searchClass } from '../search-field/markup.ts';

export const cases = {
  // 总览：接入客户端、标题、大号搜索框、进行中的任务。
  hero: () => heroHead({
    lead: linkButton({ href: '#', size: 'sm', children: '接入客户端' }),
    title: '今天做点什么？',
    search: h('form', { role: 'search', action: '#' }, h('label', { class: searchClass({ size: 'lg' }) }, h('input', { type: 'search', name: 'q', placeholder: '搜索知识、任务、工作流和记录', 'aria-label': '搜索' }), h('kbd', { class: 'ch-kbd', 'data-mod': true, 'aria-hidden': 'true' }, '⌘K'))),
    state: linkButton({ href: '#', variant: 'ghost', size: 'xs', children: [h('span', { class: 'ch-dot ch-dot--info', 'aria-hidden': 'true' }), '进行中的任务 ', h('b', null, '2')] }),
  }),
  console: () => [
    pageHead({ title: '总览', facts: ['最近 7 天', '截至 今天 15:56'] }),
    pageHead({
      crumbs: crumbs({ label: '位置', above: [{ href: '#', label: '任务' }], current: '生成用例' }),
      title: '生成用例',
      facts: ['网关 / 10.5 / 2416', '执行人 张三', '开始于 今天 14:02'],
      actions: button({ variant: 'secondary', children: '重新运行' }),
    }),
    backLink({ href: '#', label: '返回列表' }),
  ],
};
