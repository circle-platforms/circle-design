// 检查项. Words come from the caller; this file holds no wording.
import { cx, h, icon, type Child, type El } from '../../lib/markup.ts';

/** The row's mark: a check, an x, or a dashed circle where there is no result yet. */
export type RequirementMark = 'pass' | 'fail' | 'none';

const MARKS: Readonly<Record<RequirementMark, string>> = {
  pass: '<path d="M20 6 9 17l-5-5"/>', // check
  fail: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', // x
  none: '<path d="M10.1 2.182a10 10 0 0 1 3.8 0"/><path d="M13.9 21.818a10 10 0 0 1-3.8 0"/><path d="M17.609 3.721a10 10 0 0 1 2.69 2.7"/><path d="M2.182 13.9a10 10 0 0 1 0-3.8"/><path d="M20.279 17.609a10 10 0 0 1-2.7 2.69"/><path d="M21.818 10.1a10 10 0 0 1 0 3.8"/><path d="M3.721 6.391a10 10 0 0 1 2.7-2.69"/><path d="M6.391 20.279a10 10 0 0 1-2.69-2.7"/>', // circle-dashed
};
const CHEVRON_RIGHT = '<path d="m9 18 6-6-6-6"/>';

export interface RequirementRow {
  name: Child;
  mark: RequirementMark;
  /** How it came out, at the end of the row: text takes the mark's colour; several counts come as compact states. */
  state?: Child;
  /** What opens under the row: lines of results (layers), quiet notes (note), the evidence. */
  more: Child;
  open?: boolean;
}

/** The checks of one thing, a row each; a row opens in place without a script. flush: in a card or the detail pane, the marks line
 *  up with the title above them. */
export function requirements(p: { label: string; flush?: boolean; rows: readonly RequirementRow[] }): El {
  return h('ul', { class: cx('ch-reqs', p.flush && 'ch-reqs--flush'), 'aria-label': p.label }, p.rows.map((row) =>
    h('li', null, h('details', { class: 'ch-req', 'data-result': row.mark, open: row.open || undefined },
      h('summary', null,
        h('span', { class: 'ch-req-mark', 'aria-hidden': 'true' }, icon(MARKS[row.mark], { size: row.mark === 'none' ? 16 : 12 })),
        h('span', { class: 'ch-req-text' }, row.name),
        h('span', { class: 'ch-req-side' }, typeof row.state === 'string' ? h('span', { class: REQUIREMENT_PARTS.result }, row.state) : row.state),
        icon(CHEVRON_RIGHT, { size: 14, className: 'ch-req-chev' })),
      h('div', { class: 'ch-req-body' }, row.more)))));
}

/** The parts under a row: the results, a line each (layers; a line's data-kind is pass, fail or none), and a quiet note (note).
 *  result: the words at the end of a row, in the mark's colour. */
export const REQUIREMENT_PARTS = { layers: 'ch-req-layers', note: 'ch-req-note', result: 'ch-req-result' } as const;
