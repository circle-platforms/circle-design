// 会话行. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a session's row: on the sessions page, as a row of the sidebar's list (nav: its link, state dot, more
 *  button and rename field), or as the console's session (hub). */
export function sessionClass({ nav, hub }: { nav?: boolean; hub?: boolean } = {}): string {
  return cx('ch-session', nav && 'ch-session--nav', hub && 'ch-session--hub');
}

/** The class of a list of sessions, for the sidebar (nav) or the console (hub). */
export function sessionListClass({ nav, hub }: { nav?: boolean; hub?: boolean } = {}): string {
  return cx('ch-session-list', nav && 'ch-session-list--nav', hub && 'ch-session-list--hub');
}

export const SESSION_PARTS = { actions: 'ch-session-actions', card: 'ch-session-card', chev: 'ch-session-chev', cols: 'ch-session-cols', dot: 'ch-session-dot', events: 'ch-session-events', icon: 'ch-session-icon', link: 'ch-session-link', list: 'ch-session-list', main: 'ch-session-main', meta: 'ch-session-meta', more: 'ch-session-more', pin: 'ch-session-pin', reason: 'ch-session-reason', rename: 'ch-session-rename', result: 'ch-session-result', tasks: 'ch-session-tasks', tasksToggle: 'ch-session-tasks-toggle', text: 'ch-session-text', title: 'ch-session-title', viewing: 'ch-session-viewing', when: 'ch-session-when', who: 'ch-session-who', why: 'ch-session-why' } as const;
