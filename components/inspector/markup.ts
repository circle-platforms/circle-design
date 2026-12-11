// 详情栏, as the console writes it: the column that holds everything about the selected object, or the area's overview
// when nothing is selected. What goes inside is the page's; this file gives the column. Text comes from the caller.
import { classed, h, type Attrs, type Child, type El } from '../../lib/markup.ts';

export function inspector(p: { children: Child; attrs?: Attrs }): El {
  return h('div', { class: 'ch-inspector', ...p.attrs }, p.children);
}

function present(child: Child): boolean {
  return child !== undefined && child !== null && child !== false && child !== '' && !(Array.isArray(child) && child.length === 0);
}

/**
 * The column's head: what kind of thing it is (a tag) and its state, the tools at the end of that line, the title, and
 * a line of facts under it. kind is the tag's text; state, tools and facts come as the caller writes them.
 */
export function inspectorHead(p: { kind?: Child; state?: Child; tools?: Child; title: Child; titleAttrs?: Attrs; facts?: Child }): El {
  const top = present(p.kind) || present(p.state) || present(p.tools)
    ? h('div', { class: 'ch-inspector-top' },
      h('p', { class: 'ch-inspector-facts' }, present(p.kind) ? h('span', { class: 'ch-tag' }, p.kind) : null, present(p.state) ? p.state : null),
      present(p.tools) ? h('div', { class: 'ch-inspector-tools' }, p.tools) : null)
    : null;
  return h('div', { class: 'ch-inspector-head' }, top,
    h('h2', classed('ch-inspector-title', p.titleAttrs), p.title),
    present(p.facts) ? h('p', { class: 'ch-inspector-facts' }, p.facts) : null);
}

/** The actions at the foot of the column, under a line. */
export function inspectorFoot(p: { children: Child; attrs?: Attrs }): El {
  return h('footer', classed('ch-inspector-foot', p.attrs), p.children);
}
