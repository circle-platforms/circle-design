// 控制台签发令牌后的结果，由 markup.ts 生成；显示和复制由产品的脚本做。这里是假值。
import { secretField, secretOnce } from './markup.ts';

export const cases = {
  console: () => [
    secretOnce('下面的令牌只显示这一次：现在复制，保存到只有使用者能读的地方。离开这页就再也看不到它。'),
    secretField({ id: 'sf-console', label: '访问令牌', value: 'chp_demo_9f2Kx7Lm4Qa8Zt', show: '显示令牌', copy: '复制令牌', facts: ['只用于连接客户端，不能登录控制台'] }),
  ],
};
