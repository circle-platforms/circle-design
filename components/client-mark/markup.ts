// 客户端标识. Words come from the caller; this file holds no wording.
import { cx, h, raw, type Child, type El } from '../../lib/markup.ts';
import { mark as productMark } from '../logo/markup.ts';

const PLUG = '<path d="M12 22v-5"/><path d="M15 8V2"/><path d="M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1z"/><path d="M9 8V2"/>';
const CELLS = 5;

function hash(text: string): number {
  let value = 0x811c9dc5;
  for (const char of text) value = Math.imul(value ^ char.codePointAt(0)!, 0x01000193) >>> 0;
  return value >>> 0;
}

/** The cells of a name's mark: `CELLS` rows mirrored left to right, each cell full, half or empty; script.js draws the same. */
function pixels(name: string): string[][] {
  const first = hash(name), second = hash(`${name}·mark`);
  const bit = (value: number, index: number): number => (value >>> (index % 32)) & 1;
  const rows: string[][] = [];
  let filled = 0;
  for (let y = 0; y < CELLS; y++) {
    const half = [0, 1, 2].map((x) => {
      const index = y * 3 + x;
      const on = bit(first, index) | (bit(second, index + 15) & bit(first, index + 17));
      if (on) filled += x === 2 ? 1 : 2;
      return on ? (bit(second, index) ? 'is-on' : 'is-half') : '';
    });
    rows.push([half[0], half[1], half[2], half[1], half[0]]);
  }
  if (filled < 9) for (const row of rows) row[2] ||= 'is-on';
  return rows;
}

/**
 * The mark beside a client's name, drawn from the name alone: the same name always has the same mark, whatever its case.
 * Circle (its OAuth name "Circle on <host>" too) has its own mark; a client without a name (null) has a plug. Decoration:
 * the name stands beside it in words.
 */
export function clientMark(p: { name: string | null; size?: 16 | 20 | 24 | 32 | 40 }): El {
  const name = p.name?.trim() ?? '';
  const mark = (child: Child): El => h('span', { class: cx('ch-client-mark', p.size !== undefined && p.size !== 20 && `ch-client-mark--${p.size}`), 'aria-hidden': 'true' }, child);
  if (name === '') return mark(h('svg', { class: 'ch-i', width: 14, height: 14, viewBox: '0 0 24 24', focusable: 'false' }, raw(PLUG)));
  if (/^circle(?: on .+)?$/i.test(name)) return mark(productMark('circle', p.size ?? 20));
  return mark(h('svg', { viewBox: '0 0 6.6 6.6', focusable: 'false' }, pixels(name.toLowerCase()).flatMap((row, y) => row.map((cell, x) =>
    cell === '' ? null : h('rect', { class: cell, x: 0.8 + x, y: 0.8 + y, width: 1, height: 1, rx: 0.18 })))));
}

/** A client in a line of facts or a cell: its mark, its name, its version. */
export function client(p: { name: string; version?: string }): El {
  return h('span', { class: 'ch-client ch-client--sm' }, clientMark({ name: p.name, size: 16 }), h('span', { class: 'ch-client-name' }, p.name), p.version === undefined ? null : h('span', { class: 'ch-client-ver' }, p.version));
}
