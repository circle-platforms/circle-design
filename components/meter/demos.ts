// 不写 style 的用量条，由 markup.ts 生成：填充和提醒线是 SVG 矩形自己的宽度和位置，控制台的内容安全策略不会挡住。
import { h } from '../../lib/markup.ts';
import { meter } from './markup.ts';

const used = (amount: string, limit: string) => ['已用 ', h('b', null, amount), ` / 上限 ${limit}`];

export const cases = {
  states: () => [
    meter({ label: '私人空间容量', value: used('3.2 GB', '5.0 GB'), used: 3.2, max: 5, mark: 0.8, valueText: '已用 3.2 GB，上限 5.0 GB', note: '剩余 1.8 GB' }),
    meter({ label: '公共空间容量', value: used('9.2 GB', '10.0 GB'), used: 9.2, max: 10, mark: 0.8, state: 'near', valueText: '已用 9.2 GB，上限 10.0 GB，即将超额', note: '即将超额：剩余 0.8 GB' }),
    meter({ label: '私人空间容量', value: used('5.6 GB', '5.0 GB'), used: 5.6, max: 5, state: 'over', valueText: '已用 5.6 GB，上限 5.0 GB，已超出 0.6 GB', note: '已超出 0.6 GB · 新增内容暂停，已有内容保留。请联系管理员调整容量后重试。' }),
    meter({ label: '李四的私人空间容量', value: used('12 KB', '5.0 GB'), used: 12, max: 5242880, thin: true, valueText: '已用 12 KB，上限 5.0 GB', note: '剩余 5.0 GB' }),
  ],
};
