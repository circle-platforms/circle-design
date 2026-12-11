// 活动记录, as the console writes it: who did what, one sentence a line, the time at the end of the line. The console's
// records are short and stand in a card of the detail pane, so they have no day headings and no leads. Text comes from
// the caller; this file holds no wording.
import { cx, h, type Attrs, type Child, type El } from '../../lib/markup.ts';

export interface FeedItem {
  /** The sentence: who, in which client, did what. */
  text: Child;
  /** What needs a second look, on a line of its own under the sentence. */
  detail?: Child;
  /** The time, at the end of the line. */
  time?: Child;
}

function present(child: Child): boolean {
  return child !== undefined && child !== null && child !== false && child !== '' && !(Array.isArray(child) && child.length === 0);
}

/** The records, newest first. compact: the detail pane's size. */
export function feed(p: { compact?: boolean; items: readonly FeedItem[]; attrs?: Attrs }): El {
  return h('div', { class: cx('ch-feed', p.compact && 'ch-feed--compact'), ...p.attrs },
    h('ol', { class: 'ch-feed-list' }, p.items.map((item) => h('li', { class: 'ch-feed-item' },
      h('div', { class: 'ch-feed-body' }, h('p', { class: 'ch-feed-text' }, item.text), present(item.detail) ? h('p', { class: 'ch-feed-detail' }, item.detail) : null),
      present(item.time) ? h('span', { class: 'ch-feed-time' }, item.time) : null))));
}
