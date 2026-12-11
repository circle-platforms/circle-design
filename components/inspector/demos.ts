// 控制台写出的详情栏，由 markup.ts 生成：一栏外壳，里面是这一页自己的内容。
import { h } from '../../lib/markup.ts';
import { inspector } from './markup.ts';

export const cases = {
  console: () => inspector({ children: [
    h('h2', { class: 'ch-inspector-title' }, '登录接口在会话过期时返回 401'),
    h('p', { class: 'ch-inspector-facts' }, '接口规范 › 认证 · 今天 10:24'),
    h('p', { class: 'ch-inspector-text' }, '已逐字核对来源引文与路径，不代表陈述已获事实确认。'),
  ] }),
};
