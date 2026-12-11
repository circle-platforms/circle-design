// 工作台框架. Words come from the caller; this file holds no wording.

/** The parts of the workbench's frame for its own JSX: the sidebar's items, labels, project groups with their
 *  actions, "show more", its foot with the brand, the sync and update lines, the top bar's title and where, and a new
 *  session's greeting (greet, a project's name in it greetName) over the same where chip. The
 *  frame's grid stays the product's. */
export const WB_PARTS = { brand: 'ch-wb-brand', close: 'ch-wb-close', compose: 'ch-wb-compose', convo: 'ch-wb-convo', drawer: 'ch-wb-drawer', greet: 'ch-wb-greet', greetName: 'ch-wb-greet-name', group: 'ch-wb-group', groupActions: 'ch-wb-group-actions', groupName: 'ch-wb-group-name', head: 'ch-wb-head', headEnd: 'ch-wb-head-end', layout: 'ch-wb-layout', main: 'ch-wb-main', more: 'ch-wb-more', nav: 'ch-wb-nav', navbtn: 'ch-wb-navbtn', scrim: 'ch-wb-scrim', session: 'ch-wb-session', sessionName: 'ch-wb-session-name', sessionState: 'ch-wb-session-state', side: 'ch-wb-side', sideFoot: 'ch-wb-side-foot', sideLabel: 'ch-wb-side-label', sideScroll: 'ch-wb-side-scroll', sideTop: 'ch-wb-side-top', sitem: 'ch-wb-sitem', sync: 'ch-wb-sync', thread: 'ch-wb-thread', title: 'ch-wb-title', titleText: 'ch-wb-title-text', update: 'ch-wb-update', where: 'ch-wb-where', word: 'ch-wb-word' } as const;
