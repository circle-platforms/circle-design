// 抽屉. Titles and names come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The classes of a drawer's parts for products that write their own: the docked drawer of the workbench and its
 *  inside, its row of icon tabs, its own text tabs (each a tab with an icon or a dot, a name and, when it can close, a
 *  close button), the panel under them; a mode's toolbar (its title and the buttons at its end) and the frame round what
 *  Circle can work in. */
export const DRAWER_PARTS = { dock: 'ch-drawer-dock', inner: 'ch-drawer-dock-inner', icons: 'ch-drawer-icons', close: 'ch-drawer-close', tabs: 'ch-drawer-tabs', tab: 'ch-drawer-tab', tabIcon: 'ch-drawer-tab-icon', tabName: 'ch-drawer-tab-name', tabClose: 'ch-drawer-tab-close', panel: 'ch-drawer-panel', head: 'ch-drawer-head', title: 'ch-drawer-title', body: 'ch-drawer-body', foot: 'ch-drawer-foot', bar: 'ch-drawer-bar', barTitle: 'ch-drawer-bar-title', barEnd: 'ch-drawer-bar-end', frame: 'ch-drawer-frame' } as const;

/** The class of a drawer mode's toolbar, its first row. tight: it starts with tabs or buttons, 8 pixels in, rather than
 *  with a name or a filter. */
export function drawerBarClass({ tight }: { tight?: boolean } = {}): string {
  return cx('ch-drawer-bar', tight && 'ch-drawer-bar--tight');
}

/** The class of the frame round what Circle can work in; its data-state is run while Circle works in it and wait while
 *  it waits for the person. page: a page's frame, a hairline at rest and a wider ring. */
export function drawerFrameClass({ page }: { page?: boolean } = {}): string {
  return cx('ch-drawer-frame', page && 'ch-drawer-frame--page');
}
