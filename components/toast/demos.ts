// 控制台写出的通知，由 markup.ts 生成：提交后回到页面时，说刚才做成了什么。
import { toast } from './markup.ts';

export const cases = {
  console: () => [toast({ tone: 'pass', text: '已保存设置' }), toast({ tone: 'fail', text: '没有保存：令牌已失效', hint: '重新登录后再试一次。' })],
};
