// 抽屉. Titles and names come from the caller; this file holds no wording.

/** The classes of a drawer's parts for products that write their own: the docked drawer of the workbench and its
 *  inside, its row of icon tabs, its own text tabs (each a tab with a name and, when it can close, a close button), the
 *  panel under them. */
export const DRAWER_PARTS = { dock: 'ch-drawer-dock', inner: 'ch-drawer-dock-inner', icons: 'ch-drawer-icons', close: 'ch-drawer-close', tabs: 'ch-drawer-tabs', tab: 'ch-drawer-tab', tabName: 'ch-drawer-tab-name', tabClose: 'ch-drawer-tab-close', panel: 'ch-drawer-panel', head: 'ch-drawer-head', title: 'ch-drawer-title', body: 'ch-drawer-body', foot: 'ch-drawer-foot' } as const;
