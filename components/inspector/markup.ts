// 详情栏, as the console writes it: the column that holds everything about the selected object, or the area's overview
// when nothing is selected. What goes inside is the page's; this file gives the column. Text comes from the caller.
import { h, type Attrs, type Child, type El } from '../../lib/markup.ts';

export function inspector(p: { children: Child; attrs?: Attrs }): El {
  return h('div', { class: 'ch-inspector', ...p.attrs }, p.children);
}
