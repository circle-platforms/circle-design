// 页头. The title, facts, state and actions come from the caller; this file holds no wording.
import { h, icon, type Child, type El } from '../../lib/markup.ts';

/**
 * The top of a console page: where it is (crumbs(), on detail pages), the title as the page's only h1, one line of facts,
 * then what the page is doing now, and the actions at the right on the title block's bottom edge. Each fact is one child;
 * the style sheet draws the " · " between them, so a fact never writes its own. factsId names the facts line for a script
 * that updates it. state goes after the facts as it is: status badges in a .ch-page-head-state, or a live status line.
 */
export function pageHead({ crumbs, title, facts, factsId, state, actions }: {
  crumbs?: Child;
  title: Child;
  facts?: readonly Child[];
  factsId?: string;
  state?: Child;
  actions?: Child;
}): El {
  return h('header', { class: 'ch-page-head' },
    crumbs,
    h('div', { class: 'ch-page-head-top' },
      h('div', { class: 'ch-page-head-main' },
        h('h1', { class: 'ch-page-head-title' }, title),
        facts === undefined ? null : h('p', { class: 'ch-page-head-facts', id: factsId }, facts.map((fact) => h('span', null, fact))),
        state),
      actions === undefined ? null : h('div', { class: 'ch-page-head-actions' }, actions)));
}

/**
 * The head of a console page that is a way in (the overview): one centred column with, from the top, a link above the
 * title (lead), the title, the page's search (a form holding a large search field), and the states under it.
 */
export function heroHead({ lead, title, search, state }: { lead?: Child; title: Child; search?: Child; state?: Child }): El {
  return h('header', { class: 'ch-page-head ch-page-head--hero' },
    lead,
    h('h1', { class: 'ch-page-head-title' }, title),
    search,
    state === undefined ? null : h('div', { class: 'ch-page-head-state' }, state));
}

/** Back to the list a detail page was opened from: a quiet link led by a chevron (Lucide chevron-left). */
export function backLink({ href, label }: { href: string; label: Child }): El {
  return h('a', { class: 'ch-page-head-back', href }, icon('<path d="m15 18-6-6 6-6"/>', { size: 14 }), label);
}

/** The class of a page header for products that write their own elements. */
export function pageHeadClass(): string {
  return 'ch-page-head';
}

/** A page header's parts: the top line, its main column with the title and the facts (one element each; the style draws
 *  the " · "), the states, the actions at the right, and the way back (a link, or a button where the product moves back
 *  itself, as the workbench's knowledge page does to all folders and from the detail to the list). */
export const PAGE_HEAD_PARTS = { top: 'ch-page-head-top', main: 'ch-page-head-main', title: 'ch-page-head-title', facts: 'ch-page-head-facts', state: 'ch-page-head-state', actions: 'ch-page-head-actions', back: 'ch-page-head-back' } as const;
