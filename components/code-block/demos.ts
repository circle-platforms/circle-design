// 控制台写出的代码块，由 markup.ts 生成：照原样复制的配置条目，一行一个 span，保留空格。
import { codeBlock } from './markup.ts';

export const cases = {
  console: () => codeBlock({ code: '{\n  "mcpServers": {\n    "circle-hub": { "url": "https://hub.example.com/mcp" }\n  }\n}' }),
  named: () => codeBlock({ name: 'mcpServers 条目', code: '"circle-hub": { "url": "https://hub.example.com/mcp" }' }),
  // 对话框里的命令：一行太长时折到块的宽度，整条命令都看得见；点一下选中整段。
  wrapped: () => codeBlock({ wrap: true, selectAll: true, code: "circle-hub mask test '--pattern=password=(?<secret>\\S+)' '--label=密码' '--file=样本文件'\ncircle-hub mask set '规则名' '--label=密码' '--pattern=password=(?<secret>\\S+)' '--reason=请填写理由'" }),
};
