// 控制台框架, as the console writes it: the navigation, the main area and, on a page that has one, the detail column. The
// frame answers to its own width (a container query on ch-app). Text comes from the caller; this file holds no wording.
import { cx, h, type Attrs, type Child, type El } from '../../lib/markup.ts';

export function appShell(p: {
  /** The area's colour class (area-knowledge, area-task, area-workflow), when the page belongs to one. */
  area?: string;
  /** The detail column is the page's subject: below 1180 px it takes the main area's place. */
  detail?: boolean;
  /** The navigation (nav.ch-nav). */
  nav: Child;
  /** What the main area holds. */
  main: Child;
  /** The main area's own attributes: its id for the skip link, tabindex for focus. */
  mainAttrs?: Attrs;
  /** A link to the main area, first in the page and shown only while it has focus: its words (the main area needs an
   *  id in mainAttrs). */
  skip?: string;
  /** The detail column: its name (详情 when an object is selected, 概况 otherwise) and what it holds (the inspector).
   *  heading: on a detail page, the page's title as its level-one heading for assistive technology, there only while the
   *  detail column stands in for the main area (below 1180 px), whose page head holds the visible title. */
  side?: { label: string; content: Child; heading?: Child };
  attrs?: Attrs;
}): El {
  const mainId = p.mainAttrs?.id;
  return h('div', { class: cx('ch-app', p.area, p.detail && p.side !== undefined && 'is-detail'), 'data-without-inspector': p.side === undefined ? true : undefined, ...p.attrs },
    p.skip === undefined || typeof mainId !== 'string' ? null : h('a', { class: 'ch-app-skip', href: `#${mainId}` }, p.skip),
    h('div', { class: 'ch-app-layout' },
      h('div', { class: 'ch-app-nav' }, p.nav),
      h('main', { class: 'ch-app-pane', ...p.mainAttrs }, p.main),
      p.side === undefined ? null : h('aside', { class: 'ch-app-side', 'aria-label': p.side.label },
        p.side.heading === undefined ? null : h('h1', { class: 'ch-visually-hidden ch-app-heading' }, p.side.heading),
        p.side.content)));
}

/**
 * A page nobody is signed in to (signing in, creating the first administrator, authorizing a client): no navigation, one
 * panel in the middle of the page's ground. The brand comes first, then the page's head, what the page holds (its forms
 * stack their fields and their button, each as wide as the panel) and, at the foot, the controls that end the page (the
 * theme switch). wide: for a page that holds a table or a command. bodyAttrs and attrs: the product's own.
 */
export function signInShell(p: { brand: Child; head?: Child; body: Child; bodyAttrs?: Attrs; foot?: Child; wide?: boolean; attrs?: Attrs }): El {
  return h('main', { class: cx('ch-app-signin', p.wide && 'ch-app-signin--wide'), ...p.attrs },
    p.brand,
    p.head ?? null,
    h('div', { class: 'ch-app-signin-body', ...p.bodyAttrs }, p.body),
    p.foot === undefined ? null : h('footer', { class: 'ch-app-signin-foot' }, p.foot));
}
