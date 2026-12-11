// 控制台写出的批量操作条，由 markup.ts 生成：不用脚本，表单里勾上一条才出现，一条都没勾时不显示。
import { h } from '../../lib/markup.ts';
import { button } from '../button/markup.ts';
import { table } from '../data-table/markup.ts';
import { bulkBar } from './markup.ts';

const pick = (label: string, on: boolean) => h('input', { type: 'checkbox', class: 'ch-table-checkbox', name: 'selected_entry', value: label, checked: on || undefined, 'aria-label': '选择条目' });
const locked = () => h('input', { type: 'checkbox', class: 'ch-table-checkbox', disabled: true, 'aria-label': '无法选择条目', title: '只有本人的已验证条目可以分享到公共空间' });

export const cases = {
  // 知识库“我的”文件夹：操作条和条目表在同一个表单里，勾上一条已验证的条目，操作条出现在表格上面。
  auto: () => h('form', { class: 'g-bulk-form', method: 'get', action: '#' },
    bulkBar({ auto: true, count: '已选条目', actions: button({ type: 'submit', variant: 'primary', size: 'sm', children: '分享到公共空间…' }) }),
    table({
      label: '知识',
      columns: [{ head: '选择', check: true }, { head: '陈述', primary: true }, { head: '状态', nowrap: true }],
      rows: [
        { cells: [{ value: pick('a', true) }, { value: h('a', { href: '#a' }, '登录接口在会话过期时返回 401') }, { value: '已验证' }] },
        { cells: [{ value: pick('b', false) }, { value: h('a', { href: '#b' }, '刷新令牌过期后要求重新登录') }, { value: '已验证' }] },
        { cells: [{ value: locked() }, { value: h('a', { href: '#c' }, '分页参数的上限') }, { value: '待验证' }] },
      ],
    })),
};
