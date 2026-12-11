// 控制台写出的详情栏，由 markup.ts 生成：一栏外壳，开头是这一项是什么（标签）、它的状态和标题，脚下是操作。
import { h } from '../../lib/markup.ts';
import { inspector, inspectorFoot, inspectorHead } from './markup.ts';

export const cases = {
  console: () => inspector({ children: [
    inspectorHead({ kind: '成员', state: h('span', { class: 'ch-badge ch-badge--muted' }, '已停用'), title: '张三', facts: '最近一次登录 · 今天 10:24' }),
    h('p', { class: 'ch-inspector-text' }, '停用后这个成员不能登录，也不能用令牌调用工具；他留下的内容不变。'),
    inspectorFoot({ children: [h('a', { class: 'ch-btn ch-btn--ghost ch-btn--sm', href: '#' }, '版本记录'), h('a', { class: 'ch-btn ch-btn--secondary ch-btn--sm', href: '#' }, '恢复')] }),
  ] }),
};
