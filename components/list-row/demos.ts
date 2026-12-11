// 控制台写出的列表行，由 markup.ts 生成：标题是链接时整行可点，事实一项一个元素，状态和时间在行尾；标题太长时折行，不截断。
import { h } from '../../lib/markup.ts';
import { badge, dot } from '../badge/markup.ts';
import { CARD_PARTS, cardClass } from '../card/markup.ts';
import { descriptionList } from '../description-list/markup.ts';
import { foldRow, list, listRow, rowChev, ROW_PARTS } from './markup.ts';

export const cases = {
  // 总览的“需要处理”：每个任务一行，状态和还欠着的事在行尾。
  console: () => list({ label: '需要处理', lined: true, wrap: true, children: [
    listRow({ href: '#run-1', title: '根据需求生成用例 · 登录与会话（会话过期、刷新令牌、多端同时登录）', facts: ['张三 · 今天 09:02', '运行 3 次'], state: badge({ tone: 'warn', children: '已交付' }), owed: '2 项未决 · 1 条请求等待回应中' }),
    listRow({ href: '#run-2', title: '检查测试环境 · 预发布 2 号机', facts: ['李四 · 今天 10:41'], state: badge({ tone: 'info', children: '等待提交中' }) }),
    listRow({ href: '#run-3', title: '查阅产品手册 · apv 10.5 负载均衡', facts: ['王五 · 昨天 16:20'], state: badge({ tone: 'pass', children: '已交付' }) }),
  ] }),
  // 运行状况的“崩溃和重启”：圆点、事件、运行时长、时间；异常退出能打开，启动和停止只是记录。
  events: () => list({ label: '崩溃和重启', wrap: true, children: [
    listRow({ lead: dot({ tone: 'fail' }), href: '#event-3', title: '异常退出 · 内存不足', facts: ['运行 2 小时 14 分', '当时在处理 3 个请求'], time: '12-11 09:40' }),
    listRow({ lead: dot({ tone: 'pass' }), title: '启动', time: '12-11 07:26' }),
    listRow({ lead: dot({ tone: 'pending' }), title: '正常停止', facts: ['运行 6 天 3 小时'], time: '12-11 07:25' }),
  ] }),
  // 崩溃和重启：网址讲的那一次异常退出在原地展开，再点一下收起；别的异常退出是链接，启动只是记录。
  fold: () => list({ label: '崩溃和重启', wrap: true, children: [
    foldRow({ id: 'event-3', open: true, lead: dot({ tone: 'fail' }), title: '异常退出 · 内存不足', facts: ['运行 2 小时 14 分', '当时在处理 3 个请求'], time: '12-11 09:40', more: [
      h('p', { class: ROW_PARTS.moreText }, '运行最久的是导出任务结果（张三），崩溃时已运行 2 分 10 秒。'),
      descriptionList({ pairs: [['崩溃报告', '有 · 12-11 09:40'], ['内存', '1.9 GB / 2.0 GB']] }),
    ] }),
    listRow({ lead: dot({ tone: 'fail' }), href: '#event-2', title: ['异常退出 · 未处理的错误', rowChev()], facts: ['运行 6 天 3 小时'], time: '12-04 22:10' }),
    listRow({ lead: dot({ tone: 'pass' }), title: '启动', time: '12-04 22:11' }),
  ] }),
  // 总览的“Hub 状态”：列表是卡片贴边的正文，行伸到卡片两边，文字和卡片标题对齐，细线从文字开始的地方画起。
  flush: () => h('section', { class: cardClass() },
    h('div', { class: CARD_PARTS.head }, h('h2', { class: CARD_PARTS.title }, 'Hub 状态')),
    h('div', { class: CARD_PARTS.body, 'data-flush': true }, list({ lined: true, wrap: true, flush: true, children: [
      listRow({ lead: dot({ tone: 'pass' }), title: '服务', facts: ['运行中'] }),
      listRow({ lead: dot({ tone: 'pending' }), title: '证书', facts: ['未启用 HTTPS'] }),
      listRow({ lead: dot({ tone: 'pass' }), title: '数据库', facts: ['仅服务器本地连接 · 10.6 MB'] }),
    ] }))),
  // 知识原文页：只有这一行，就是这一页讲的原文。
  selected: () => list({ wrap: true, children: listRow({ selected: true, href: '#original', title: '错误码对照表（2026 年 11 月修订版）.xlsx', facts: ['48.2 KB · 采集'] }) }),
};
