// 列表行, as the console writes it: a list whose rows each carry a title (a link when the row leads somewhere, and then
// the link covers the row), a line of facts, and the state and the time at the end. Text comes from the caller; this
// file holds no wording.
import { cx, h, icon, type Attrs, type Child, type El } from '../../lib/markup.ts';

export interface ListRowItem {
  /** What the row is about. A link when href is given; the link then covers the whole row. */
  title: Child;
  href?: string;
  /** Before the title, on its line: a status dot, an icon. */
  lead?: Child;
  /** The facts under the title, one element each. */
  facts?: readonly Child[];
  /** At the end: the state. */
  state?: Child;
  /** Under the state: what is still owed ("2 项未决"). */
  owed?: Child;
  /** Last at the end: the time. */
  time?: Child;
  /** The row the page is about (open in the detail pane, or the page's own): tinted, its title link aria-current. */
  selected?: boolean;
  id?: string;
  /** A product's own attributes on the row (data-*). */
  attrs?: Attrs;
}

/**
 * The inside of a row, for a product that puts a row into an element of its own (a disclosure's summary): the lead, the
 * title with its facts, the end. listRow() is these inside an li.
 */
export function rowParts(p: ListRowItem): Child[] {
  const title = p.href === undefined
    ? h('span', { class: 'ch-row-title' }, p.title)
    : h('a', { class: 'ch-row-title', href: p.href, 'aria-current': p.selected ? 'true' : undefined }, p.title);
  const facts = p.facts?.filter(present) ?? [];
  const state = present(p.state) || present(p.owed)
    ? h('div', { class: 'ch-row-state' }, p.state, present(p.owed) ? h('span', { class: 'ch-row-owed' }, p.owed) : null)
    : null;
  return [
    p.lead === undefined ? null : h('span', { class: 'ch-row-lead' }, p.lead),
    h('div', { class: 'ch-row-body' }, title, facts.length ? h('div', { class: 'ch-row-meta' }, facts.map((fact) => h('span', null, fact))) : null),
    state || present(p.time) ? h('div', { class: 'ch-row-side' }, state, present(p.time) ? h('span', { class: 'ch-row-time' }, p.time) : null) : null,
  ];
}

function present(child: Child): boolean {
  return child !== undefined && child !== null && child !== false && child !== '' && !(Array.isArray(child) && child.length === 0);
}

export function listRow(p: ListRowItem): El {
  return h('li', { class: cx('ch-row', p.selected && 'is-selected'), id: p.id, ...p.attrs }, rowParts(p));
}

// Lucide's chevron-right.
const CHEVRON_RIGHT = '<path d="m9 18 6-6-6-6"/>';

/** The arrow after the title of a row that opens (ch-row-chev): it turns down while a foldRow() is open. A row that opens
 *  on another page (a link to the same row, open) can end its title with it too. */
export function rowChev(): El {
  return icon(CHEVRON_RIGHT, { size: 14, className: 'ch-row-chev' });
}

/**
 * A row whose more opens in place under it, without script (a crash and what it was doing): the row is the summary of a
 * details element (ch-row-fold), its parts as listRow() writes them with the arrow after the title, and more is what
 * opens, lined up with the title. The title is text, not a link: the whole row opens and closes. open: open from the
 * start (the row the address is about).
 */
export function foldRow(p: Omit<ListRowItem, 'href'> & { more: Child; open?: boolean }): El {
  return h('li', { class: cx('ch-row', p.selected && 'is-selected'), id: p.id, ...p.attrs },
    h('details', { class: 'ch-row-fold', open: p.open || undefined },
      h('summary', null, rowParts({ ...p, href: undefined, title: [p.title, rowChev()] })),
      h('div', { class: 'ch-row-more' }, p.more)));
}

/**
 * A list of rows. lined: hairlines between the rows instead of gaps, for a long list or a list that fills a card. wrap: a
 * long title wraps onto more lines instead of being cut off with an ellipsis (the console's titles are never cut). flush:
 * the list is the whole body of a card (the card's flush body): its rows reach the card's edges, their text at the
 * card's inset, lined up with the card's title.
 */
export function list(p: { label?: string; lined?: boolean; wrap?: boolean; flush?: boolean; className?: string; id?: string; children: Child }): El {
  return h('ul', { class: cx('ch-list', p.lined && 'ch-list--lined', p.wrap && 'ch-list--wrap', p.flush && 'ch-list--flush', p.className), id: p.id, 'aria-label': p.label }, p.children);
}

/** The class of a list for products that write their own rows. lined: hairlines between rows; wrap: titles wrap; dense:
 *  one line a row; flush: the whole body of a card, the rows at the card's inset; lines: short lines rather than rows
 *  (li elements holding a sentence, a time at the end), small secondary words 10 px apart; plain: neither rows nor lines,
 *  no marker and no indent, the items in the words around them. */
export function listClass({ lined, wrap, dense, flush, lines, plain }: { lined?: boolean; wrap?: boolean; dense?: boolean; flush?: boolean; lines?: boolean; plain?: boolean } = {}): string {
  return cx('ch-list', lined && 'ch-list--lined', wrap && 'ch-list--wrap', dense && 'ch-list--dense', flush && 'ch-list--flush', lines && 'ch-list--lines', plain && 'ch-list--plain');
}

/** The class of a row. selected: the row the page is about. */
export function rowClass({ selected }: { selected?: boolean } = {}): string {
  return cx('ch-row', selected && 'is-selected');
}

/** The classes of a row's parts: the lead, the body with its title (a link, a button or text; under, at the title's start: what the thing belongs
 *  to, quiet) and facts, the end with
 *  the state, what is owed, the time and the actions that take the time's place on hover; for a row that opens in
 *  place, its details, the arrow and what opens. */
export const ROW_PARTS = { lead: 'ch-row-lead', check: 'ch-row-check', body: 'ch-row-body', title: 'ch-row-title', under: 'ch-row-under', meta: 'ch-row-meta', side: 'ch-row-side', state: 'ch-row-state', owed: 'ch-row-owed', swap: 'ch-row-swap', time: 'ch-row-time', actions: 'ch-row-actions', shown: 'ch-row-actions--shown', fold: 'ch-row-fold', chev: 'ch-row-chev', more: 'ch-row-more', moreText: 'ch-row-more-text' } as const;
