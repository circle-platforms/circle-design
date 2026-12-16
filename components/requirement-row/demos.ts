// 控制台写出的检查项，由 markup.ts 生成；文字由调用方给。
import { h } from '../../lib/markup.ts';
import { REQUIREMENT_PARTS, requirements } from './markup.ts';

const note = (text: string) => h('p', { class: REQUIREMENT_PARTS.note }, text);

export const cases = {
  // 任务页的“检查项”：每项一行，行尾写结果，点开看来源和说明。
  console: () => requirements({ label: '检查项', rows: [
    { name: '期望结果与知识一致', mark: 'pass', state: '6 通过', more: h('ul', { class: REQUIREMENT_PARTS.layers }, h('li', { 'data-kind': 'pass' }, '引用校验：通过')) },
    { name: '步骤可执行', mark: 'fail', state: '2 未通过', more: note('第 3 步引用的命令在这个版本里没有。'), open: true },
    { name: '设备上复验通过', mark: 'none', state: '没有结果', more: note('测试环境没有预订。') },
  ] }),
};
