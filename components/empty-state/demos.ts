// 控制台写出的空状态，由 markup.ts 生成：页面上的空列表带边框，卡片里的不带（卡片已经有边）。
import { emptyState } from './markup.ts';
import { linkButton } from '../button/markup.ts';

export const cases = {
  console: () => [
    emptyState({ framed: true, title: '尚无任务', text: '客户端启动任务后在此列出。' }),
    emptyState({ framed: true, title: '尚无团队', text: '新建一个团队后，再把成员、工作流和业务系统分给它。', action: linkButton({ href: '#', variant: 'primary', children: '新建团队' }) }),
    emptyState({ title: '还没有后台任务的记录', text: '每轮后台任务结束后在这里记一行。' }),
  ],
};
