// 控制台写出的图表，由 markup.ts 在服务端画好：柱状图、折线图、断开的曲线、时间线和分段条。数值和文字都由调用方给。
import { h } from '../../lib/markup.ts';
import { CARD_PARTS, cardClass } from '../card/markup.ts';
import { emptyState } from '../empty-state/markup.ts';
import { chart, curve, figureSwitch, parts, partsBox, timeline } from './markup.ts';

const fmt = (n: number) => n.toLocaleString('en-US');
const days = ['12/2', '12/3', '12/4', '12/5', '12/6', '12/7', '12/8', '12/9', '12/10', '12/11', '12/12', '12/13', '12/14', '12/15'];
const runs = [9, 11, 8, 6, 2, 3, 12, 13, 10, 7, 9, 14, 11, 12];

export const cases = {
  // 总览的“每日运行”：一个系列，只标最高和最新；悬停或 Tab 到一天时，控制台的脚本在右上角显示这一天的读数。
  bars: () => chart({ kind: 'bar', title: '每日运行', level: 3, tableLabel: '以表格查看', axisLabel: '日期', format: fmt,
    points: days.map((label, i) => ({ label, values: [runs[i]] })), series: [{ name: '运行', column: '运行次数', unit: '次运行' }],
    empty: emptyState({ title: '没有可绘制的记录' }) }),
  // 记录 › 统计的“工具调用趋势”：几个系列，线尾写名字和最新值。
  lines: () => chart({ kind: 'line', title: '工具调用趋势', level: 3, tableLabel: '以表格查看', axisLabel: '日期', format: fmt,
    points: days.slice(-7).map((label, i) => ({ label, values: [[31, 28, 40, 35, 52, 47, 61][i], [12, 18, 9, 14, 20, 16, 22][i], [8, 6, 11, 7, 9, 12, 10][i]] })),
    series: [{ name: '查询工作流', s: '1', unit: '次' }, { name: '上传文件', s: '2', unit: '次' }, { name: '其他', s: '3', unit: '次' }],
    empty: emptyState({ title: '没有可绘制的记录' }) }),
  // 运行状况 › 资源的近 24 小时曲线：没有读数的一段是灰带和“未知”，异常退出是一条竖线。
  curve: () => {
    const values = Array.from({ length: 48 }, (_, i) => (i >= 18 && i < 24 ? null : 1.2 + Math.sin(i / 6) * 0.4 + i / 60));
    return curve({ title: '近 24 小时 · 堆已用（GB）', level: 3, tableLabel: '以表格查看', unknown: '未知',
      labels: values.map((_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`),
      series: [{ name: '堆已用', values }], max: 3, ticks: [0, 1, 2, 3], tick: (v) => `${v} GB`, value: (v) => `${v.toFixed(2)} GB`,
      xLabels: [[0, '00:00'], [24, '12:00'], [47, '23:30']], marks: [{ index: 36, label: '异常退出' }],
      empty: emptyState({ title: '此时段暂无可用样本', text: '观测值未知，不能据此判断为零或健康。' }) });
  },
  // 任务详情的“执行过程”：每一步一行，持续区间是一段条，只记了时间点的是一个点。
  timeline: () => {
    const t0 = Date.UTC(2026, 11, 11, 2, 0, 0);
    const spans = [
      { label: '启动任务', start: t0, end: t0 + 1200, detail: '编译包 mindmap-compile 1.4.0' },
      { label: '读取手册和命令树', start: t0 + 1200, end: t0 + 5200, detail: '构建号 2026.12.1' },
      { label: '脚本编写', start: t0 + 5200, end: t0 + 14200, detail: '12 条重组后的用例' },
      { label: '核对', start: t0 + 14200, end: t0 + 14200, point: true, detail: '提交结果' },
    ];
    const time = (epoch: number) => new Date(epoch).toISOString().slice(11, 19);
    return timeline({ title: '执行过程', level: 3, tableLabel: '以表格查看', spans, time,
      describe: (span) => `${span.label}；${span.detail ?? ''}${span.point ? '；记录时间点；耗时未记录' : ''}`,
      readout: (span) => span.point ? { value: time(span.start), name: '记录于', lines: ['耗时未记录', span.detail ?? ''] } : { value: `${fmt(span.end - span.start)} 毫秒`, name: '跨度', lines: [span.detail ?? ''] },
      table: { head: ['步骤', '说明', '跨度（毫秒）'], rows: spans.map((span) => [span.label, span.detail ?? '', span.point ? '未记录' : fmt(span.end - span.start)]), numeric: [2] },
      empty: emptyState({ title: '没有可展示的执行记录' }) });
  },
  // 总览的“检查项结果”：一个整体的组成，图例写名字和数量。
  parts: () => parts({ title: '检查项结果', level: 3, tableLabel: '以表格查看', format: fmt, head: ['状态', '数量'],
    rows: [{ name: '正确', value: 128, s: 'pass' }, { name: '错误', value: 9, s: 'fail' }, { name: '等待判定', value: 14, s: 'info' }, { name: '未知', value: 6, s: 'muted' }] }),
  // 控制台的图表都写 legible：指着一天时其余的柱只淡到 90%，和底色之间仍有 3:1 的对比度（左边是默认的 45%）。
  legible: () => [false, true].map((legible) => chart({ kind: 'bar', title: legible ? '每日运行（legible）' : '每日运行', level: 3, tableLabel: '以表格查看', axisLabel: '日期', format: fmt, legible,
    points: days.slice(-7).map((label, i) => ({ label, values: [runs[i + 7]] })), series: [{ name: '运行', column: '运行次数', unit: '次运行' }],
    empty: emptyState({ title: '没有可绘制的记录' }) })),
  // 总览的“每日运行”卡片：卡片的标题已经说了画的是什么，图自己的标题只给读屏，不占地方。
  untitled: () => h('section', { class: cardClass() },
    h('div', { class: CARD_PARTS.head }, h('h2', { class: CARD_PARTS.title }, '每日运行'), h('span', { class: CARD_PARTS.meta }, '最近 7 天')),
    h('div', { class: CARD_PARTS.body }, chart({ kind: 'bar', title: '每日运行次数', level: 3, tableLabel: '以表格查看', axisLabel: '日期', format: fmt, legible: true, untitled: true,
      points: days.slice(-7).map((label, i) => ({ label, values: [runs[i + 7]] })), series: [{ name: '运行', column: '运行次数', unit: '次运行' }],
      empty: emptyState({ title: '没有可绘制的记录' }) }))),
  // 记录的“每日调用”卡片：切换在卡片标题行的最右侧，图和表在同一个位置，不用脚本也能切换。
  switched: () => h('section', { class: cardClass() },
    h('div', { class: CARD_PARTS.head }, h('h2', { class: CARD_PARTS.title }, '每日调用'), figureSwitch({ name: 'demo-calls', label: '每日调用的显示方式', chart: '图表', table: '表格' })),
    h('div', { class: CARD_PARTS.body }, chart({ kind: 'bar', title: '每日调用次数', level: 3, tableLabel: '以表格查看', axisLabel: '日期', format: fmt, legible: true, untitled: true, switched: true,
      points: days.slice(-7).map((label, i) => ({ label, values: [runs[i + 7]] })), series: [{ name: '调用', column: '调用次数', unit: '次' }],
      empty: emptyState({ title: '没有可绘制的记录' }) }))),
  // 任务页的“检查结果”：卡片的标题已经说了整体是什么，只有分段条和图例；没有结果的一段是空心的。
  box: () => partsBox({ title: '检查结果', format: fmt, rows: [{ name: '通过', value: 8, s: 'pass' }, { name: '未通过', value: 2, s: 'fail' }, { name: '没有结果', value: 4, s: 'muted', hollow: true }] }),
  // 没有点时，调用方给的空状态代替整张图。
  empty: () => h('div', null, chart({ kind: 'bar', title: '每日运行', tableLabel: '以表格查看', axisLabel: '日期', format: fmt, points: [], series: [{ name: '运行' }], empty: emptyState({ title: '没有可绘制的记录', compact: true }) })),
};
