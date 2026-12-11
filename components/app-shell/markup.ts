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
  /** The detail column: its name (详情 when an object is selected, 概况 otherwise) and what it holds (the inspector). */
  side?: { label: string; content: Child };
  attrs?: Attrs;
}): El {
  return h('div', { class: cx('ch-app', p.area, p.detail && p.side !== undefined && 'is-detail'), 'data-without-inspector': p.side === undefined ? true : undefined, ...p.attrs },
    h('div', { class: 'ch-app-layout' },
      h('div', { class: 'ch-app-nav' }, p.nav),
      h('main', { class: 'ch-app-pane', ...p.mainAttrs }, p.main),
      p.side === undefined ? null : h('aside', { class: 'ch-app-side', 'aria-label': p.side.label }, p.side.content)));
}
