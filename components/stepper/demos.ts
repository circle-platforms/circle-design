// 控制台写出的步骤条，由 markup.ts 生成：每一步的状态也写成读屏才读的字，跟在步骤名后面。
import { stepper } from './markup.ts';

const words = { done: '已完成', current: '进行中', pending: '未开始', failed: '失败' };

export const cases = {
  // 发布工作流：上传完成，正在发布校验。
  console: () => stepper({ label: '步骤', words, steps: [{ title: '上传', state: 'done' }, { title: '发布校验', state: 'current' }, { title: '发布', state: 'pending' }, { title: '完成', state: 'pending' }] }),
  // 连接客户端时拒绝了连接请求：拒绝的那一步是失败，后面的一步没有开始。
  refused: () => stepper({ label: '步骤', words, steps: [{ title: '设备码', state: 'done' }, { title: '确认连接', state: 'failed' }, { title: '完成', state: 'pending' }] }),
  // 允许连接以后，每一步都完成了。
  approved: () => stepper({ label: '步骤', words, steps: [{ title: '设备码', state: 'done' }, { title: '确认连接', state: 'done' }, { title: '完成', state: 'done' }] }),
};
