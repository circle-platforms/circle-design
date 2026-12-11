// 控制台文件夹页的“知识版本记录”，由 markup.ts 生成：从新到旧，下面是“更早的版本”和不用脚本的比较（从 / 到两个下拉选择）。
import { versionHistory, versionCompare } from './markup.ts';

const versions = [['v4', '知识版本 4 · 今天 10:24'], ['v3', '知识版本 3 · 11-03'], ['v2', '知识版本 2 · 10-30'], ['v1', '知识版本 1 · 10-29']] as const;

export const cases = {
  console: () => versionHistory({
    label: '知识版本记录',
    items: [
      { href: '#v4', what: versions[0][1], who: '修订知识条目 · 记录人 张三', current: true },
      { href: '#v3', what: versions[1][1], who: '我的条目写入 · 记录人 张三' },
      { href: '#v2', what: versions[2][1], who: '修订知识条目 · 记录人 张三' },
      { href: '#v1', what: versions[3][1], who: '我的条目写入 · 记录人 张三' },
    ],
    older: { href: '#older', label: '更早的版本' },
    compare: versionCompare({
      action: '#', label: '比较知识版本', hidden: { space: 'me' }, submit: '比较知识版本',
      from: { label: '从', name: 'from', options: versions.map(([value, label], index) => ({ value, label, selected: index === 1 })) },
      to: { label: '到', name: 'to', options: versions.map(([value, label]) => ({ value, label })) },
    }),
  }),
};
