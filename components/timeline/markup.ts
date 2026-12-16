// 时间线. Words come from the caller; this file holds no wording.
import { cx, h, type Child, type El } from '../../lib/markup.ts';

/** How a step came out (pass, fail, warn), the step under way (info: its dot pulses), or one that has not happened (todo: a
 *  ring, reached by a dashed line). Without one it is a plain step. */
export type StepTone = 'pass' | 'fail' | 'warn' | 'info' | 'todo';

export interface TimelineStep {
  title: Child;
  /** A quiet line under the title. */
  meta?: Child;
  time?: Child;
  tone?: StepTone;
}

/** What happened to one thing, in order: a mark per step, one sentence, the time at the end. compact: in a card or the
 *  detail pane. */
export function timeline(p: { label?: string; compact?: boolean; steps: readonly TimelineStep[] }): El {
  return h('ol', { class: cx('ch-timeline', p.compact && 'ch-timeline--compact'), 'aria-label': p.label }, p.steps.map((step) =>
    h('li', { class: 'ch-timeline-item', 'data-tone': step.tone },
      h('span', { class: 'ch-timeline-mark', 'aria-hidden': 'true' }),
      h('div', { class: 'ch-timeline-body' },
        h('p', { class: 'ch-timeline-title' }, step.title),
        step.meta === undefined ? null : h('p', { class: 'ch-timeline-meta' }, step.meta)),
      step.time === undefined ? null : h('span', { class: 'ch-timeline-time' }, step.time))));
}
