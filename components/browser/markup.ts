// 网页. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of the connection's mark before the address. warn: a certificate error, or a page not secure where it
 *  should be. */
export function securityClass({ warn }: { warn?: boolean } = {}): string {
  return cx('ch-browser-security', warn && 'ch-browser-security--warn');
}

/** The browser's own parts: the page's box in the page frame where the engine's view is placed (page), the page's
 *  picture while the workbench draws over it (still), a page's own words in its dialog kept as written (message), the
 *  field inside the address box and the page's address drawn over it, the menu's zoom
 *  row with its name and its percentage, the code a page that could not be reached gave, the layer one points at
 *  in (pick) with its picture (pickScreen), the ring and the hint, a line that asks for what the page asks, the list of downloads with a file's name, the
 *  row of tabs over the toolbar, and a page held under its own dialog (held, its picture held-screen) with the arrow
 *  Circle points with while it answers (pointer, moved with the translate property, is-pressed as it
 *  presses). */
export const BROWSER_PARTS = { page: 'ch-browser-page', still: 'ch-browser-still', message: 'ch-browser-message', url: 'ch-browser-url', urlDisplay: 'ch-browser-url-display', security: 'ch-browser-security', zoom: 'ch-browser-zoom', zoomLabel: 'ch-browser-zoom-label', zoomValue: 'ch-browser-zoom-value', errorCode: 'ch-browser-error-code', pick: 'ch-browser-pick', pickScreen: 'ch-browser-pick-screen', pickBox: 'ch-browser-pick-box', pickHint: 'ch-browser-pick-hint', ask: 'ch-browser-ask', downloads: 'ch-browser-downloads', downloadName: 'ch-browser-download-name', tabs: 'ch-browser-tabs', held: 'ch-browser-held', heldScreen: 'ch-browser-held-screen', pointer: 'ch-browser-pointer' } as const;
