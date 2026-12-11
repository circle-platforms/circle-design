// 分栏. Names come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a split's handle for products that write their own. free: it stands in a row of its own, not in the
 *  split's grid, and takes one pixel of it; edge: it lies on the start edge of the pane it sizes and draws that edge.
 *  While it is dragged the product adds is-dragging, as the split's script does. */
export function splitHandleClass({ free, edge }: { free?: boolean; edge?: boolean } = {}): string {
  return cx('ch-split-handle', free && 'ch-split-handle--free', edge && 'ch-split-handle--edge');
}

/** A split's parts: its panes, its handle, and the pane a handle sizes beside the one that gives way (side: the raised
 *  ground; is-over while it lies over the other pane). */
export const SPLIT_PARTS = { pane: 'ch-split-pane', handle: 'ch-split-handle', side: 'ch-split-side' } as const;
