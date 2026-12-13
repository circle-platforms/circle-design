// 控制台写出的实时更新，由 markup.ts 生成：连着时藏着；连接中断时页面的脚本显示它，写上最后一次收到更新的时间。
import { liveIndicator } from './markup.ts';

export const cases = {
  console: () => liveIndicator({ id: 'g-live-state', word: '连接中断，正在重新连接', sep: '· 数据截至' }),
};
