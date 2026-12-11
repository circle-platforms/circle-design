// 控制台写出的统计数字，由 markup.ts 生成：记录页上方的一排，和运行状况“观测自身”里带单位、说明的一排。
import { h } from '../../lib/markup.ts';
import { stats } from './markup.ts';

export const cases = {
  // 记录 › 调用记录 上方：工具调用、核对、调用出错、成员。
  records: () => stats({ label: '所选时段的调用', items: [
    { label: '工具调用', value: '1,284', note: '所选时段' },
    { label: '核对', value: '86', note: '其中核对有错误 3 次' },
    { label: '调用出错', value: '12' },
    { label: '成员', value: '4' },
  ] }),
  // 运行状况 › 观测自身：单位跟在数值后，说明写口径；还没有读数时写“未知”，数字变浅。
  units: () => stats({ label: '观测自身', items: [
    { label: '已写入', value: '1,284,310', unit: '行' },
    { label: '每批写入耗时', value: '12', unit: '毫秒', note: '最近一批' },
    { label: '队列', value: '0', unit: '行', note: '上限 10,000 行' },
    { label: '写入延迟 p95', value: '未知', empty: true, note: '还没有写入过' },
  ] }),
  // 总览的数字：名字前是状态的圆点，和名字对齐；两排数字上下摆在一起时隔开 8 像素。
  lead: () => [
    stats({ plain: true, label: '任务', items: [
      { lead: h('span', { class: 'ch-dot ch-dot--info', 'aria-hidden': 'true' }), label: '任务', value: '12', unit: '个', note: '最近 7 天共运行 18 次' },
      { lead: h('span', { class: 'ch-dot ch-dot--pending', 'aria-hidden': 'true' }), label: '未决项', value: '3', unit: '项' },
    ] }),
    stats({ plain: true, label: '写入', items: [
      { label: '已写入', value: '1,284,310', unit: '行' },
      { label: '每批写入耗时', value: '12', unit: '毫秒', note: '最近一批' },
    ] }),
  ],
};
