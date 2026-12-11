// 控制台写出的提示条，由 markup.ts 生成：页面里说明一件事处在什么状态，最多一个下一步。
import { banner } from './markup.ts';

export const cases = {
  console: () => [
    banner({ tone: 'info', text: '这些数字按所选时段统计，成员只看得到自己的调用。', role: 'status' }),
    banner({ tone: 'warn', title: '读不到运行状况', text: '最近一次采样在 12 分钟前，下面的数字可能已经过时。', role: 'status' }),
    banner({ text: '规划中：还没有这一项的数据。', role: 'status' }),
  ],
};
