// 控制台写出的页头，由 markup.ts 生成：详情页上面有位置，事实一条一个元素，分隔点由样式画；右侧是操作。
import { pageHead, backLink } from './markup.ts';
import { crumbs } from '../breadcrumb/markup.ts';
import { button } from '../button/markup.ts';

export const cases = {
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
