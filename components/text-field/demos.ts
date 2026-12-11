// 控制台写出的字段，由 markup.ts 生成：整个字段是一个 label，名字在上，控件在凹槽里；多行文本框按 rows 定高矮。
import { h } from '../../lib/markup.ts';
import { field, selectBox } from './markup.ts';

export const cases = {
  console: () => [
    field({ label: '名称', control: h('input', { name: 'name', placeholder: '例如 工单系统', required: true }) }),
    field({ label: '单位', control: selectBox({ select: h('select', { name: 'unit' }, h('option', null, 'MB'), h('option', { selected: true }, 'GB')) }) }),
    field({ label: '访问地址', control: h('textarea', { name: 'origins', rows: '2', placeholder: 'https://plm.example.com' }) }),
    field({ label: '陈述', control: h('textarea', { name: 'statement', rows: '4' }) }),
    field({ label: '容量数值', control: h('input', { name: 'amount', value: 'abc', 'aria-invalid': 'true' }), error: h('span', { class: 'ch-field-error' }, '请填写数字。') }),
  ],
  // 不用脚本的下拉选择：原生 select 放在凹槽里，箭头是图标；字段遇到已经带框的选择不再套一层框。
  selects: () => [
    field({ label: '类型', control: selectBox({ select: h('select', { name: 'kind' }, h('option', { value: 'definition' }, '定义'), h('option', { value: 'behaviour' }, '行为'), h('option', { value: 'observation', selected: true }, '观察')) }) }),
    field({ label: '分享给', control: selectBox({ select: h('select', { name: 'audience', disabled: true }, h('option', null, '全体管理员（当前 3 人）')) }) }),
    selectBox({ size: 'sm', select: h('select', { name: 'tool', 'aria-label': '工具' }, h('option', { value: '' }, '全部工具'), h('option', { value: 'query' }, '查询工作流')) }),
  ],
};
