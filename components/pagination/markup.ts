// 分页. Words come from the caller; this file holds no wording.
import { h, icon, type Child, type El } from '../../lib/markup.ts';
import { linkButton } from '../button/markup.ts';

/** Lucide chevron-left and chevron-right: before the step back, after the step on. */
const CHEVRON_LEFT = '<path d="m15 18-6-6 6-6"/>';
const CHEVRON_RIGHT = '<path d="m9 18 6-6-6-6"/>';

/** The class of a pager, for products that write their own element. */
export function pagerClass(): string {
  return 'ch-pager';
}

/** A step to another page: where it goes and its words. */
export interface PagerStep { href: string; label: Child }

/**
 * Paging as the console writes it, for a list read by cursor that knows only whether there is more: a nav named by label,
 * what this page shows (info), then the step back and the step on, each a small secondary link button with its chevron,
 * before the words going back and after them going on. A step that does not exist is left out, and the row of steps
 * with them when neither does.
 */
export function pager(p: { label: string; info?: Child; previous?: PagerStep; next?: PagerStep }): El {
  const step = (to: PagerStep, chevron: El, after: boolean) => linkButton({ href: to.href, variant: 'secondary', size: 'sm', children: after ? [to.label, chevron] : [chevron, to.label] });
  return h('nav', { class: pagerClass(), 'aria-label': p.label },
    p.info === undefined ? null : h('span', { class: 'ch-pager-info' }, p.info),
    p.previous === undefined && p.next === undefined ? null : h('div', { class: 'ch-pager-pages' },
      p.previous === undefined ? null : step(p.previous, icon(CHEVRON_LEFT, { size: 14 }), false),
      p.next === undefined ? null : step(p.next, icon(CHEVRON_RIGHT, { size: 14 }), true)));
}
