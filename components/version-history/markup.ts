// 版本记录, as the console writes it: the versions from the newest down, the way to earlier ones and, without script, the
// form that compares two of them. Words come from the caller; this file holds no wording.
import { cx, h, icon, type Child, type El } from '../../lib/markup.ts';
import { btnClass } from '../button/markup.ts';
import { selectBox } from '../text-field/markup.ts';

export interface VersionItem {
  /** What the version is (知识版本 4 · 今天 10:24 · 修订知识条目); a link to it when href is given. */
  what: Child;
  href?: string;
  /** Beside it: its state (a badge). */
  state?: Child;
  /** Under it: who recorded it, with which client, when. */
  who: Child;
  /** The current version: a solid dot. */
  current?: boolean;
}

export interface VersionOption { value: string; label: Child; selected?: boolean }

/**
 * A version history without pick boxes (ch-versions--plain): each version a dot on the rail, what it is and who recorded
 * it, the newest first; then the link to the earlier ones and what compares two versions (versionCompare()).
 */
export function versionHistory(p: { label: string; items: readonly VersionItem[]; older?: { href: string; label: Child }; compare?: Child }): El {
  return h('div', { class: 'ch-versions ch-versions--plain' },
    h('ol', { class: 'ch-versions-list', 'aria-label': p.label }, p.items.map((item) => h('li', { class: cx('ch-versions-item', item.current && 'is-current') },
      h('span', { class: 'ch-versions-rail', 'aria-hidden': 'true' }, h('span', { class: 'ch-versions-dot' })),
      h('div', { class: 'ch-versions-body' },
        h('div', { class: 'ch-versions-head' },
          item.href === undefined ? h('span', { class: 'ch-versions-what' }, item.what) : h('a', { class: 'ch-versions-what', href: item.href }, item.what),
          item.state),
        h('span', { class: 'ch-versions-who' }, item.who))))),
    p.older === undefined ? null : h('a', { class: 'ch-versions-older', href: p.older.href }, p.older.label),
    p.compare);
}

// Lucide's git-compare.
const COMPARE = '<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/><path d="M11 18H8a2 2 0 0 1-2-2V9"/>';

/**
 * Comparing two versions without script: a GET form (ch-versions-form) with the address's own fields (hidden), from and
 * to as two selects in the input box, each named by its words beside it, and the button that compares them; the
 * comparison is the page the form goes to. label: the form's name for assistive technology.
 */
export function versionCompare(p: {
  action: string;
  label?: string;
  hidden?: Readonly<Record<string, string>>;
  from: { label: Child; name: string; options: readonly VersionOption[] };
  to: { label: Child; name: string; options: readonly VersionOption[] };
  submit: Child;
}): El {
  const pick = (side: { label: Child; name: string; options: readonly VersionOption[] }) => h('label', { class: 'ch-versions-field' }, side.label,
    selectBox({ size: 'sm', select: h('select', { name: side.name }, side.options.map((option) => h('option', { value: option.value, selected: option.selected || undefined }, option.label))) }));
  return h('form', { class: 'ch-versions-form', method: 'get', action: p.action, 'aria-label': p.label },
    Object.entries(p.hidden ?? {}).map(([name, value]) => h('input', { type: 'hidden', name, value })),
    pick(p.from),
    pick(p.to),
    h('button', { type: 'submit', class: btnClass({ size: 'sm' }) }, icon(COMPARE, { size: 14 }), p.submit));
}

/** The class of a version history for products that write their own elements: plain has no pick boxes (an entry's own
 *  versions, or the workbench's list of changes, where each change is a button that opens its content). */
export function versionsClass({ plain }: { plain?: boolean } = {}): string {
  return cx('ch-versions', plain && 'ch-versions--plain');
}

/** A version history's parts: the list, one change with its rail and dot (is-current for the newest), the words (a
 *  button in the workbench), their head with what changed and who or which title, and the line saying earlier changes
 *  are left out. */
export const VERSIONS_PARTS = { list: 'ch-versions-list', item: 'ch-versions-item', rail: 'ch-versions-rail', dot: 'ch-versions-dot', body: 'ch-versions-body', head: 'ch-versions-head', what: 'ch-versions-what', who: 'ch-versions-who', note: 'ch-versions-note', omitted: 'ch-versions-omitted' } as const;
