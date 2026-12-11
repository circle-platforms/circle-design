// 控制台写出的悬停提示，由 markup.ts 生成：可聚焦的触发元素里放着提示，悬停或聚焦时出现，不用脚本；触发元素用 aria-describedby 指向提示。
import { h } from '../../lib/markup.ts';
import { tip } from './markup.ts';

export const cases = {
  console: () => h('div', { class: 'g-tip-row' },
    h('h3', { class: 'ch-section-label' }, tip({ start: true, id: 'demo-tip-todo', label: '需要处理', text: '每个任务一行，优先列出有等待回应中的请求、未决项或尚未完成的任务' })),
    h('span', null, '已用 ', tip({ start: true, id: 'demo-tip-size', className: 'ch-capacity-value', label: '0.0 KB', text: '0 字节' })),
    h('h1', { class: 'g-tip-title' }, tip({ start: true, id: 'demo-page-hint', label: '运行状况', text: '按资源、后台任务、崩溃和客户端看 Hub 是否健康' }))),
};
