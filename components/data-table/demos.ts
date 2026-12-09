// 控制台现在写出的表格，由 markup.ts 生成：数字列右对齐，整行可点，选中的一行带标记。
import { table } from './markup.ts';

export const cases = {
  console: () => table({
    label: '最近的任务',
    view: 'runs',
    columns: [{ head: '任务' }, { head: '负责人' }, { head: '用例', num: true }, { head: '耗时（毫秒）', num: true }],
    rows: [
      { cells: [{ value: '登录接口回归' }, { value: '张三' }, { value: '17', num: true }, { value: '1,284', num: true }], href: '#' },
      { cells: [{ value: '支付回调核对' }, { value: '李四' }, { value: '9', num: true }, { value: '842', num: true }], href: '#', selected: true },
      { cells: [{ value: '值班交接检查' }, { value: '王五' }, { value: '23', num: true }, { value: '2,031', num: true }], href: '#' },
    ],
  }),
};
