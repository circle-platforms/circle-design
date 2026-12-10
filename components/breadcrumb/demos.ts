// 控制台写出的位置，由 markup.ts 生成：上面各层是链接，当前页是指向自己的链接；没有脚本时放不下就折到下一行。
import { crumbs } from './markup.ts';

export const cases = {
  console: () => [
    crumbs({ label: '位置', above: [{ href: '#', label: '任务' }], current: '生成用例' }),
    crumbs({ label: '位置', above: [
      { href: '#', label: '知识库' },
      { href: '#', label: '公共空间' },
      { href: '#', label: '接口规范' },
    ], current: '认证' }),
  ],
};
