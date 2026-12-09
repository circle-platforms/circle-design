// 控制台现在写出的按钮，由 markup.ts 生成：去别处的是链接，在本页做事、提交表单的是按钮。
import { button, linkButton } from './markup.ts';

export const cases = {
  console: () => [
    linkButton({ href: '#', variant: 'primary', children: '新建工作流' }),
    linkButton({ href: '#', variant: 'secondary', children: '查看命令…' }),
    button({ type: 'submit', variant: 'primary', children: '保存' }),
    button({ type: 'submit', variant: 'danger', children: '撤销凭据' }),
    button({ type: 'submit', variant: 'secondary', disabled: true, children: '重试' }),
  ],
};
