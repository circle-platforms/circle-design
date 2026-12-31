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

/** The class of a section, for products that write their own element. block: on its own ground. */
export function sectionClass({ block }: { block?: boolean } = {}): string {
  return cx('ch-section', block && 'ch-section--block');
}

/** The class of a column of sections. panel: the closer spacing of a detail pane; page: the whole page as one centred
 *  column; columns: sections side by side, three to a row. */
export function sectionsClass({ panel, page, columns }: { panel?: boolean; page?: boolean; columns?: boolean } = {}): string {
  return cx('ch-sections', panel && 'ch-sections--panel', page && 'ch-sections--page', columns && 'ch-sections--columns');
}

/** A section's parts: its head (a title or a label, a count, actions, a link), its text, and a list of items with a
 *  hairline above each, every item a head (its title, and a quiet time or state at the end) over what it holds, the buttons it
 *  offers in a row under its head (itemActions). */
export const SECTION_PARTS = { head: 'ch-section-head', title: 'ch-section-title', label: 'ch-section-label', count: 'ch-section-count', actions: 'ch-section-actions', link: 'ch-section-link', text: 'ch-section-text', items: 'ch-section-items', item: 'ch-section-item', itemHead: 'ch-section-item-head', itemTitle: 'ch-section-item-title', itemMeta: 'ch-section-item-meta', itemActions: 'ch-section-item-actions' } as const;

/** The class of a settings row (name and hint at the start, control at the end) and its parts. */
export function settingClass(): string {
  return 'ch-setting';
}

export const SETTING_PARTS = { text: 'ch-setting-text', hint: 'ch-setting-hint', control: 'ch-setting-control' } as const;
