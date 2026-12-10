// 悬停提示, the form that needs no script, as the console writes it: a focusable trigger whose title and description carry
// the explanation, with the bubble inside it. The words come from the caller; this file holds no wording.
import { cx, h, type Child, type El } from '../../lib/markup.ts';

/**
 * A trigger with its tooltip. start: the bubble lines up with the trigger's start instead of its middle. id: the bubble
 * describes the trigger by reference (aria-describedby) and is read; without it the trigger carries the description
 * itself and the bubble is only seen.
 */
export function tip(p: { label: Child; text: string; start?: boolean; id?: string; className?: string }): El {
  return h('span', { class: cx('ch-tip', p.start && 'ch-tip--start', p.className), tabindex: '0', title: p.text, 'aria-description': p.id ? undefined : p.text, 'aria-describedby': p.id },
    p.label,
    h('span', { class: 'ch-tip-bubble', id: p.id, role: 'tooltip', 'aria-hidden': p.id ? undefined : 'true' }, p.text));
}
