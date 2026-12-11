// 树. Names come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of a tree of folders and files. links: its rows are links (a table of contents). */
export function treeClass({ links }: { links?: boolean } = {}): string {
  return cx('ch-tree', links && 'ch-tree--links');
}

/** The classes of a tree's parts. A nested tree is item > row (chevron or icon, name, change) and item > group > clip;
 *  a virtual list of flat rows gives each row both the item's and the row's class. */
export const TREE_PARTS = { item: 'ch-tree-item', row: 'ch-tree-row', chev: 'ch-tree-chev', icon: 'ch-tree-icon', name: 'ch-tree-name', change: 'ch-tree-change', dirty: 'ch-tree-dirty', status: 'ch-tree-status', group: 'ch-tree-group', clip: 'ch-tree-clip', nest: 'ch-tree-nest' } as const;
