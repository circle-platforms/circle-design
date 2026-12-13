// 控制台写出的折叠段，由 markup.ts 生成：一段一个折叠面板，箭头和标题在摘要里，内容不用脚本就能展开。
import { h } from '../../lib/markup.ts';
import { accordion } from './markup.ts';

export const cases = {
  // 知识库的说明：平时收起。
  console: () => accordion({ title: '知识、记忆和原文有什么不同', children: h('p', null, '知识是带来源的陈述，可以分享到公共空间，供任务引用。记忆是客户端会话用的偏好和习惯，不作为任务的来源。原文是上传或读取到的原始文件，供知识逐字引用。') }),
  // 版本记录：摘要带一句 title，地址里要求时一开始就展开。
  open: () => accordion({ title: '知识版本记录', id: 'g-accordion-history', open: true, summaryTitle: '知识版本是空间的版本快照；产品版本是条目的适用条件，两者分别选择', children: h('p', null, '版本记录仅本人或管理员可浏览。') }),
  // 详情栏和表格格子里的紧凑版。
  sm: () => accordion({ sm: true, title: '被引用次数', children: h('p', null, '近 30 天被引用 38 次（按引用该节点或其条目的核对正确的提交计）。') }),
};
