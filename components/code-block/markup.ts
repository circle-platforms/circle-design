// 代码块, as the console writes it: text a person copies as it is (a configuration entry, a command), in the plain form,
// one span per line so each keeps its spaces. A name above it when the caller gives one. wrap: a long line breaks to
// the block's width instead of scrolling, for a command read in full before it is run. Text comes from the caller.
import { classed, cx, h, type Attrs, type Child, type El } from '../../lib/markup.ts';

export function codeBlock(p: { code: string; name?: Child; plain?: boolean; wrap?: boolean; selectAll?: boolean; attrs?: Attrs }): El {
  const lines = p.code.replace(/\n$/, '').split('\n');
  return h('figure', classed(cx('ch-code', p.plain !== false && 'ch-code--plain', p.wrap && 'ch-code--wrap', p.selectAll && 'ch-code--select-all'), p.attrs),
    p.name == null ? null : h('figcaption', { class: 'ch-code-head' }, h('span', { class: 'ch-code-name' }, p.name)),
    // A newline between the lines keeps them in the text a reader or a copy gets; the lines are blocks, so it takes no room.
    h('pre', { class: 'ch-code-body' }, h('code', null, lines.map((line, i) => [i ? '\n' : null, h('span', { class: 'ch-code-line' }, line)]))));
}

/** The class of a code block, for products that write their own: figure > head (icon, name or language, tools), then
 *  pre > code > one line span a line. plain: no line numbers; wrap: long lines break instead of scrolling; selectAll: a
 *  click selects the whole code, for a command copied as one (the console's command dialogs). A block with no head may
 *  carry its tools directly: they sit in its top right corner. */
export function codeClass({ plain, wrap, selectAll }: { plain?: boolean; wrap?: boolean; selectAll?: boolean } = {}): string {
  return cx('ch-code', plain && 'ch-code--plain', wrap && 'ch-code--wrap', selectAll && 'ch-code--select-all');
}

export const CODE_PARTS = { head: 'ch-code-head', icon: 'ch-code-icon', name: 'ch-code-name', lang: 'ch-code-lang', tools: 'ch-code-tools', copy: 'ch-code-copy', body: 'ch-code-body', line: 'ch-code-line' } as const;

/** The classes of highlighted tokens: grey first, strings and numbers in the one quiet accent. */
export const CODE_TOKENS = { keyword: 'ch-code-kw', call: 'ch-code-fn', type: 'ch-code-ty', string: 'ch-code-str', number: 'ch-code-num', comment: 'ch-code-com', punctuation: 'ch-code-pun', key: 'ch-code-key', prompt: 'ch-code-pr' } as const;
