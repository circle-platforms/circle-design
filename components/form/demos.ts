// 控制台的条目编辑器，由 markup.ts 生成，不用脚本：字段一行两个，陈述和来源占一整行，不常填的一区收起，操作行留在底部。
import { h } from '../../lib/markup.ts';
import { field, selectBox } from '../text-field/markup.ts';
import { formFold, formGrid, formWide } from './markup.ts';

const textarea = (name: string, rows: string, placeholder?: string) => h('textarea', { name, rows, placeholder });

export const cases = {
  editor: () => h('form', { class: 'g-form-plain', action: '#' },
    formGrid({ children: [
      formWide(field({ label: '陈述', control: h('textarea', { name: 'statement', rows: '4', required: true }, '会话过期后调用登录接口返回 401') })),
      field({ label: '类型', control: selectBox({ select: h('select', { name: 'kind' }, h('option', { value: 'definition' }, '定义'), h('option', { value: 'behaviour', selected: true }, '行为'), h('option', { value: 'observation' }, '观察')) }) }),
      field({ label: '文件夹路径', control: h('input', { name: 'path', value: '/接口规范/认证', required: true }) }),
      formFold({ title: '结构化数据与适用条件', hint: '都可以留空', children: formGrid({ children: [
        field({ label: '结构化数据', control: textarea('data', '2', '{}') }),
        field({ label: '适用条件', control: textarea('applicability', '2', '留空表示未声明') }),
      ] }) }),
      formWide(field({ label: '来源引用 1', control: h('input', { name: 'ground_0' }) })),
      formFold({ title: '更多来源与逐字引文', open: true, children: formGrid({ children: [
        field({ label: '来源引用 2', control: h('input', { name: 'ground_1', value: '错误码对照表.xlsx · 第 12–14 行' }) }),
        field({ label: '逐字引文 2', control: textarea('quotation_1', '2') }),
      ] }) }),
    ] }),
    h('div', { class: 'ch-form-actions' }, h('a', { class: 'ch-btn ch-btn--secondary', href: '#' }, '取消并返回'), h('button', { type: 'button', class: 'ch-btn ch-btn--primary' }, '保存条目'))),
};
