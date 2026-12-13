// 悬停提示, the form that needs no script, as the console writes it: a focusable trigger with the bubble inside it, the
// bubble describing the trigger by reference. The words come from the caller; this file holds no wording.
import { cx, h, type Child, type El } from '../../lib/markup.ts';

/**
 * A trigger with its tooltip. The trigger is described by the bubble (aria-describedby), so the bubble needs an id no
 * other element on the page has. The bubble is hidden from assistive technology itself: it is read once, as the
 * description, and never joins the trigger's name or the reading order. The trigger has no title: a browser would take
 * it for the trigger's name, so the explanation would be read twice and the visible words not at all, and it would show
 * its own tooltip over this one. start: the bubble lines up with the trigger's start instead of its middle.
 */
export function tip(p: { label: Child; text: string; id: string; start?: boolean; className?: string }): El {
  return h('span', { class: cx(tipClass({ start: p.start }), p.className), tabindex: '0', 'aria-describedby': p.id },
    p.label,
    h('span', { class: TIP_PARTS.bubble, id: p.id, role: 'tooltip', 'aria-hidden': 'true' }, p.text));
}

/** The class of tip()'s trigger, for a page's script that makes one of an element already there (the console's script
 *  gives a button's title this form). start: the bubble lines up with the trigger's start. */
export function tipClass({ start }: { start?: boolean } = {}): string {
  return cx('ch-tip', start && 'ch-tip--start');
}

/** tip()'s parts: the bubble that holds the words. */
export const TIP_PARTS = { bubble: 'ch-tip-bubble' } as const;

/** The class of a tooltip, for products that write their own element (the workbench's Radix tooltips). below: it hangs
 *  under its trigger; lines: a few short lines, each child one line, under one another. */
export function tooltipClass({ below, lines }: { below?: boolean; lines?: boolean } = {}): string {
  return cx('ch-tooltip', below && 'ch-tooltip--below', lines && 'ch-tooltip--lines');
}
