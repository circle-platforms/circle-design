// 控制台写出的分区，由 markup.ts 生成：主区用 15 像素的分区标题，数量紧跟，说明在标题下面一行，操作在右侧，放不下就折到标题下面。
import { section, sectionHead, sectionsClass } from './markup.ts';
import { h } from '../../lib/markup.ts';
import { list, listRow, rowChev, ROW_PARTS } from '../list-row/markup.ts';
import { linkButton } from '../button/markup.ts';

export const cases = {
  // 总览的几个去处：标题本身是链接，下面是最新的几行；行里归属写在名字前面。
  places: () => h('div', { class: sectionsClass({ columns: true }) }, [['最近会话', '登录接口的回归'], ['知识库', '会话过期返回 401'], ['工作流', '生成用例']].map(([title, name]) =>
    section({ head: { title: h('a', { href: '#' }, title), count: '前 1 / 12' }, children: list({ lined: true, wrap: true, children:
      listRow({ href: '#', title: [h('span', { class: ROW_PARTS.under }, '公共空间 / '), name, rowChev()], time: '3 个任务' }) }) }))),
  console: () => [
    section({ head: { title: '任务', count: '2 个' }, children: '……' }),
    section({ head: { title: '记录', count: '3 条', actions: linkButton({ href: '#', variant: 'ghost', size: 'sm', children: '全部记录' }) }, text: '仅查找了最近的 300 条调用记录；可能还有其他匹配。', children: '……' }),
    sectionHead({ title: '同步方式', label: true }),
  ],
};
