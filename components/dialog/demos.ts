// 控制台写出的对话框，由 markup.ts 生成：一层遮罩里放组件库的对话框卡片，靠网址片段打开（:target），不用脚本。
import { h } from '../../lib/markup.ts';
import { fragmentDialog, dialogLink } from './markup.ts';

export const cases = {
  // The link that opens it: href="#demo-confirm".
  opener: () => dialogLink({ target: 'demo-confirm', className: 'ch-btn ch-btn--danger', children: '删除业务系统…' }),
  console: () => fragmentDialog({
    id: 'demo-confirm',
    label: '删除业务系统“工单系统”',
    title: '删除业务系统“工单系统”',
    body: h('p', null, '删除后，用到它的工作流不能再调用它。已有的调用记录保留。'),
    actions: h('button', { type: 'submit', class: 'ch-btn ch-btn--danger' }, '删除'),
    close: '关闭',
    form: { action: '#' },
  }),
};
