// 控制台文件夹页的“知识版本记录”，由 markup.ts 生成：从新到旧，下面是“更早的版本”和不用脚本的比较（从 / 到两个下拉选择，或勾选两条）。
import { versionHistory, versionCompare, versionPicks, type VersionPickItem } from './markup.ts';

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
  picks: () => versionPicks({
    action: '#', label: '知识版本记录', name: 'v', hidden: { space: 'me' }, submit: '比较知识版本', hint: '勾选两个版本再比较',
    items: pickItems(['v3', 'v1']),
    older: { href: '#older', label: '更早的版本' },
  }),
  'picks-problem': () => versionPicks({
    action: '#', label: '知识版本记录', name: 'v', hidden: { space: 'me' }, submit: '比较知识版本', hint: '勾选两个版本再比较',
    problem: '勾选了 3 个版本：只能比较两个，取消一个再比较',
    items: pickItems(['v4', 'v3', 'v1']),
  }),
};

function pickItems(picked: readonly string[]): VersionPickItem[] {
  const who = ['修订知识条目 · 记录人 张三', '我的条目写入 · 记录人 张三', '修订知识条目 · 记录人 张三', '我的条目写入 · 记录人 张三'];
  return versions.map(([value, what], index) => ({
    value, what, href: `#${value}`, who: who[index], current: index === 0,
    pickLabel: `选择 ${what.split(' · ')[0]}`, picked: picked.includes(value),
  }));
}
