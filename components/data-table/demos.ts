// 控制台现在写出的表格，由 markup.ts 生成：数字列右对齐，整行可点，选中的一行带标记。
import { h } from '../../lib/markup.ts';
import { statusClass } from '../badge/markup.ts';
import { CARD_PARTS, cardClass } from '../card/markup.ts';
import { table } from './markup.ts';

const status = (tone: 'pass' | 'pending' | 'warn', words: string) => h('span', { class: statusClass({ tone }) }, h('span', { class: 'ch-dot' }), words);
const check = (statement: string, ok: boolean) => ok
  ? h('input', { type: 'checkbox', class: 'ch-table-checkbox', name: 'selected_entry', value: statement, 'aria-label': `选择条目：${statement}` })
  : h('input', { type: 'checkbox', class: 'ch-table-checkbox', disabled: true, 'aria-label': `无法选择条目：${statement}`, title: '只有本人的已验证条目可以分享到公共空间' });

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
  // 知识库里我的条目：第一列勾选，陈述是主列（折行、至少 224 像素宽，链接读作文字），其余一行写完；区域窄于 560 像素时每行折成卡片。
  knowledge: () => h('div', { class: 'area-knowledge' }, table({
    label: '接口规范 › 认证 中的知识',
    view: 'knowledge-entries',
    fold: true,
    columns: [
      { head: '选择', check: true },
      { head: '陈述', primary: true, min: 'md' },
      { head: '类型', nowrap: true },
      { head: '分享范围', nowrap: true },
      { head: '状态', nowrap: true },
      { head: '被引用', num: true },
    ],
    rows: [
      { href: '#e1', cells: [{ value: check('登录接口在会话过期时返回 401', true) }, { value: h('a', { href: '#e1' }, '登录接口在会话过期时返回 401，客户端刷新令牌后重试一次') }, { value: '行为' }, { value: '仅自己可见' }, { value: status('pass', '已验证') }, { value: '38' }] },
      { href: '#e2', selected: true, cells: [{ value: check('刷新令牌过期后要求重新登录', false) }, { value: h('a', { href: '#e2' }, '刷新令牌过期后要求重新登录') }, { value: '行为' }, { value: '已分享给 2 名成员' }, { value: status('pending', '待验证') }, { value: '12' }] },
      { href: '#e3', cells: [{ value: check('错误码 4012 表示令牌已被吊销', true) }, { value: h('a', { href: '#e3' }, '错误码 4012 表示令牌已被吊销') }, { value: '定义' }, { value: '仅自己可见' }, { value: status('pass', '已验证') }, { value: '1,204' }] },
    ],
  })),
  // 运行状况的“后台任务”：很多列，各列按内容定宽，表比区域宽时在区域里横向滚动；数字列右对齐；区域窄于 640 像素时格子收紧、表头折行。
  measures: () => table({
    label: '后台任务',
    view: 'background',
    width: 'content',
    tight: true,
    columns: [
      { head: '任务', nowrap: true },
      { head: '每轮读的行数', num: true },
      { head: '间隔', nowrap: true },
      { head: '上次运行', nowrap: true },
      { head: '近 24 小时读的行数', num: true },
      { head: '近 24 小时轮数', num: true },
    ],
    rows: [
      { cells: [{ value: '汇总调用记录' }, { value: '1,200' }, { value: '每 5 分钟' }, { value: '今天 10:24' }, { value: '345,600' }, { value: '288' }] },
      { cells: [{ value: '同步知识索引' }, { value: '640' }, { value: '每 10 分钟' }, { value: '今天 10:20' }, { value: '92,160' }, { value: '144' }] },
      { cells: [{ value: '清理过期会话' }, { value: '86' }, { value: '每小时' }, { value: '今天 10:00' }, { value: '2,064' }, { value: '24' }] },
    ],
  }),
  // 卡片里的表格（团队的成员）：表格是卡片贴边的正文，不画自己的边框，首尾两列留出卡片的内边距，和卡片标题对齐；第一列是这一行的名字。
  flush: () => h('section', { class: cardClass() },
    h('div', { class: CARD_PARTS.head }, h('h2', { class: CARD_PARTS.title }, '成员')),
    h('div', { class: CARD_PARTS.body, 'data-flush': true }, table({
      label: '成员',
      flush: true,
      columns: [{ head: '用户名', primary: true }, { head: '姓名' }, { head: '角色', nowrap: true }, { head: '状态', nowrap: true }],
      rows: [
        { href: '#m1', cells: [{ value: h('a', { href: '#m1' }, 'zhangsan') }, { value: '张三' }, { value: '管理员' }, { value: status('pass', '已启用') }] },
        { href: '#m2', selected: true, cells: [{ value: h('a', { href: '#m2' }, 'lisi') }, { value: '李四' }, { value: '成员' }, { value: status('pass', '已启用') }] },
        { href: '#m3', cells: [{ value: h('a', { href: '#m3' }, 'wangwu') }, { value: '王五' }, { value: '成员' }, { value: status('pending', '已停用') }] },
      ],
    }))),
};
