// 目标. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of the conversation's goal and its loops, in one of the two places they are shown in, never in both. Plain,
 *  it is the body of the overview's card: the card, its head and its rows are the overview's (OVERVIEW_PARTS). above:
 *  directly over the message box, in the compose area, while the overview cannot be seen. */
export function goalClass({ above }: { above?: boolean } = {}): string {
  return cx('ch-goal', above && 'ch-goal--above');
}

/** The goal's parts.
 *  In the card: the goal as it stands (about: its text, why it is paused, its row of small buttons), its text (text) and
 *  the quiet words under it (note), each a few lines until it is whole (is-whole, with the overview's more button after
 *  it); the loops alone, a row of the overview's for each (list).
 *  Over the message box: the line in its frame (line, data-state active or paused) with the mark (mark, the target: the
 *  icon with a dot in a ring), the state's word (state), the time (time), the short title (title), why it stopped (why),
 *  the loops at its end (loops, their words in one span), then its buttons, whose filled pictures are glyph.
 *  In either place: the form (form, on a form element). What is filled in, with a note over it, is one part of it
 *  (fields), which scrolls where there is little room; the error and the buttons follow it and never do. Its fields, its
 *  error and its buttons are the text field's and the button's. Over the message box it stands in a frame of its own
 *  (panel). */
export const GOAL_PARTS = { about: 'ch-goal-about', text: 'ch-goal-text', note: 'ch-goal-note', list: 'ch-goal-list', line: 'ch-goal-line', mark: 'ch-goal-mark', state: 'ch-goal-state', time: 'ch-goal-time', title: 'ch-goal-title', why: 'ch-goal-why', loops: 'ch-goal-loops', glyph: 'ch-goal-glyph', panel: 'ch-goal-panel', form: 'ch-goal-form', fields: 'ch-goal-fields' } as const;
