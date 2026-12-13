// 分享, the part of sharing a page without script can draw: who it is shared with, as a group of choices whose one that
// asks for a member opens the member field. Words come from the caller; this file holds no wording.
import { cx, h, icon, type Child, type El } from '../../lib/markup.ts';

// Lucide's user-plus and shield.
const PEOPLE = '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>';
const GROUP = '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>';

export interface ShareMode {
  value: string;
  /** The choice's words (指定成员, 全体管理员（当前 3 人）) and the line under them. */
  name: Child;
  desc?: Child;
  /** The choice that asks for a member: while it is checked the member field is open. */
  people?: boolean;
  checked?: boolean;
  /** Another icon; by default user-plus for the people choice, shield for the others. */
  icon?: Child;
}

/**
 * Who it is shared with, without script (ch-share-audience): a fieldset whose legend is the group's visible name (label,
 * 分享给), the radio choices (ch-share-modes) and the member field (people, the caller's field) that is open while the
 * choice marked people is checked, opening and closing in place. The radios submit with the form under name; the member
 * field stays in the form when closed, so it must not be required.
 */
export function shareAudience(p: { name: string; label: Child; modes: readonly ShareMode[]; people: Child }): El {
  return h('fieldset', { class: 'ch-share-audience' },
    h('legend', null, p.label),
    h('div', { class: 'ch-share-modes' }, p.modes.map((mode) => h('label', { class: cx('ch-share-mode', mode.people && 'ch-share-mode--people') },
      h('input', { type: 'radio', name: p.name, value: mode.value, checked: mode.checked || undefined }),
      h('span', { class: 'ch-share-mode-icon' }, mode.icon ?? icon(mode.people ? PEOPLE : GROUP, { size: 14 })),
      h('span', { class: 'ch-share-mode-text' },
        h('span', { class: 'ch-share-mode-name' }, mode.name),
        mode.desc === undefined ? null : h('span', { class: 'ch-share-mode-desc' }, mode.desc))))),
    h('div', { class: 'ch-share-people-wrap' }, h('div', { class: 'ch-share-people-inner' }, p.people)));
}
