// 控制台写出的来源块，由 markup.ts 生成：名字和位置、去处、原样的引文；名字太长时折行，不截断；读不到的写“无法打开”。
import { h } from '../../lib/markup.ts';
import { badge } from '../badge/markup.ts';
import { source, sources } from './markup.ts';

const reference = (ref: string) => h('details', { class: 'ch-tech' }, h('summary', null, '查看引用'), h('div', { class: 'ch-tech-body' }, h('pre', { class: 'ch-tech-pre' }, ref)));

export const cases = {
  // 知识条目详情的“来源”：定位到的原文、几处匹配的原文、另一条知识、读不到的来源。
  console: () => sources({ items: [
    source({ wrap: true, file: '错误码对照表.xlsx', at: '第 12 行', open: { href: '#', label: '打开原文', name: '错误码对照表.xlsx · 第 12 行' }, quote: 'E1042 会话令牌过期：客户端用刷新令牌换取新令牌；刷新令牌也过期时，接口返回 401，客户端回到登录页。', more: reference('src:4f0c2a9e7b1d') }),
    source({ wrap: true, file: '接口规范.pdf', state: badge({ tone: 'warn', children: '多处匹配' }), open: { href: '#', label: '选择位置', name: '接口规范.pdf' }, quote: '令牌有效期 30 分钟。过期后返回 401，并在响应体里给出错误码。', more: reference('src:9b3e71c0d2a4') }),
    source({ wrap: true, file: '刷新令牌过期后要求重新登录：客户端收到 401 且刷新令牌也已过期时，清掉本地会话，回到登录页，不再自动重试', open: { href: '#', label: '查看条目', name: '刷新令牌过期后要求重新登录' }, more: reference('tree:7c1e…') }),
    source({ wrap: true, file: '来源', unavailable: '无法打开', quote: '所有接口在请求头携带访问令牌。' }),
  ] }),
};
