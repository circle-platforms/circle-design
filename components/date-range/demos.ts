// 控制台记录页的时间范围，由 markup.ts 生成，不用脚本：快捷项是页签条里的链接，自定义范围是筛选里的“从”“到”两个日期框。
import { h } from '../../lib/markup.ts';
import { pageTabs } from '../tabs/markup.ts';
import { button } from '../button/markup.ts';
import { toolbarFilters } from '../toolbar/markup.ts';
import { dateRangeFields } from './markup.ts';

export const cases = {
  console: () => h('div', { class: 'ch-toolbar' },
    h('div', { class: 'ch-toolbar-row' },
      pageTabs({ label: '时间范围', items: [{ href: '#7', label: '近 7 天' }, { href: '#14', label: '近 14 天', current: true }, { href: '#30', label: '近 30 天' }] }),
      toolbarFilters({ action: '#', label: '自定义时间范围', children: [
        dateRangeFields({ from: { label: '从', name: 'from', placeholder: '2026-11-01' }, to: { label: '到', name: 'to', placeholder: '2026-11-14' } }),
        button({ type: 'submit', children: '筛选' }),
      ] }))),
};
