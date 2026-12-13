// 标志. Words come from the caller; this file holds no wording.
import { h, type Child, type El } from '../../lib/markup.ts';
import { hubMark } from '../sidebar/markup.ts';

/** The class of Circle's mark, the colour ring (the foundation's ch-logo), for products that write their own element;
 *  its size goes in data-size (16, 20, 22, 28, 40 or 64). */
export function logoClass(): string {
  return 'ch-logo';
}

/** The class of a lockup: the mark and the lowercase wordmark. */
export function brandClass(): string {
  return 'ch-brand';
}

/** circle-hub's lockup as the console writes it at the top of the sign-in panel: the hub's mark at 22 and the word. */
export function brand(p: { word: Child }): El {
  return h('div', { class: brandClass() }, hubMark(22), h('span', { class: 'ch-brand-word' }, p.word));
}
