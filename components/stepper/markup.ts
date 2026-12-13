// 步骤条, as the console writes it. Words come from the caller; this file holds no wording.
import { cx, h, icon, type Attrs, type Child, type El } from '../../lib/markup.ts';

// Lucide check and x: a step done, a step that failed.
const CHECK = '<path d="M20 6 9 17l-5-5"/>';
const CROSS = '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>';

/** Where a step stands: done, the one in progress, not begun, or the one that failed. */
export type StepState = 'done' | 'current' | 'pending' | 'failed';

export interface Step {
  /** What the step does, in the product's words (上传, 发布校验); anything after the name, a tag say, goes in it too. */
  title: Child;
  state: StepState;
  /** The line under the name: a time, a result, what it waits for. */
  meta?: Child;
}

/** The class of a list of steps, for products that write their own elements. vertical: marks on the left, one step a line. */
export function stepsClass({ vertical }: { vertical?: boolean } = {}): string {
  return cx('ch-steps', vertical && 'ch-steps--vertical');
}

/**
 * The steps of one piece of work (ch-steps), an ordered list named by label. A done step's mark is a tick, a failed one's
 * a cross, the others carry their number; the step in progress, or the one that failed, is aria-current="step". Each
 * step's state is also said in words, after its name and seen only by assistive technology: words gives them, one for
 * each state the steps use (failed only when a step failed).
 */
export function stepper(p: { label: string; steps: readonly Step[]; words: { done: string; current: string; pending: string; failed?: string }; vertical?: boolean; attrs?: Attrs }): El {
  return h('ol', { class: stepsClass({ vertical: p.vertical }), 'aria-label': p.label, ...p.attrs }, p.steps.map((step, i) => {
    const word = p.words[step.state];
    if (word === undefined) throw new Error(`circle-design: a ${step.state} step needs its word`);
    return h('li', { class: 'ch-steps-item', 'data-state': step.state, 'aria-current': step.state === 'current' || step.state === 'failed' ? 'step' : undefined },
      h('span', { class: 'ch-steps-mark' }, step.state === 'done' ? icon(CHECK, { size: 12 }) : step.state === 'failed' ? icon(CROSS, { size: 12 }) : String(i + 1)),
      h('span', { class: 'ch-steps-text' },
        h('span', { class: 'ch-steps-title' }, step.title, h('span', { class: 'ch-visually-hidden' }, '，', word)),
        step.meta === undefined ? null : h('span', { class: 'ch-steps-meta' }, step.meta)));
  }));
}
