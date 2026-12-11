// 控制台的“分享给”，由 markup.ts 生成，不用脚本：选“指定成员”时成员用户名的框展开，选“全体管理员”时收起。
import { h } from '../../lib/markup.ts';
import { button } from '../button/markup.ts';
import { field } from '../text-field/markup.ts';
import { shareAudience } from './markup.ts';

export const cases = {
  audience: () => h('form', { class: 'ch-share', action: '#' },
    h('p', { class: 'ch-share-what' }, h('b', null, '接口规范'), '（含全部子文件夹）· 只读'),
    shareAudience({
      name: 'audience', label: '分享给',
      modes: [
        { value: 'member', name: '指定成员', desc: '精确输入成员用户名，不提供成员列表浏览', people: true, checked: true },
        { value: 'administrators', name: '全体管理员（当前 3 人）', desc: '包含以后新增的管理员；停用或降为成员后不再可读' },
      ],
      people: field({ label: '成员用户名', control: h('input', { name: 'member', value: '赵六', autocomplete: 'off', maxlength: '300' }) }),
    }),
    h('div', { class: 'ch-share-check-foot' }, h('span', { class: 'ch-share-note' }, '预检不写入任何内容'), button({ type: 'submit', size: 'sm', name: 'preview_grant', value: '1', children: '预检分享' }))),
};
