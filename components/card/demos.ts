// 控制台写出的卡片，由 markup.ts 生成：标题行（标题、说明、右端）、正文和底部一行；总览顶上的数字卡也是卡片。
import { h } from '../../lib/markup.ts';
import { card, tile, tilesClass } from './markup.ts';
import { emptyState } from '../empty-state/markup.ts';
import { stat } from '../stat/markup.ts';
import { dot } from '../badge/markup.ts';

export const cases = {
  // 指标卡：标题行是名称，正文是一个数（和上一周期比）；产品把图表放在数的下面。两张一行，单出来的一张占一行。
  figures: () => h('div', { class: tilesClass({ pair: true }) }, ['会话', '任务', '检查项'].map((title) =>
    card({ head: { title }, children: stat({ value: '128', unit: '个', change: { direction: 'up', text: '12.5%', spoken: '比上一周期增加', title: '上一周期 114' } }) }))),
  // 标题行写标题、说明和右端的链接，正文是一句话。
  console: () => card({ head: { title: '业务系统读取', meta: '最近 7 天', tail: h('a', { href: '#' }, '查看全部业务系统') }, children: h('p', { class: 'ch-card-note' }, '尚无业务系统。') }),
  // 正文贴边，里面是卡片里的空状态；底部一行去全部任务。
  flush: () => card({ head: { title: '需要处理', meta: '最近 7 天' }, flush: true, children: emptyState({ card: true, title: '所选时段没有任务', text: '在客户端中运行工作流后，这里显示任务。' }), foot: h('a', { href: '#' }, '查看全部任务') }),
  // 数字卡：第一张整张可以点，链接的名字说去哪。
  tiles: () => [
    tile({ children: stat({ lead: dot({ tone: 'info' }), label: '任务', value: '12', unit: '个', note: '最近 7 天共运行 86 次 · 等待提交中 2' }), link: { href: '#', label: '查看任务列表' } }),
    tile({ children: stat({ lead: dot({ tone: 'pending' }), label: '未决项', value: '3', unit: '项' }) }),
  ],
};
