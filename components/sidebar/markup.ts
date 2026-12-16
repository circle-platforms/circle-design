// 控制台导航, as the console writes it: the brand with the menu that opens the navigation on a narrow screen (a checkbox
// and its label, so it opens without a script), the search field, the places in named groups, the spaces of the current
// place with their folders, and who is signed in. Text comes from the caller; this file holds no wording.
import { cx, h, icon, type Attrs, type Child, type El } from '../../lib/markup.ts';

/** Lucide menu and search. */
const MENU = '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>';
const SEARCH = '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>';

export interface NavPlace {
  href: string;
  label: Child;
  /** The place's line icon (an svg.ch-i). */
  icon: Child;
  /** The area's colour class of a place that has one (area-knowledge, area-task, area-workflow). */
  area?: string;
  current?: boolean;
  /** Under the current place: its spaces (navSub()). */
  sub?: Child;
  attrs?: Attrs;
}
export interface NavGroup { label: Child; places: readonly NavPlace[] }

/** The hub's mark: a core, a ring and four satellites. */
export function hubMark(size = 22): El {
  return h('svg', { class: 'ch-hubmark', width: size, height: size, viewBox: '0 0 64 64', 'aria-hidden': 'true', focusable: 'false' },
    h('circle', { class: 'o', cx: 32, cy: 32, r: 20 }), h('circle', { class: 'k', cx: 32, cy: 32, r: 8 }),
    h('g', { class: 'sats' }, h('circle', { class: 's1', cx: 32, cy: 12, r: 6.5 }), h('circle', { class: 's2', cx: 52, cy: 32, r: 6.5 }), h('circle', { class: 's3', cx: 32, cy: 52, r: 6.5 }), h('circle', { class: 's4', cx: 12, cy: 32, r: 6.5 })));
}

export function navigation(p: {
  /** The navigation's name (主导航). */
  label: string;
  /** The narrow screen's menu: the checkbox's id, its name (展开导航), the id of what it opens. */
  menu: { id: string; label: string; controls: string };
  brand: { href?: string; word: Child; mark?: Child };
  search: { action: string; label: string; placeholder?: string; id?: string; shortcut?: Child };
  groups: readonly NavGroup[];
  /** Who is signed in: the avatar's letters, the name, the role, and the way out (a form with its button). href: the account's own page, with what it is called. */
  me?: { initials: Child; name: Child; role: Child; nameAttrs?: Attrs; href?: string; title?: string; out: Child };
}): El {
  const brand = h(p.brand.href === undefined ? 'span' : 'a', { class: 'ch-nav-brand', href: p.brand.href }, p.brand.mark ?? hubMark(22), h('span', { class: 'ch-nav-word' }, p.brand.word));
  return h('nav', { class: 'ch-nav', 'aria-label': p.label },
    h('input', { class: 'ch-nav-toggle ch-visually-hidden', type: 'checkbox', id: p.menu.id, 'aria-controls': p.menu.controls, 'aria-label': p.menu.label }),
    h('div', { class: 'ch-nav-head' }, brand,
      h('label', { class: 'ch-icon-btn ch-icon-btn--sm ch-nav-menu', for: p.menu.id, title: p.menu.label, 'aria-hidden': 'true' }, icon(MENU, { size: 16 }))),
    h('form', { class: 'ch-nav-find', role: 'search', method: 'get', action: p.search.action },
      h('label', { class: 'ch-input ch-search' }, icon(SEARCH, { size: 16 }),
        h('input', { id: p.search.id, type: 'search', name: 'q', maxlength: 100, placeholder: p.search.placeholder, 'aria-label': p.search.label }),
        p.search.shortcut === undefined ? null : h('kbd', { class: 'ch-kbd ch-kbd--sm', 'aria-hidden': 'true' }, p.search.shortcut))),
    h('div', { class: 'ch-nav-scroll', id: p.menu.controls },
      h('div', { class: 'ch-nav-list' }, p.groups.map((group) => [
        h('div', { class: 'ch-nav-label' }, group.label),
        group.places.map((place) => [
          h('a', { class: cx('ch-nav-item', place.area), href: place.href, 'aria-current': place.current ? 'page' : undefined, ...place.attrs }, place.icon, h('span', { class: 'ch-nav-text' }, place.label)),
          place.current ? place.sub : null,
        ]),
      ]))),
    p.me === undefined ? null : h('div', { class: 'ch-nav-foot' },
      h('span', { class: 'ch-avatar ch-avatar--sm', 'aria-hidden': 'true' }, p.me.initials),
      h(p.me.href === undefined ? 'span' : 'a', { class: 'ch-nav-me', href: p.me.href, title: p.me.title }, h('span', { class: 'ch-nav-name', ...p.me.nameAttrs }, p.me.name), h('small', null, p.me.role)),
      p.me.out));
}

export interface NavSpace {
  href: string;
  label: Child;
  /** How many things the space holds. */
  count?: Child;
  current?: boolean;
  /** Under the current space: its folders (navTree()). */
  tree?: Child;
}

/**
 * The spaces of the current place, each with its count; the current one lists its folders. A space stands between the
 * name and the count: the row lays them apart anyway, and copied or read the words do not run into the number.
 */
export function navSub(p: { label: string; spaces: readonly NavSpace[] }): El {
  return h('div', { class: 'ch-nav-sub', role: 'group', 'aria-label': p.label }, p.spaces.map((space) => [
    h('a', { class: 'ch-nav-subitem', href: space.href, 'aria-current': space.current ? 'page' : undefined }, h('span', { class: 'ch-nav-text' }, space.label), space.count === undefined ? null : [' ', h('span', { class: 'ch-nav-count' }, space.count)]),
    space.current && space.tree !== undefined ? h('div', { class: 'ch-nav-tree' }, space.tree) : null,
  ]));
}

export interface NavFolder {
  /** A folder (a link), or the name of whoever shared the folders inside (a label, when there is no href). */
  label: Child;
  href?: string;
  current?: boolean;
  /** The full name, shown on hover where the line is cut. */
  title?: string;
  folders?: readonly NavFolder[];
}

/** Folders as a list with the folders inside a folder as a list inside its item: every folder is always shown. */
export function navTree(folders: readonly NavFolder[]): El | null {
  if (folders.length === 0) return null;
  return h('ul', { class: 'ch-nav-folders' }, folders.map((folder) => h('li', null,
    folder.href === undefined
      ? h('span', { class: 'ch-nav-owner' }, folder.label)
      : h('a', { class: 'ch-nav-subitem', href: folder.href, title: folder.title, 'aria-current': folder.current ? 'page' : undefined }, folder.label),
    navTree(folder.folders ?? []))));
}
