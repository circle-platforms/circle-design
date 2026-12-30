// 控制台写出的客户端标识，由 markup.ts 在服务端画好；图案和 script.js 画的一样。
import { h } from '../../lib/markup.ts';
import { client, clientMark } from './markup.ts';

export const cases = {
  // 会话列表每行开头的标识：同名同图案，Circle 用自己的标志，没有名字的用插头。
  marks: () => h('div', { class: 'g-row' }, ['claude-code', 'cursor', 'kimi-code', 'Circle on demo-host', null].map((name) => clientMark({ name, size: 24 }))),
  // 一行事实里的客户端：标识、名字、版本。
  line: () => h('div', { class: 'g-row' }, client({ name: 'claude-code', version: '2.1.0' }), client({ name: 'circle', version: '1.23.1' }), client({ name: 'cursor' })),
};
