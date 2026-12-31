// 卡片. Words come from the caller; this file holds no wording.
import { cx, h, type Child, type El } from '../../lib/markup.ts';
import { BASE } from '../../lib/base.ts';

/** The class of a card: a bordered surface with a head line, a body and an optional foot. split: two halves side by
 *  side with a line between them, one above the other in a narrow frame (a task's result beside what it still needs). */
export function cardClass({ split }: { split?: boolean } = {}): string {
  return cx('ch-card', split && 'ch-card-split');
}

/** A card's parts: the head with the mark (a connection card's tile), the titles block (the name with a line under it),
 *  the title, the meta line and the tail at the head's end; the body, stacked for a connection card; the foot and a note;
 *  checks, the list of what a connection lets Circle do, a check before each line; owed, the list of what is still
 *  owed (a split card's second half), each line led by its count (owedCount). boardSide is a column of cards 16 px apart:
 *  a board's narrower column, or on its own a stack of cards outside a board. */
export const CARD_PARTS = { head: 'ch-card-head', mark: 'ch-card-mark', titles: 'ch-card-titles', title: 'ch-card-title', meta: 'ch-card-meta', tail: 'ch-card-tail', body: 'ch-card-body', stack: 'ch-card-body--stack', foot: 'ch-card-foot', note: 'ch-card-note', checks: 'ch-card-checks', owed: 'ch-card-owed', owedCount: 'ch-card-owed-count', boardSide: 'ch-board-side' } as const;

/** The class of a page's summary row: its tiles (tile()) four to a row, two in a narrow frame. pair: cards that hold a
 *  figure and its chart, two to a row (the last of an odd number takes the row), one in a narrow frame. */
export function tilesClass({ pair }: { pair?: boolean } = {}): string {
  return cx('ch-tiles', pair && 'ch-tiles--pair');
}

/** The class of a board: a page's main column beside a narrower column of cards, one above the other in a narrow frame. */
export function boardClass(): string {
  return 'ch-board';
}

/**
 * A card as the console writes it: a section with its head when one is given (the title as an h2, built by the caller,
 * so it may carry a tooltip; the meta after it as a note, ch-meta; the tail at the head's end), the body, and the foot
 * when one is given. A part of the head is left out only when it is not given. flush: the body reaches the card's edges
 * (data-flush), for a table or a list written flush, or an empty state written for a card.
 */
export function card(p: { head?: { title: Child; meta?: Child; tail?: Child }; children?: Child; flush?: boolean; foot?: Child }): El {
  return h('section', { class: cardClass() },
    p.head === undefined ? null : h('div', { class: CARD_PARTS.head },
      h('h2', { class: CARD_PARTS.title }, p.head.title),
      p.head.meta === undefined ? null : h('span', { class: BASE.meta }, p.head.meta),
      p.head.tail === undefined ? null : h('span', { class: CARD_PARTS.tail }, p.head.tail)),
    h('div', { class: CARD_PARTS.body, 'data-flush': p.flush || undefined }, p.children),
    p.foot === undefined ? null : h('div', { class: CARD_PARTS.foot }, p.foot));
}

/**
 * One figure of a page's summary row, as the console writes it: a card (ch-tile) holding the figure (a stat()) and, for a
 * figure that leads to the list it counts, a link over the whole tile named by link.label, so the figure's name, value
 * and note stay separate texts instead of running together as one link's words.
 */
export function tile(p: { children: Child; link?: { href: string; label: string } }): El {
  return h('div', { class: cx(cardClass(), 'ch-tile') }, p.children,
    p.link === undefined ? null : h('a', { class: 'ch-tile-link', href: p.link.href, 'aria-label': p.link.label }));
}
