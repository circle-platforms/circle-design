// 控制台写出的框架，由 markup.ts 生成：导航、主区和详情栏；没有详情栏的页面主区占满导航右边。
import { h } from '../../lib/markup.ts';
import { inspector } from '../inspector/markup.ts';
import { table } from '../data-table/markup.ts';
import { dialogLink, fragmentDialog } from '../dialog/markup.ts';
import { pageHead } from '../page-header/markup.ts';
import { hubMark } from '../sidebar/markup.ts';
import { field } from '../text-field/markup.ts';
import { button } from '../button/markup.ts';
import { appShell, signInShell } from './markup.ts';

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
    skip: '跳到主要内容',
    side: { label: '详情', content: inspector({ children: [h('h2', { class: 'ch-inspector-title' }, '登录接口在会话过期时返回 401'), h('p', { class: 'ch-inspector-facts' }, '接口规范 › 认证 · 今天 10:24')] }) },
  })),
  // 一条知识的详情页（detail）：窄于 1180 像素时详情替换主区，页头的标题跟着主区不见了，详情栏里的一级标题（只给读屏）补上。
  detail: () => h('div', { class: 'g-shell-case' }, appShell({
    area: 'area-knowledge',
    detail: true,
    nav: nav(),
    main: [h('h1', { class: 'ch-page-head-title' }, '知识库'), h('p', null, '主区：页头、卡片或表格。')],
    mainAttrs: { id: 'demo-main-detail', tabindex: '-1' },
    skip: '跳到主要内容',
    side: { label: '详情', heading: '知识库', content: inspector({ children: [h('h2', { class: 'ch-inspector-title' }, '登录接口在会话过期时返回 401'), h('p', { class: 'ch-inspector-facts' }, '接口规范 › 认证 · 今天 10:24')] }) },
  })),
  // 详情栏里的对话框：网址指到它时盖住整页，主区表格的表头不会压在遮罩上面。
  stacking: () => h('div', { class: 'g-shell-scroll' }, h('div', { class: 'g-shell-case g-shell-case--wide' }, appShell({
    area: 'area-knowledge',
    nav: nav(),
    main: [h('h1', { class: 'ch-page-head-title' }, '知识库'), dialogLink({ target: 'demo-shell-dialog', className: 'ch-btn ch-btn--secondary ch-btn--sm', children: '打开详情栏里的对话框' }), table({ label: '知识条目', columns: [{ head: '陈述' }, { head: '状态' }], rows: [
      { cells: [{ value: '登录接口在会话过期时返回 401' }, { value: '已验证' }] },
      { cells: [{ value: '刷新令牌过期后要求重新登录' }, { value: '待验证' }], selected: true },
      { cells: [{ value: '错误码 4012 表示令牌已被吊销' }, { value: '已验证' }] },
    ] })],
    side: { label: '详情', content: inspector({ children: [
      h('h2', { class: 'ch-inspector-title' }, '刷新令牌过期后要求重新登录'),
      dialogLink({ target: 'demo-shell-dialog', className: 'ch-btn ch-btn--secondary ch-btn--sm', children: '知识版本记录' }),
      fragmentDialog({ id: 'demo-shell-dialog', title: '知识版本记录', body: h('p', null, '这个对话框写在详情栏里，打开时盖住整页。'), close: '关闭' }),
    ] }) },
  }))),
  // 登录：没有导航，页面中间一块面板；标志、页头、表单（字段和按钮和面板一样宽），底部右边是主题切换。
  signin: () => h('div', { class: 'g-shell-ground' }, signInShell({
    brand: h('div', { class: 'ch-brand' }, hubMark(22), h('span', { class: 'ch-brand-word' }, 'circle-hub')),
    head: pageHead({ title: '登录' }),
    body: h('form', { method: 'post', action: '#' },
      field({ label: '用户名', control: h('div', { class: 'ch-input' }, h('input', { name: 'username', autocomplete: 'username' })) }),
      field({ label: '密码', control: h('div', { class: 'ch-input' }, h('input', { type: 'password', name: 'password', autocomplete: 'current-password' })) }),
      button({ type: 'submit', variant: 'primary', children: '登录' })),
    foot: h('div', { class: 'ch-seg', role: 'radiogroup', 'aria-label': '主题' },
      h('button', { type: 'button', role: 'radio', 'aria-checked': 'true', tabindex: '0' }, '跟随系统'),
      h('button', { type: 'button', role: 'radio', 'aria-checked': 'false', tabindex: '-1' }, '浅色'),
      h('button', { type: 'button', role: 'radio', 'aria-checked': 'false', tabindex: '-1' }, '深色')),
  })),
  // 总览：没有详情栏，主区占满导航右边。
  wide: () => h('div', { class: 'g-shell-case' }, appShell({
    nav: nav(),
    main: [h('h1', { class: 'ch-page-head-title' }, '总览'), h('p', null, '没有详情栏的页面，主区占满导航右边。')],
  })),
};
