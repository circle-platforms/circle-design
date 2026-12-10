// 控制台写出的分区，由 markup.ts 生成：主区用 15 像素的分区标题，数量紧跟，说明在标题下面一行，操作在右侧，放不下就折到标题下面。
import { section, sectionHead } from './markup.ts';
import { linkButton } from '../button/markup.ts';

export const cases = {
  console: () => [
    section({ head: { title: '任务', count: '2 个' }, children: '……' }),
    section({ head: { title: '记录', count: '3 条', actions: linkButton({ href: '#', variant: 'ghost', size: 'sm', children: '全部记录' }) }, text: '仅查找了最近的 300 条调用记录；可能还有其他匹配。', children: '……' }),
    sectionHead({ title: '同步方式', label: true }),
  ],
};
