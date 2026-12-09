// 控制台写出的页签，由 markup.ts 生成：都是链接标签，当前的一个带 aria-current；时间范围用小号。
import { linkTabs } from './markup.ts';

export const cases = {
  console: () => [
    linkTabs({ label: '任务页内容', items: [
      { href: '#', label: '任务', count: '115', current: true },
      { href: '#', label: '全部运行' },
      { href: '#', label: '等待回应中的请求', count: '4 项，共 9 条' },
    ] }),
    linkTabs({ label: '时间范围', size: 'sm', items: [
      { href: '#', label: '7 天', current: true },
      { href: '#', label: '14 天' },
      { href: '#', label: '30 天' },
    ] }),
  ],
};
