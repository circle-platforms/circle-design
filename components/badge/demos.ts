// 控制台现在写出的状态标签，由 markup.ts 生成：前面一个同色圆点。
import { badge } from './markup.ts';

export const cases = {
  console: () => [
    badge({ tone: 'pass', children: '通过' }),
    badge({ tone: 'fail', children: '未通过' }),
    badge({ tone: 'warn', children: '未完成' }),
    badge({ tone: 'info', children: '等待判定中' }),
    badge({ tone: 'pending', children: '未检查' }),
  ],
};
