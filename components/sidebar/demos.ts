// 控制台写出的导航，由 markup.ts 生成：窄屏的菜单是勾选框和它的标签，不用脚本也能展开；当前区域下面是空间和数量，当前空间列出文件夹（嵌套列表），“与我共享”按分享人分组。
import { h, icon } from '../../lib/markup.ts';
import { navigation, navSub, navTree } from './markup.ts';

// The console's own line icons, passed in as svg.ch-i.
const glyph = (d: string) => icon(`<path d="${d}"/>`, { size: 16 });
const HOME = 'M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5';
const TASK = 'M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3zM9 12l2 2 4-4';
const BOOK = 'M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4V4zM5 16a4 4 0 0 1 4-4h10M9 8h6';
const LINK = 'M4 5h16v5H4zM4 14h16v5H4zM7.5 7.5h.01M7.5 16.5h.01';
const OUT = 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10';

export const cases = {
  console: () => h('div', { class: 'g-nav-frame area-knowledge' }, navigation({
    label: '主导航',
    menu: { id: 'demo-nav-toggle', label: '展开导航', controls: 'demo-nav-places' },
    brand: { href: '#', word: 'circle-hub' },
    search: { action: '#', label: '搜索', placeholder: '搜索', shortcut: '⌘K' },
    groups: [
      { label: '工作', places: [{ href: '#', label: '总览', icon: glyph(HOME) }, { href: '#', label: '任务', icon: glyph(TASK), area: 'area-task' }] },
      { label: '内容', places: [{ href: '#', label: '知识库', icon: glyph(BOOK), area: 'area-knowledge', current: true, sub: navSub({ label: '空间', spaces: [
        { href: '#', label: '全部', count: '1,296' },
        { href: '#', label: '我的', count: '86', current: true, tree: navTree([{ href: '#', label: '接口规范', folders: [{ href: '#', label: '认证', current: true }, { href: '#', label: '错误码' }] }, { href: '#', label: '部署手册' }]) },
        { href: '#', label: '与我共享', count: '12' },
        { href: '#', label: '公共空间', count: '1,198' },
      ] }) }] },
      { label: '接入', places: [{ href: '#', label: '连接', icon: glyph(LINK) }] },
    ],
    me: { initials: '张', name: '张三', role: '管理员', out: h('form', { method: 'post', action: '#' }, h('button', { type: 'submit', class: 'ch-icon-btn ch-icon-btn--sm', 'aria-label': '退出登录', title: '退出登录' }, glyph(OUT))) },
  })),
  // “与我共享”：先按分享人分组，再列文件夹。
  shared: () => navTree([{ label: '李四', folders: [{ href: '#', label: '值班手册' }, { href: '#', label: '故障复盘', current: true }] }, { label: '王五', folders: [{ href: '#', label: '接口规范' }] }]),
};
