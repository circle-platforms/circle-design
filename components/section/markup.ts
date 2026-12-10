// 分区. Titles, counts, texts and actions come from the caller; this file holds no wording.
import { cx, h, type Attrs, type Child, type El } from '../../lib/markup.ts';

export interface SectionHead {
  /** The section's name, with its hint when it has one. */
  title: Child;
  /** How many there are: printed right after the title in small figures, and read with it. */
  count?: Child;
  /** At most two quiet actions at the right; they wrap under the title when there is no room. */
  actions?: Child;
  /** The 12-pixel label of the detail pane and of dialogs instead of the main area's 15-pixel title. */
  label?: boolean;
  /** The heading's level: it follows the page's outline, never the size. */
  level?: 2 | 3 | 4;
  /** The heading's id; the section is then named by it (aria-labelledby). */
  id?: string;
}

/**
 * A section's heading line: the title (or label) with its count, the actions at the right. A space stands before the count,
 * so the heading reads (and copies) as “来源 1”, not “来源1”; the flex line does not draw it.
 */
export function sectionHead({ title, count, actions, label = false, level = 2, id }: SectionHead): El {
  return h('div', { class: 'ch-section-head' },
    h(`h${level}`, { class: label ? 'ch-section-label' : 'ch-section-title', id }, title, count === undefined || count === null ? null : [' ', h('span', { class: 'ch-section-count' }, count)]),
    actions === undefined || actions === null ? null : h('div', { class: 'ch-section-actions' }, actions));
}

/**
 * A part of a page: its heading line, a line of text under it, then its content. block sets it on its own ground (a
 * group of settings, a result card); attrs carry the caller's data attributes.
 */
export function section({ head, text, block = false, attrs, children }: { head?: SectionHead; text?: Child; block?: boolean; attrs?: Attrs; children?: Child }): El {
  return h('section', { class: cx('ch-section', block && 'ch-section--block'), ...attrs, 'aria-labelledby': head?.id },
    head === undefined ? null : sectionHead(head),
    text === undefined || text === null ? null : h('p', { class: 'ch-section-text' }, text),
    children);
}
