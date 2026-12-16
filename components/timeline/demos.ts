// 控制台写出的时间线，由 markup.ts 生成；文字由调用方给。
import { timeline } from './markup.ts';

export const cases = {
  // 任务页右侧的“过程”：紧凑的一列，等待中的一步带脉冲，还没发生的用空心点和虚线。
  console: () => timeline({ label: '过程', compact: true, steps: [
    { title: '开始', time: '10:02' },
    { title: '提交结果', meta: '已受理', time: '10:24', tone: 'pass' },
    { title: '等待澄清', meta: '2026-12-22 18:00 前', time: '10:24', tone: 'info' },
    { title: '交付', tone: 'todo' },
  ] }),
};
