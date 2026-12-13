// 实时更新. Words come from the caller; this file holds no wording.
import { h, type Child, type El } from '../../lib/markup.ts';

/** The class of a live indicator, for products that write their own element; its state goes in data-state (live,
 *  paused, reconnecting, offline). */
export function liveClass(): string {
  return 'ch-live';
}

/**
 * The live indicator of a page that never pauses (the console): written hidden in its live state, as a status. The page's
 * script shows it only while the connection is down, setting data-state="reconnecting" and writing into the empty time
 * the moment of the last update the page took, to the minute. word and sep are the reconnecting state's words and the
 * separator before the time; id is what the script finds it by. It has no button: such a page cannot pause, and it keeps
 * reconnecting.
 */
export function liveIndicator(p: { id?: string; word: Child; sep: Child }): El {
  return h('span', { class: liveClass(), id: p.id, 'data-state': 'live', role: 'status', hidden: true },
    h('span', { class: 'ch-live-dot', 'aria-hidden': 'true' }),
    h('span', { class: 'ch-live-text' }, h('span', { class: 'ch-live-word' }, p.word), h('span', { class: 'ch-live-sep' }, p.sep), h('time', { class: 'ch-live-time' })));
}
