// 工作台框架. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The parts of the workbench's frame for its own JSX: the sidebar's items, labels, project groups with their
 *  actions (a group whose project a new session is being started in adds is-target), "show more", the extensions'
 *  status lines (sideStatus), its foot with the brand, the sync and update lines, the top bar's title and where (on a page
 *  or a new session, the page's plain name: pageTitle), and a new session's greeting (greet, a project's name in it
 *  greetName) over the same where chip. A page in the main area: its top (pageTop) and foot (pageFoot) around what
 *  scrolls, its detail column (detail, its first row detailBar), a catalog's list (catalog) and the one chosen
 *  (catalogDetail). The frame's grid stays the product's. */
export const WB_PARTS = { brand: 'ch-wb-brand', catalog: 'ch-wb-catalog', catalogDetail: 'ch-wb-catalog-detail', close: 'ch-wb-close', compose: 'ch-wb-compose', convo: 'ch-wb-convo', detail: 'ch-wb-detail', detailBar: 'ch-wb-detail-bar', drawer: 'ch-wb-drawer', greet: 'ch-wb-greet', greetName: 'ch-wb-greet-name', group: 'ch-wb-group', groupActions: 'ch-wb-group-actions', groupName: 'ch-wb-group-name', head: 'ch-wb-head', headEnd: 'ch-wb-head-end', layout: 'ch-wb-layout', main: 'ch-wb-main', more: 'ch-wb-more', nav: 'ch-wb-nav', navbtn: 'ch-wb-navbtn', pageFoot: 'ch-wb-page-foot', pageTitle: 'ch-wb-page-title', pageTop: 'ch-wb-page-top', scrim: 'ch-wb-scrim', session: 'ch-wb-session', sessionName: 'ch-wb-session-name', sessionState: 'ch-wb-session-state', side: 'ch-wb-side', sideFoot: 'ch-wb-side-foot', sideLabel: 'ch-wb-side-label', sideScroll: 'ch-wb-side-scroll', sideStatus: 'ch-wb-side-status', sideTop: 'ch-wb-side-top', sitem: 'ch-wb-sitem', sync: 'ch-wb-sync', thread: 'ch-wb-thread', title: 'ch-wb-title', titleText: 'ch-wb-title-text', update: 'ch-wb-update', where: 'ch-wb-where', word: 'ch-wb-word' } as const;

/** The class of the side column. dialog: shown in a narrow window's navigation dialog, which frames it, so it draws no
 *  line at its end. */
export function wbNavClass({ dialog }: { dialog?: boolean } = {}): string {
  return cx('ch-wb-nav', dialog && 'ch-wb-nav--dialog');
}
