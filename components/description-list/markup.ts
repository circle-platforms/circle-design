// 描述列表. Its names and values come from the caller; this file holds no wording.
import { cx, h, type Child, type El } from '../../lib/markup.ts';

/** wide: the name column as wide as the longest name; dense: less space between rows; stacked: the name above the value. */
export function kvClass({ wide, dense, stacked }: { wide?: boolean; dense?: boolean; stacked?: boolean } = {}): string {
  return cx('ch-kv', wide && 'ch-kv--wide', dense && 'ch-kv--dense', stacked && 'ch-kv--stacked');
}

/** A description list's parts: muted, a quiet note inside a value (a path beside a name); mono, a value in the code
 *  font (an address, a path, a fingerprint). */
export const KV_PARTS = { muted: 'ch-kv-muted', mono: 'ch-kv-mono' } as const;

/** Attributes of one thing, one name and value per row; each row is a div, which lines the rows up on one name column. */
export function descriptionList(p: { pairs: readonly (readonly [Child, Child])[]; wide?: boolean; dense?: boolean; stacked?: boolean }): El {
  return h('dl', { class: kvClass(p) }, p.pairs.map(([name, value]) => h('div', null, h('dt', null, name), h('dd', null, value))));
}
