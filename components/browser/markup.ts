// 网页. Words come from the caller; this file holds no wording.
import { cx } from '../../lib/markup.ts';

/** The class of the connection's mark before the address. warn: a certificate error, or a page not secure where it
 *  should be. */
export function securityClass({ warn }: { warn?: boolean } = {}): string {
  return cx('ch-browser-security', warn && 'ch-browser-security--warn');
}

/** The browser's own parts: the field inside the address box and the page's address drawn over it, the menu's zoom
 *  row with its name and its percentage, the code a page that could not be reached gave, the picture one points at
 *  with the ring and the hint, a line that asks for what the page asks, and the list of downloads with a file's name. */
export const BROWSER_PARTS = { url: 'ch-browser-url', urlDisplay: 'ch-browser-url-display', security: 'ch-browser-security', zoom: 'ch-browser-zoom', zoomLabel: 'ch-browser-zoom-label', zoomValue: 'ch-browser-zoom-value', errorCode: 'ch-browser-error-code', pick: 'ch-browser-pick', pickBox: 'ch-browser-pick-box', pickHint: 'ch-browser-pick-hint', ask: 'ch-browser-ask', downloads: 'ch-browser-downloads', downloadName: 'ch-browser-download-name' } as const;
