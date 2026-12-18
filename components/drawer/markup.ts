// 抽屉. Titles and names come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The classes of a drawer's parts for products that write their own: the docked drawer of the workbench and its
 *  inside, its row of mode buttons (toggle icon buttons), its own text tabs (each a tab with an icon or a dot, a name and, when it can close, a
 *  close button), the panel under them; a mode's toolbar (its title and the buttons at its end), a mode's list over or
 *  beside what it opens (list), and the frame round what Circle can work in. A file open in the files mode: file holds its head (titles: the name line with the file's icon,
 *  its name in a strong and its state, over the from line of where it is from; the mode's buttons in barEnd), its tools
 *  (with state, whether it is saved), what it shows (editor for the room the code editor is mounted in, read for a
 *  document read as a page, picture for a picture) and its foot; fileIndex is the index beside it (the files mode's
 *  tree), whose toolbar is as tall as the file's head. A mode's root is mode, the column each of the six modes fills
 *  under the drawer's buttons (its bar first); a mode with a list holds the list and what it opened (view) in a split,
 *  one over the other and side by side from 560 pixels. */
export const DRAWER_PARTS = { dock: 'ch-drawer-dock', inner: 'ch-drawer-dock-inner', icons: 'ch-drawer-icons', close: 'ch-drawer-close', tabs: 'ch-drawer-tabs', tab: 'ch-drawer-tab', tabIcon: 'ch-drawer-tab-icon', tabName: 'ch-drawer-tab-name', tabClose: 'ch-drawer-tab-close', panel: 'ch-drawer-panel', head: 'ch-drawer-head', title: 'ch-drawer-title', body: 'ch-drawer-body', foot: 'ch-drawer-foot', bar: 'ch-drawer-bar', barTitle: 'ch-drawer-bar-title', barEnd: 'ch-drawer-bar-end', list: 'ch-drawer-list', split: 'ch-drawer-split', view: 'ch-drawer-view', mode: 'ch-drawer-mode', frame: 'ch-drawer-frame', file: 'ch-drawer-file', fileHead: 'ch-drawer-file-head', fileTitles: 'ch-drawer-file-titles', fileName: 'ch-drawer-file-name', fileFrom: 'ch-drawer-file-from', fileTools: 'ch-drawer-file-tools', fileState: 'ch-drawer-file-state', fileRead: 'ch-drawer-file-read', filePicture: 'ch-drawer-file-picture', fileEditor: 'ch-drawer-file-editor', fileFoot: 'ch-drawer-file-foot', fileIndex: 'ch-drawer-file-index' } as const;

/** The class of the panel a mode is shown in, under the docked drawer's buttons. flush: what it holds reaches its edges
 *  and fills it (a mode's own column), with no room or scroll of the panel's own. */
export function drawerPanelClass({ flush }: { flush?: boolean } = {}): string {
  return cx('ch-drawer-panel', flush && 'ch-drawer-panel--flush');
}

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

/** The classes of a mark beside the code editor's line numbers where the file differs from the last commit, for the
 *  editor's line decorations: a changed line, a new one, or the line after the place lines were deleted (deleted-below:
 *  under the last line, when they went from the end). */
export function drawerFileMarkClass(kind: 'changed' | 'added' | 'deleted' | 'deleted-below'): string {
  return cx('ch-drawer-file-mark', `ch-drawer-file-mark--${kind}`);
}
