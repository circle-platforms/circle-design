// 控制台写出的筛选，由 markup.ts 生成：都是链接，生效的一枚带 aria-current="true"，数量是点了以后看到的条数。
import { chipLinks } from './markup.ts';

export const cases = {
  console: () => [
    chipLinks({ label: '按结果筛选', items: [
      { href: '#', label: '全部', count: '120', current: true },
      { href: '#', label: '等待提交中', count: '3' },
      { href: '#', label: '已完成', count: '112' },
      { href: '#', label: '已放弃', count: '5' },
    ] }),
  ],
};
