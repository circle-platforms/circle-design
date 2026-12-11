// 控制台写出的框架，由 markup.ts 生成：导航、主区和详情栏；没有详情栏的页面主区占满导航右边。
import { h } from '../../lib/markup.ts';
import { inspector } from '../inspector/markup.ts';
import { appShell } from './markup.ts';

const nav = () => h('nav', { class: 'ch-nav', 'aria-label': '主导航' },
  h('div', { class: 'ch-nav-head' }, h('a', { class: 'ch-nav-brand', href: '#' }, h('span', { class: 'ch-nav-word' }, 'circle-hub'))),
  h('div', { class: 'ch-nav-scroll' }, h('div', { class: 'ch-nav-list' },
    h('div', { class: 'ch-nav-label' }, '工作'),
    h('a', { class: 'ch-nav-item', href: '#' }, h('span', { class: 'ch-nav-text' }, '总览')),
    h('div', { class: 'ch-nav-label' }, '内容'),
    h('a', { class: 'ch-nav-item area-knowledge', href: '#', 'aria-current': 'page' }, h('span', { class: 'ch-nav-text' }, '知识库')))));

export const cases = {
  // 知识库选中一条：导航 · 主区 · 详情。
  console: () => h('div', { class: 'g-shell-case' }, appShell({
    area: 'area-knowledge',
    nav: nav(),
    main: [h('h1', { class: 'ch-page-head-title' }, '知识库'), h('p', null, '主区：页头、卡片或表格。')],
    mainAttrs: { id: 'demo-main', tabindex: '-1' },
    side: { label: '详情', content: inspector({ children: [h('h2', { class: 'ch-inspector-title' }, '登录接口在会话过期时返回 401'), h('p', { class: 'ch-inspector-facts' }, '接口规范 › 认证 · 今天 10:24')] }) },
  })),
  // 总览：没有详情栏，主区占满导航右边。
  wide: () => h('div', { class: 'g-shell-case' }, appShell({
    nav: nav(),
    main: [h('h1', { class: 'ch-page-head-title' }, '总览'), h('p', null, '没有详情栏的页面，主区占满导航右边。')],
  })),
};
