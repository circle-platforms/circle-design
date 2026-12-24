// 工作台框架. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of the workbench's frame, its root: the window's real frame, which the product writes its state on.
 *  navFolded: the side column folded away on a wide frame; navOpen: slid in over a narrow one (under 760 px). drawerFolded:
 *  the right-hand column folded away on a wide frame (no overview, no mode); drawerOpen: laid over the conversation on a
 *  narrow one (under 1050 px). full: the open mode in full view, taking the conversation's room too, the message box
 *  kept under it (wide frames). windowButtons: the system draws the window's buttons inside the window at its top left
 *  (macOS): the side column's first row is as tall as the top bar, the two move the window, and the top bar starts after
 *  the buttons while the side column is folded or not resident. The product also writes --wb-h (the frame's height,
 *  100 % of its parent) and --wb-drawer-w (the right-hand column: the overview's 380 px while it shows, plus the open
 *  mode's width that its handle sets). */
export function wbClass({ navFolded, navOpen, drawerFolded, drawerOpen, full, windowButtons }: { navFolded?: boolean; navOpen?: boolean; drawerFolded?: boolean; drawerOpen?: boolean; full?: boolean; windowButtons?: boolean } = {}): string {
  return cx('ch-wb', windowButtons && 'ch-wb--window-buttons', navFolded && 'is-nav-folded', navOpen && 'is-nav-open', drawerFolded && 'is-drawer-folded', drawerOpen && 'is-drawer-open', full && 'is-full');
}

/** The parts of the workbench's frame. The frame is the library's: its layout grid (layout) of the side column (nav,
 *  scrim and close for a column slid in), the top bar (head: head-start with the side column's button, the title or a
 *  page's name and where it runs; head-end with the drawer buttons in modes), the conversation (main) and the
 *  right-hand column (drawer), which holds a split row (SPLIT_PARTS.row) of the overview's column (overview, is-over
 *  while it lies over the conversation), the handle and the room the open mode is mounted in (mode).
 *  The side column: its first row left to the window's buttons (sideChrome), its items, labels, project groups with
 *  their actions (a group whose project a new session is being started in adds is-target), "show more", the extensions'
 *  status lines (sideStatus), its foot with the brand (a quiet button in a preview: brandButton), the sync and update
 *  lines. The top bar's title and where (its path cut at the start: wherePath; on a page or a new session, the page's
 *  plain name: pageTitle). A new session: its welcome (welcome: the greeting, greet with a project's name in it greetName,
 *  the where chip, and welcomeFiles, the instruction files Circle reads) and the new session page (home) with its message
 *  box (wbComposeClass({ home: true })). A page in the main area (page, see wbPageClass()): its top (pageTop) and foot
 *  (pageFoot) around what scrolls, its detail column (detail, its first row detailBar), a catalog's grid (catalogs) of
 *  its list (catalog) and the one chosen (catalogDetail). */
export const WB_PARTS = { brand: 'ch-wb-brand', brandButton: 'ch-wb-brand-button', catalog: 'ch-wb-catalog', catalogDetail: 'ch-wb-catalog-detail', catalogs: 'ch-wb-catalogs', close: 'ch-wb-close', compose: 'ch-wb-compose', convo: 'ch-wb-convo', detail: 'ch-wb-detail', detailBar: 'ch-wb-detail-bar', drawer: 'ch-wb-drawer', greet: 'ch-wb-greet', greetName: 'ch-wb-greet-name', group: 'ch-wb-group', groupActions: 'ch-wb-group-actions', groupName: 'ch-wb-group-name', head: 'ch-wb-head', headEnd: 'ch-wb-head-end', headStart: 'ch-wb-head-start', home: 'ch-wb-home', layout: 'ch-wb-layout', main: 'ch-wb-main', mode: 'ch-wb-mode', modes: 'ch-wb-modes', more: 'ch-wb-more', nav: 'ch-wb-nav', navbtn: 'ch-wb-navbtn', overview: 'ch-wb-overview', page: 'ch-wb-page', pageFoot: 'ch-wb-page-foot', pageTitle: 'ch-wb-page-title', pageTop: 'ch-wb-page-top', scrim: 'ch-wb-scrim', session: 'ch-wb-session', sessionName: 'ch-wb-session-name', sessionState: 'ch-wb-session-state', side: 'ch-wb-side', sideChrome: 'ch-wb-side-chrome', sideFoot: 'ch-wb-side-foot', sideLabel: 'ch-wb-side-label', sideScroll: 'ch-wb-side-scroll', sideStatus: 'ch-wb-side-status', sideTop: 'ch-wb-side-top', sitem: 'ch-wb-sitem', sync: 'ch-wb-sync', thread: 'ch-wb-thread', title: 'ch-wb-title', titleText: 'ch-wb-title-text', update: 'ch-wb-update', welcome: 'ch-wb-welcome', welcomeFiles: 'ch-wb-welcome-files', where: 'ch-wb-where', wherePath: 'ch-wb-where-path', word: 'ch-wb-word' } as const;

/** The class of the message box's area at the foot of the conversation: a column of what stands over the box, the box and
 *  the bar under it, which takes at most its share of the conversation's height, its parts giving way inside that. home:
 *  the new session page's, at most 680 px wide, its text area starting 92 px tall, as tall as what is in it. */
export function wbComposeClass({ home }: { home?: boolean } = {}): string {
  return cx('ch-wb-compose', home && 'ch-wb-compose--home');
}

/** The class of a page in the main area, which scrolls with room round it (32 px, closer in a narrower frame).
 *  embedded: shown inside another frame (the settings dialog's page), without the room or the scroll of its own. */
export function wbPageClass({ embedded }: { embedded?: boolean } = {}): string {
  return cx('ch-wb-page', embedded && 'ch-wb-page--embedded');
}

/** The class of the side column. dialog: shown in a narrow window's navigation dialog, which frames it, so it draws no
 *  line at its end. */
export function wbNavClass({ dialog }: { dialog?: boolean } = {}): string {
  return cx('ch-wb-nav', dialog && 'ch-wb-nav--dialog');
}
