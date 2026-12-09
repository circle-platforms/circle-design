// 控制台写出的页签条，由 markup.ts 生成：页签和时间范围都是链接，当前的一个带 aria-current。
import { pageTabs } from './markup.ts';

export const cases = {
  console: () => [
    pageTabs({ label: '任务页内容', items: [
      { href: '#', label: '任务', count: '115', current: true },
      { href: '#', label: '全部运行' },
      { href: '#', label: '等待回应中的请求', count: '4 项，共 9 条' },
    ] }),
    pageTabs({ label: '时间范围', items: [
      { href: '#', label: '7 天', current: true },
      { href: '#', label: '14 天' },
      { href: '#', label: '30 天' },
    ] }),
  ],
};
