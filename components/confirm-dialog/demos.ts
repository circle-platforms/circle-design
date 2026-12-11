// 控制台的确认，由 markup.ts 生成：网址片段打开的对话框里放确认的卡片，图标在标题和后果旁边，不用脚本。
import { h, icon } from '../../lib/markup.ts';
import { button } from '../button/markup.ts';
import { dialogLink } from '../dialog/markup.ts';
import { checkClass, CHECK_MARKS, CHECK_PARTS } from '../checkbox/markup.ts';
import { confirmDialog } from './markup.ts';

// Lucide's trash-2.
const TRASH = '<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>';

export const cases = {
  openers: () => h('div', { class: 'g-row' },
    dialogLink({ target: 'demo-cf-revoke', className: 'ch-btn ch-btn--danger', children: '收回分享…' }),
    dialogLink({ target: 'demo-cf-purge', className: 'ch-btn ch-btn--danger', children: '确认清除…' }),
    dialogLink({ target: 'demo-cf-share', className: 'ch-btn ch-btn--primary', children: '分享到公共空间…' })),
  // 收回一项分享：危险，写明后果和影响到谁；确认按钮的文字就是动作。
  revoke: () => confirmDialog({
    id: 'demo-cf-revoke', tone: 'danger', title: '收回分享', close: '关闭', form: { action: '#' },
    text: h('p', null, '收回给 ', h('strong', null, '李四'), ' 的这项分享后，不能再通过它读取“登录接口在会话过期时返回 401”。'),
    list: ['仍可能通过其他有效的分享读取', '已读或已引用的内容无法追回'],
    actions: button({ type: 'submit', variant: 'danger', children: '收回分享' }),
  }),
  // 清除 Hub 副本：无法恢复、影响面大，正文里有一个必须勾上的确认（required，不勾就提交不了）。
  purge: () => confirmDialog({
    id: 'demo-cf-purge', tone: 'danger', icon: icon(TRASH, { size: 18 }), title: '确认清除 Hub 副本', close: '关闭', form: { action: '#' },
    text: h('p', null, '清除 Hub 上的私人知识、原文、记忆和版本记录，文件夹分享随之失效。公共空间副本与客户端设备上的副本保留；恢复清除前的备份会带回旧内容。'),
    body: h('label', { class: checkClass() },
      h('span', { class: CHECK_PARTS.box },
        h('input', { type: 'checkbox', name: 'confirm_purge', value: 'true', required: true }),
        h('svg', { viewBox: CHECK_MARKS.viewBox, 'aria-hidden': 'true' }, h('path', { class: CHECK_PARTS.tick, d: CHECK_MARKS.tick }), h('path', { class: CHECK_PARTS.dash, d: CHECK_MARKS.dash }))),
      h('span', { class: CHECK_PARTS.text }, '确认清除 Hub 上的私人空间内容')),
    actions: button({ type: 'submit', variant: 'danger', children: '确认清除' }),
  }),
  // 分享到公共空间：用知识库的区域色和分享的图标；宽一点，放得下后面的检查。
  share: () => confirmDialog({
    id: 'demo-cf-share', tone: 'share', size: 'md', title: '分享到公共空间', close: '关闭', form: { action: '#' },
    text: h('p', null, '提交一份独立的公共空间副本，全体成员可读；我的原条目与分享保留。确认时重新执行全部检查。'),
    actions: button({ type: 'submit', variant: 'primary', children: '确认分享到公共空间' }),
  }),
};
