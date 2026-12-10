// 控制台写出的字段，由 markup.ts 生成：整个字段是一个 label，名字在上，控件在凹槽里；多行文本框按 rows 定高矮。
import { h } from '../../lib/markup.ts';
import { field } from './markup.ts';

export const cases = {
  console: () => [
    field({ label: '名称', control: h('input', { name: 'name', placeholder: '例如 工单系统', required: true }) }),
    field({ label: '单位', control: h('select', { name: 'unit' }, h('option', null, 'MB'), h('option', { selected: true }, 'GB')) }),
    field({ label: '访问地址', control: h('textarea', { name: 'origins', rows: '2', placeholder: 'https://plm.example.com' }) }),
    field({ label: '陈述', control: h('textarea', { name: 'statement', rows: '4' }) }),
    field({ label: '容量数值', control: h('input', { name: 'amount', value: 'abc', 'aria-invalid': 'true' }), error: h('span', { class: 'ch-field-error' }, '请填写数字。') }),
  ],
};
