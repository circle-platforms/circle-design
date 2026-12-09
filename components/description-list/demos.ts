// 控制台写出的描述列表，由 markup.ts 生成：每一对名称和值是一行。
import { descriptionList } from './markup.ts';
import { badge } from '../badge/markup.ts';

export const cases = {
  console: () => [
    descriptionList({ pairs: [['状态', badge({ tone: 'pass', children: '已连接' })], ['业务系统', '1'], ['测试环境', '1'], ['最近使用', '今天 09:12']] }),
    descriptionList({ wide: true, pairs: [['机器人私聊附件', '3 份（12,480 B）'], ['知识', '2'], ['归档的原文', '1']] }),
  ],
};
