// The foundation's own classes: the small parts of foundation/base.css and the element rules that every product uses by
// name rather than through a component (a line of facts, a row of actions, an icon at the text's size, text only a
// screen reader hears), and the areas' colour scopes in foundation/vars.css. Products take the names from here instead of
// writing them, so the library names each one once. This file holds no wording.

/** The foundation's small parts. */
export const BASE = {
  /** Secondary small text: a line of facts, a note under a field or a block. */
  meta: 'ch-meta',
  /** A row of actions or links with the library's gap between them. */
  actions: 'ch-actions',
  /** An icon drawn at the size and colour of the text around it. */
  icon: 'ch-i',
  /** Monospaced text at the size around it: names and values typed and compared character by character. */
  mono: 'ch-mono',
  /** Tabular figures. */
  num: 'ch-num',
  /** A time, small and quiet. */
  time: 'ch-time',
  /** Keeps a number with its unit, or a short phrase, on one line. */
  nowrap: 'ch-nowrap',
  /** A value that could not be read, said as 未知 in the quiet colour. */
  unknown: 'ch-unknown',
  /** Words that report a failure where no component says it, in the failure colour. */
  failed: 'ch-failed',
  /** A wrapper that adds no box: its children lay out as the parent's (a product's own id or data around them). */
  contents: 'ch-contents',
  /** A product's own prose, spaced as the library spaces running text. */
  runningText: 'ch-running-text',
  /** Text only assistive technology reads. */
  visuallyHidden: 'ch-visually-hidden',
  /** Turns while something loads (an icon). */
  spinning: 'ch-spinning',
  /** Plays again on request (a gallery's replay). */
  replaying: 'ch-replaying',
  /** Floats gently (the empty states' art). */
  float: 'ch-float',
  /** Text painted with the brand gradient. */
  gradText: 'ch-gradtext',
} as const;

/** The areas' colour scopes: on an element, the area's colour for what it holds (links, the selected row, meters). */
export const AREA = {
  knowledge: 'area-knowledge',
  workflow: 'area-workflow',
  task: 'area-task',
  alert: 'area-alert',
} as const;
