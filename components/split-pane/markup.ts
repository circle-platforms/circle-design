// 分栏. Names come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a split's handle for products that write their own. free: it stands in a row of its own, not in the
 *  split's grid, and takes one pixel of it; edge: it lies on the start edge of the pane it sizes and draws that edge.
 *  While it is dragged the product adds is-dragging, as the split's script does. */
export function splitHandleClass({ free, edge }: { free?: boolean; edge?: boolean } = {}): string {
  return cx('ch-split-handle', free && 'ch-split-handle--free', edge && 'ch-split-handle--edge');
}

/** The class of the pane a handle sizes beside the one that gives way, in a row (the file index beside the file): a
 *  column on the raised ground, is-over while it lies over the other pane at the row's end. alone: with nothing beside it
 *  (the index with no file open), it takes the whole row, with no ground and no handle. */
export function splitSideClass({ alone }: { alone?: boolean } = {}): string {
  return cx('ch-split-side', alone && 'ch-split-side--alone');
}

/** A split's parts: its panes, its handle, a row of panes outside a split's grid where a free or edge handle stands
 *  (row), and the pane a handle sizes beside the one that gives way (side, see splitSideClass()). */
export const SPLIT_PARTS = { pane: 'ch-split-pane', handle: 'ch-split-handle', row: 'ch-split-row', side: 'ch-split-side' } as const;
