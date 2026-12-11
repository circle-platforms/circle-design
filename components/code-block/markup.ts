// 代码块, as the console writes it: text a person copies as it is (a configuration entry, a command), in the plain form,
// one span per line so each keeps its spaces. A name above it when the caller gives one. wrap: a long line breaks to
// the block's width instead of scrolling, for a command read in full before it is run. Text comes from the caller.
import { classed, cx, h, type Attrs, type Child, type El } from '../../lib/markup.ts';

export function codeBlock(p: { code: string; name?: Child; plain?: boolean; wrap?: boolean; attrs?: Attrs }): El {
  const lines = p.code.replace(/\n$/, '').split('\n');
  return h('figure', classed(cx('ch-code', p.plain !== false && 'ch-code--plain', p.wrap && 'ch-code--wrap'), p.attrs),
    p.name == null ? null : h('figcaption', { class: 'ch-code-head' }, h('span', { class: 'ch-code-name' }, p.name)),
    // A newline between the lines keeps them in the text a reader or a copy gets; the lines are blocks, so it takes no room.
    h('pre', { class: 'ch-code-body' }, h('code', null, lines.map((line, i) => [i ? '\n' : null, h('span', { class: 'ch-code-line' }, line)]))));
}
