// 控制台写出的分段选择，由 markup.ts 生成：主题切换。控制台还给它脚本找它用的属性，写出时藏着，由它的脚本显示；这里不藏，由展示站的脚本操作。
import { segmented } from './markup.ts';

export const cases = {
  console: () => segmented({
    label: '主题',
    choices: [
      { label: '跟随系统', checked: true, attrs: { 'data-value': 'system' } },
      { label: '浅色', attrs: { 'data-value': 'light' } },
      { label: '深色', attrs: { 'data-value': 'dark' } },
    ],
  }),
};
