// 控制台写出的工具栏，由 markup.ts 生成：时间范围在前，要填写的筛选在这一行的末尾，每个控件旁边写着它的名字。
import { h } from '../../lib/markup.ts';
import { pageTabs } from '../tabs/markup.ts';
import { button } from '../button/markup.ts';
import { selectBox } from '../text-field/markup.ts';
import { dateRangeFields } from '../date-range/markup.ts';
import { toolbarField, toolbarFilters } from './markup.ts';

const input = (name: string, placeholder?: string) => h('input', { class: 'ch-control', name, placeholder });

export const cases = {
  // 记录页：近 7 / 14 / 30 天是链接，成员、工具、任务、从 / 到 由“筛选”一起提交。
  records: () => h('div', { class: 'ch-toolbar' },
    h('div', { class: 'ch-toolbar-row' },
      pageTabs({ label: '时间范围', items: [{ href: '#7', label: '近 7 天' }, { href: '#14', label: '近 14 天', current: true }, { href: '#30', label: '近 30 天' }] }),
      toolbarFilters({ action: '#', label: '筛选调用记录', children: [
        toolbarField({ label: '成员', control: input('user') }),
        toolbarField({ label: '工具', control: selectBox({ select: h('select', { name: 'tool' }, h('option', { value: '', selected: true }, '全部工具'), h('option', { value: 'query' }, '查询工作流'), h('option', { value: 'upload' }, '上传文件')) }) }),
        toolbarField({ label: '任务', control: input('run') }),
        dateRangeFields({ from: { label: '从', name: 'from', placeholder: '2026-11-01' }, to: { label: '到', name: 'to' } }),
        button({ type: 'submit', children: '筛选' }),
      ] })),
    h('p', { class: 'ch-toolbar-result' }, '本页 ', h('b', null, '50'), ' 条 · 新的在前')),
  // 搜索页：筛选单独一行时留在行首。
  search: () => h('div', { class: 'ch-toolbar' },
    h('div', { class: 'ch-toolbar-row' },
      toolbarFilters({ action: '#', children: [
        toolbarField({ label: '关键词', grow: true, control: h('input', { class: 'ch-control', name: 'q', value: '会话过期', required: true }) }),
        button({ type: 'submit', children: '搜索' }),
      ] }))),
};
