// 控制台写出的空状态，由 markup.ts 生成：页面上的空列表带边框，卡片里的不带（卡片已经有边）。
import { h } from '../../lib/markup.ts';
import { emptyState } from './markup.ts';
import { linkButton } from '../button/markup.ts';
import { CARD_PARTS, cardClass } from '../card/markup.ts';

export const cases = {
  console: () => [
    emptyState({ framed: true, title: '尚无任务', text: '客户端启动任务后在此列出。' }),
    emptyState({ framed: true, title: '尚无团队', text: '新建一个团队后，再把成员、工作流和业务系统分给它。', action: linkButton({ href: '#', variant: 'primary', children: '新建团队' }) }),
    emptyState({ card: true, title: '还没有后台任务的记录', text: '每轮后台任务结束后在这里记一行。' }),
  ],
  // 卡片里的空表格：卡片的正文贴边，空状态不画自己的边框，四周留卡片的内边距，标题和卡片标题对齐。
  card: () => h('section', { class: cardClass() },
    h('div', { class: CARD_PARTS.head }, h('h2', { class: CARD_PARTS.title }, '业务系统')),
    h('div', { class: CARD_PARTS.body, 'data-flush': true }, emptyState({ card: true, title: '尚无业务系统', text: '接入业务系统后，这里列出它们的环境、访问方式和读取次数。' }))),
};
