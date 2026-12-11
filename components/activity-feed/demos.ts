// 控制台写出的活动记录，由 markup.ts 生成：详情栏里的紧凑形态，一句一条，时间在行尾，没有按天分组和头像。
import { h } from '../../lib/markup.ts';
import { feed } from './markup.ts';

export const cases = {
  // 知识条目的“版本记录”：谁、在哪个客户端、改了什么，最新的在上面。
  console: () => feed({ compact: true, items: [
    { text: [h('b', null, '张三'), ' · Cursor 更新了内容和来源'], time: '今天 10:24' },
    { text: [h('b', null, '张三'), ' · Circle 更新了来源'], time: '昨天 18:02' },
    { text: [h('b', null, '李四'), ' · Claude Code 新建了条目'], time: '12-05 09:12' },
  ] }),
};
