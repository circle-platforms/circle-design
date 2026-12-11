// 用量. Words come from the caller; this file holds no wording.
import { cx, h, type Attrs, type Child, type El } from '../../lib/markup.ts';

/**
 * The class of a meter (used out of a limit), for products that write their own elements: its parts take METER_PARTS,
 * the track carries role="meter" and its values, and data-state="near" or "over" on the meter colours the fill (the words
 * must say it too). thin: the 4 px track.
 */
export function meterClass({ thin }: { thin?: boolean } = {}): string {
  return cx('ch-meter', thin && 'ch-meter--thin');
}

/** The parts of a meter. fill and limit are the elements a product sizes with style (--v, --x); bar, barFill and barLimit
 *  are the SVG and the rectangles meter() draws instead, sized by their own geometry. */
export const METER_PARTS = { head: 'ch-meter-head', label: 'ch-meter-label', value: 'ch-meter-value', track: 'ch-meter-track', fill: 'ch-meter-fill', limit: 'ch-meter-limit', note: 'ch-meter-note', bar: 'ch-meter-bar', barFill: 'ch-meter-bar-fill', barLimit: 'ch-meter-bar-limit' } as const;

/** A share as an SVG length: a percentage with at most two decimals. */
function percent(share: number): string {
  return `${Math.round(Math.min(1, Math.max(0, share)) * 10000) / 100}%`;
}

/**
 * A meter drawn by markup alone, for pages whose content security policy refuses style attributes (the console): the
 * head (what is measured, then used of the limit), the track with role="meter" and its values, an SVG in it whose
 * rectangles carry the amount and the reminder line as their own width and x, then the note. used and max are in one
 * unit (bytes, say); past the limit the fill is full and aria-valuenow stays at the limit, valueText saying by how much.
 * Anything used shows at least 1 % of the track.
 */
export function meter(p: {
  /** What is measured (私人空间容量); the meter's name too, unless name is given. */
  label: Child;
  /** The head's right side: used of the limit, as the caller words it. */
  value?: Child;
  used: number;
  max: number;
  /** The value in words for assistive technology. */
  valueText: string;
  /** The meter's name when the label is not plain text. */
  name?: string;
  /** near: close to the limit (the notice colour); over: past it (the failure colour). The note says it in words. */
  state?: 'near' | 'over';
  /** Where the reminder line stands, as a share of the limit (0.8). */
  mark?: number;
  /** The line under the track: what is left, or by how much it is over and what that means. */
  note?: Child;
  thin?: boolean;
  attrs?: Attrs;
}): El {
  const share = p.max > 0 ? p.used / p.max : p.used > 0 ? 1 : 0;
  const shown = p.used > 0 ? Math.max(share, 0.01) : 0;
  const radius = p.thin ? 2 : 4;
  return h('div', { class: meterClass({ thin: p.thin }), 'data-state': p.state, ...p.attrs },
    h('div', { class: 'ch-meter-head' },
      h('span', { class: 'ch-meter-label' }, p.label),
      p.value === undefined ? null : h('span', { class: 'ch-meter-value' }, p.value)),
    h('div', {
      class: 'ch-meter-track',
      role: 'meter',
      'aria-label': p.name ?? (typeof p.label === 'string' ? p.label : undefined),
      'aria-valuemin': '0',
      'aria-valuemax': String(p.max),
      'aria-valuenow': String(Math.min(Math.max(p.used, 0), Math.max(p.max, 0))),
      'aria-valuetext': p.valueText,
    },
      h('svg', { class: 'ch-meter-bar', 'aria-hidden': 'true', focusable: 'false' },
        shown > 0 ? h('rect', { class: 'ch-meter-bar-fill', width: percent(shown), height: '100%', rx: radius }) : null,
        p.mark === undefined ? null : h('rect', { class: 'ch-meter-bar-limit', x: percent(p.mark), width: 2, height: '100%' }))),
    p.note === undefined ? null : h('span', { class: 'ch-meter-note' }, p.note));
}
