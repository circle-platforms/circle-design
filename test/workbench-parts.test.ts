// The parts the Circle workbench was found to need (circle#688, the step 5 survey): each named by its component's
// markup, drawn by its own style sheet, shown in its demo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cssFor } from '../lib/render.mjs';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
/** The rule a sheet writes for a selector, as written: its declarations. */
const rule = (css: string, selector: string) => css.match(new RegExp(`(?:^|\\n|\\} )${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{([^}]*)\\}`))?.[1]?.trim();

test('a button shown only on hover stays shown while the menu it opened is open, wherever the menu is drawn (#693)', () => {
  const css = cssFor(['session-row', 'workbench-shell']);
  // The library's own pattern, as the composer's queued messages have it: the trigger says its menu is open
  assert.match(read('components/composer/style.css'), /> button:is\(\[aria-expanded="true"\], \[data-state="open"\]\) \{ opacity: 1; \}/);
  assert.match(css, /\.ch-session--nav > \.ch-session-more:is\(\[aria-expanded="true"\], \[data-state="open"\]\) \{ opacity: 1; \}/);
  assert.match(css, /\.ch-wb-group-actions:has\(:is\(\[aria-expanded="true"\], \[data-state="open"\]\)\) \{ opacity: 1; \}/);
  // Pressed while it is open: the icon button's own state
  assert.match(read('components/icon-button/style.css'), /\.ch-icon-btn\[aria-expanded="true"\]/);
});

test('a drawer mode is one column every mode fills, a list beside what it opens from 560 px, and a panel a mode fills flush', async () => {
  const { DRAWER_PARTS, drawerPanelClass } = await import('../components/drawer/markup.ts');
  assert.equal(DRAWER_PARTS.mode, 'ch-drawer-mode');
  assert.equal(DRAWER_PARTS.split, 'ch-drawer-split');
  assert.equal(DRAWER_PARTS.view, 'ch-drawer-view');
  assert.equal(drawerPanelClass(), 'ch-drawer-panel');
  assert.equal(drawerPanelClass({ flush: true }), 'ch-drawer-panel ch-drawer-panel--flush');
  const css = cssFor(['drawer']);
  // The mode: a flex column, no ground of its own, the container its list measures
  const mode = rule(css, '.ch-drawer-mode')!;
  assert.match(mode, /display: flex; flex: 1; flex-direction: column; min-width: 0; min-height: 0; height: 100%; overflow: hidden; container-type: inline-size;/);
  assert.doesNotMatch(mode, /background/);
  assert.equal(rule(css, '.ch-drawer-mode[hidden]'), 'display: none;');
  // The list keeps its own room and scroll; beside from 560 px, min(240px, 38%) wide
  assert.match(rule(css, '.ch-drawer-list')!, /max-height: 40%; margin: 0; padding: 4px 8px 10px; overflow-y: auto;/);
  assert.match(css, /@container \(width >= 560px\) \{\n  \.ch-drawer-split \{ flex-direction: row; \}\n  \.ch-drawer-list \{ width: min\(240px, 38%\); max-height: none; box-shadow: inset -1px 0 0 var\(--line-hairline\); \}/);
  assert.match(rule(css, '.ch-drawer-view')!, /flex: 1 1 0; flex-direction: column; min-width: 0; min-height: 0; padding: 10px 16px 0; overflow: hidden;/);
  // Flush: no room or scroll of its own, what it holds fills it; hidden still hides it
  assert.match(rule(css, '.ch-drawer-panel--flush')!, /padding: 0; overflow: hidden; font: inherit; color: inherit;/);
  assert.equal(rule(css, '.ch-drawer-panel[hidden]'), 'display: none;');
  const demo = read('components/drawer/demo.html');
  for (const name of ['ch-drawer-mode', 'ch-drawer-split', 'ch-drawer-view', 'ch-drawer-panel--flush']) assert.match(demo, new RegExp(`class="[^"]*\\b${name}\\b`), name);
  assert.doesNotMatch(read('components/drawer/demo.css') + demo, /g-drawer-flush|g-drawer-changes-diff|g-drawer-changes-list/);
});

test('a difference that fills its room: no cap of its own, its body scrolls when long', async () => {
  const { diffClass } = await import('../components/diff/markup.ts');
  assert.equal(diffClass({ compact: true, fill: true }), 'ch-diff ch-diff--compact ch-diff--fill');
  const css = cssFor(['diff']);
  assert.equal(rule(css, '.ch-diff--fill'), 'flex: 0 1 auto; min-height: 0; max-height: 100%;');
  assert.equal(rule(css, '.ch-diff--fill .ch-diff-body'), 'flex: 0 1 auto; min-height: 0; max-height: none; overflow-y: auto;');
  // After the compact cap, so a compact difference that fills has none
  assert.ok(css.indexOf('.ch-diff--fill .ch-diff-body') > css.indexOf('.ch-diff--compact .ch-diff-body'));
  assert.match(read('components/diff/demo.html'), /class="ch-diff ch-diff--compact ch-diff--copy ch-diff--fill"/);
  // A body held shorter than its rows scrolls them; a wrapped row never shrinks under the next one
  assert.equal(rule(css, '.ch-diff-rows > *'), 'flex: none;');
});

test('a tree: the quiet folder after a changed file\'s name, cut from its start, and the space a virtual list\'s rows are placed in', async () => {
  const { TREE_PARTS } = await import('../components/tree-view/markup.ts');
  assert.equal(TREE_PARTS.dir, 'ch-tree-dir');
  assert.equal(TREE_PARTS.space, 'ch-tree-space');
  const css = cssFor(['tree-view']);
  assert.match(rule(css, '.ch-tree-dir')!, /flex: 1 1 0; min-width: 0; overflow: hidden; color: var\(--text-tertiary\); text-overflow: ellipsis; direction: rtl;/);
  assert.equal(rule(css, '.ch-tree-row:has(> .ch-tree-dir) > .ch-tree-name'), 'flex: 0 1 auto; max-width: 60%;');
  assert.equal(rule(css, '.ch-tree-space'), 'position: relative; min-width: 0;');
  assert.equal(rule(css, '.ch-tree-space > .ch-tree-item'), 'position: absolute; inset-inline: 0; box-sizing: border-box;');
  const demo = read('components/tree-view/demo.html');
  assert.match(demo, /<span class="ch-tree-name">refresh\.ts<\/span><span class="ch-tree-dir">src\/auth\/tokens<\/span>/);
  assert.match(demo, /class="ch-tree-space g-tree-virtual" role="none"/);
});

test('a dialog\'s indexed body: the index beside the page it chose, each scrolling alone; a strip over the page under 721 px', async () => {
  const { DIALOG_PARTS } = await import('../components/dialog/markup.ts');
  assert.deepEqual([DIALOG_PARTS.indexed, DIALOG_PARTS.index, DIALOG_PARTS.indexList, DIALOG_PARTS.indexGroup, DIALOG_PARTS.page], ['ch-dialog-indexed', 'ch-dialog-index', 'ch-dialog-index-list', 'ch-dialog-index-group', 'ch-dialog-page']);
  const css = cssFor(['dialog']);
  assert.equal(rule(css, '.ch-dialog-body:has(> .ch-dialog-indexed)'), 'padding: 0; overflow: hidden;');
  assert.equal(rule(css, '.ch-dialog-indexed'), '--dialog-index-w: 216px; display: grid; flex: 1; grid-template-columns: var(--dialog-index-w) minmax(0, 1fr); min-height: 0;');
  assert.match(rule(css, '.ch-dialog-index-list')!, /flex: 1; flex-direction: column; gap: 14px; min-height: 0; padding-bottom: 6px; overflow-y: auto;/);
  assert.match(rule(css, '.ch-dialog-index-group')!, /flex-direction: column; gap: 2px;/);
  assert.equal(rule(css, '.ch-dialog-page'), 'min-width: 0; min-height: 0; padding: 24px 32px 32px; overflow-y: auto;');
  const narrow = css.slice(css.indexOf('@media (max-width: 720px) {\n  .ch-dialog-indexed'));
  assert.match(narrow, /\.ch-dialog-indexed \{ grid-template-columns: minmax\(0, 1fr\); grid-template-rows: auto minmax\(0, 1fr\); \}/);
  assert.match(narrow, /\.ch-dialog-index-list \{ flex: none; flex-direction: row; gap: 2px; padding-bottom: 0; overflow-x: auto; overflow-y: hidden; \}/);
  assert.match(narrow, /\.ch-dialog-page \{ padding: 16px; \}/);
  // The demo draws it with the parts, no gallery classes for the layout
  const demo = read('components/dialog/demo.html');
  for (const name of Object.values({ indexed: DIALOG_PARTS.indexed, list: DIALOG_PARTS.indexList, group: DIALOG_PARTS.indexGroup, page: DIALOG_PARTS.page })) assert.match(demo, new RegExp(`class="${name}"`), name);
  assert.doesNotMatch(demo + read('components/dialog/demo.css'), /g-dialog-indexed-/);
});

test('the small parts the workbench\'s pages write: a stack of cards, a field row, an item\'s and a table\'s buttons, a menu\'s list and groups', async () => {
  const { CARD_PARTS } = await import('../components/card/markup.ts');
  assert.equal(CARD_PARTS.boardSide, 'ch-board-side');
  const { FIELD_PARTS } = await import('../components/text-field/markup.ts');
  assert.equal(FIELD_PARTS.row, 'ch-field-row');
  const { SECTION_PARTS } = await import('../components/section/markup.ts');
  assert.equal(SECTION_PARTS.itemActions, 'ch-section-item-actions');
  const { TABLE_PARTS } = await import('../components/data-table/markup.ts');
  assert.equal(TABLE_PARTS.actions, 'ch-table-actions');
  const { MENU_PARTS } = await import('../components/dropdown-menu/markup.ts');
  assert.equal(MENU_PARTS.list, 'ch-menu-list');
  assert.equal(MENU_PARTS.group, 'ch-menu-group');
  const css = cssFor(['card', 'banner', 'text-field', 'section', 'data-table', 'dropdown-menu']);
  assert.equal(rule(css, '.ch-board-side'), 'display: flex; flex-direction: column; gap: 16px; min-width: 0;');
  // A field row: each from 180 px, a narrow last field, a button its own width, wrapping when the line runs out
  assert.match(rule(css, '.ch-field-row')!, /--field-row-min: 180px; --field-row-end: 96px; display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px;/);
  assert.equal(rule(css, '.ch-field-row > .ch-field:last-child:not(:first-child)'), 'flex: 0 1 var(--field-row-end);');
  assert.equal(rule(css, '.ch-field-row > :is(button, a)'), 'flex: none;');
  assert.equal(rule(css, '.ch-section-item-actions'), 'display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px;');
  assert.equal(rule(css, '.ch-table-actions'), 'display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; margin-top: 10px;');
  // A long word (an address, an error's own words) breaks in a card's note and a banner's words
  assert.match(rule(css, '.ch-card-note')!, /overflow-wrap: anywhere;/);
  assert.match(rule(css, '.ch-banner-text')!, /overflow-wrap: anywhere;/);
  // The workbench takes the form, whose row its own Hub re-login banner writes
  const products = JSON.parse(read('products/workbench.json')).components as string[];
  assert.ok(products.includes('form'));
  assert.match(read('components/banner/demo.html'), /class="ch-form-row"/);
  const { conformance } = await import('../lib/conformance.mjs');
  assert.ok(conformance().products.workbench.classes.includes('ch-form-row'));
  // The demos use the parts, no gallery class for them
  assert.match(read('components/section/demo.html'), /class="ch-section-item-actions"/);
  assert.doesNotMatch(read('components/section/demo.html') + read('components/section/demo.css'), /g-section-actions/);
  assert.match(read('components/text-field/demo.html'), /class="ch-field-row"/);
  assert.match(read('components/data-table/demo.html'), /class="ch-table-actions /);
  assert.match(read('components/card/demo.html'), /<div class="ch-board-side">\n  <section class="ch-card"><div class="ch-card-head"><span class="ch-card-mark">/);
});

test('the browser mode: the page\'s box in its frame, its still picture, the picture one points at and a page\'s own words', async () => {
  const { BROWSER_PARTS } = await import('../components/browser/markup.ts');
  assert.deepEqual([BROWSER_PARTS.page, BROWSER_PARTS.still, BROWSER_PARTS.pickScreen, BROWSER_PARTS.message], ['ch-browser-page', 'ch-browser-still', 'ch-browser-pick-screen', 'ch-browser-message']);
  const css = cssFor(['browser']);
  assert.equal(rule(css, '.ch-browser-page'), 'position: relative; display: flex; flex: 1; flex-direction: column; min-width: 0; min-height: 0; overflow: hidden;');
  // Not dimmed, unlike the page held under its own dialog
  assert.equal(rule(css, '.ch-browser-still'), 'position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: top left; pointer-events: none;');
  assert.match(rule(css, '.ch-browser-held-screen')!, /opacity: \.45;/);
  // A point in the picture is the same point in the page
  assert.match(rule(css, '.ch-browser-pick-screen')!, /object-fit: fill; cursor: crosshair; user-select: none; -webkit-user-drag: none;/);
  assert.equal(rule(css, '.ch-browser-message'), 'margin: 0; white-space: pre-wrap; overflow-wrap: anywhere;');
  const demo = read('components/browser/demo.html');
  assert.match(demo, /<div class="ch-browser ch-drawer-mode g-browser-mode">/);
  for (const name of ['ch-browser-page', 'ch-browser-still', 'ch-browser-pick-screen', 'ch-browser-message']) assert.match(demo, new RegExp(`class="${name}[ "]`), name);
});

test('the terminal mode: a screen is its tab\'s panel, hidden when another is chosen, and the emulator\'s inset is the library\'s', async () => {
  const css = cssFor(['terminal']);
  assert.equal(rule(css, '.ch-term-screen[hidden]'), 'display: none;');
  // The fit add-on takes the emulator element's own padding off the screen's size, so the emulator opens in the screen
  const skin = read('components/terminal/skin.css');
  assert.match(skin, /\n\.ch-term-screen \.xterm \{ padding: 6px 12px 4px; \}/);
  const demo = read('components/terminal/demo.html');
  assert.match(demo, /<div class="ch-term-screen" role="tabpanel" id="g-term-p2" aria-labelledby="g-term-t2" hidden>/);
  assert.match(demo, /<div class="ch-drawer-mode g-term-mode">/);
});

test('a row of panes outside a split\'s grid, and the side pane laid out in it: over the other at the row\'s end, or alone', async () => {
  const { SPLIT_PARTS, splitSideClass } = await import('../components/split-pane/markup.ts');
  assert.equal(SPLIT_PARTS.row, 'ch-split-row');
  assert.equal(splitSideClass(), 'ch-split-side');
  assert.equal(splitSideClass({ alone: true }), 'ch-split-side ch-split-side--alone');
  const css = cssFor(['split-pane']);
  assert.equal(rule(css, '.ch-split-row'), 'position: relative; display: flex; flex: 1 1 0; min-width: 0; min-height: 0;');
  assert.equal(rule(css, '.ch-split-side'), 'position: relative; display: flex; flex: none; flex-direction: column; min-width: 0; min-height: 0; background: none;');
  assert.equal(rule(css, '.ch-split-side[hidden]'), 'display: none;');
  assert.equal(rule(css, '.ch-split-side.is-over'), 'position: absolute; z-index: 2; top: 0; right: 0; bottom: 0; background: var(--surface-2); box-shadow: var(--shadow-dialog);');
  // Alone it grows past the width the product wrote on it, with no ground and no handle
  assert.equal(rule(css, '.ch-split-side--alone'), 'flex: 1 1 auto; width: auto; background: none;');
  assert.equal(rule(css, '.ch-split-side--alone > .ch-split-handle'), 'display: none;');
  const demo = read('components/split-pane/demo.html');
  assert.match(demo, /class="ch-split-side ch-split-side--alone g-split-side"/);
  assert.match(demo, /class="ch-split-side is-over g-split-side"/);
  assert.doesNotMatch(demo + read('components/split-pane/demo.css'), /g-split-row|g-split-doc/);
});

test('the workbench\'s frame is the library\'s: its root\'s states, a 52 px top bar with one rule under it, the right-hand column\'s row', async () => {
  const wb = await import('../components/workbench-shell/markup.ts');
  assert.equal(wb.wbClass(), 'ch-wb');
  assert.equal(wb.wbClass({ navFolded: true, drawerFolded: true }), 'ch-wb is-nav-folded is-drawer-folded');
  assert.equal(wb.wbClass({ navOpen: true, drawerOpen: true, full: true, windowButtons: true }), 'ch-wb ch-wb--window-buttons is-nav-open is-drawer-open is-full');
  assert.equal(wb.wbComposeClass({ home: true }), 'ch-wb-compose ch-wb-compose--home');
  assert.equal(wb.wbPageClass({ embedded: true }), 'ch-wb-page ch-wb-page--embedded');
  const parts = wb.WB_PARTS as Record<string, string>;
  for (const [key, name] of Object.entries({ overview: 'ch-wb-overview', mode: 'ch-wb-mode', modes: 'ch-wb-modes', headStart: 'ch-wb-head-start', sideChrome: 'ch-wb-side-chrome', welcome: 'ch-wb-welcome', welcomeFiles: 'ch-wb-welcome-files', wherePath: 'ch-wb-where-path', home: 'ch-wb-home', page: 'ch-wb-page', catalogs: 'ch-wb-catalogs', brandButton: 'ch-wb-brand-button' })) assert.equal(parts[key], name, key);
  // The note that left the grid to the product is gone
  assert.doesNotMatch(read('components/workbench-shell/markup.ts'), /grid stays the product's/);
  const css = cssFor(['workbench-shell', 'composer']);
  // Its height is its parent's, not the viewport's; the head row 52 px, one hairline under the head
  assert.match(rule(css, '.ch-wb')!, /--wb-h: 100%; --wb-head-h: 52px;/);
  assert.match(rule(css, '.ch-wb-layout')!, /grid-template-rows: var\(--wb-head-h\) minmax\(0, 1fr\); height: 100%;/);
  assert.match(css, /\n\.ch-wb-head \{ container: ch-wb-head \/ inline-size; [^}]*height: var\(--wb-head-h\);[^}]*box-shadow: inset 0 -1px 0 var\(--line-hairline\); \}/);
  assert.doesNotMatch(read('components/workbench-shell/style.css'), /height: 48px|top: 48px|48px minmax/);
  assert.equal(rule(css, '.ch-wb:has(.ch-split-handle.is-dragging) .ch-wb-layout'), 'transition: none;');
  // The head's start keeps its room; the drawer buttons narrow and never wrap
  assert.equal(rule(css, '.ch-wb-head-start'), 'display: flex; flex: 1 1 100px; align-items: center; gap: 8px; min-width: 100px;');
  assert.match(rule(css, '.ch-wb-modes')!, /flex: 1 1 auto;[^}]*overflow-x: auto; overflow-y: hidden; scrollbar-width: none;/);
  assert.match(css, /@container ch-wb-head \(width < 1120px\) \{ \.ch-wb-modes > \.ch-icon-btn \{ max-width: 29px; \} \}/);
  assert.match(css, /\.ch-wb-modes > \.ch-icon-btn \{ max-width: 23px; \}/);
  // The window's buttons: the side column's first row as tall as the head, the two move the window, the head starts after them
  assert.equal(rule(css, '.ch-wb-side-chrome'), 'flex: none; height: 12px;');
  assert.equal(rule(css, '.ch-wb--window-buttons .ch-wb-side-chrome'), 'height: var(--wb-head-h);');
  assert.match(css, /\.ch-wb--window-buttons :is\(\.ch-wb-side-chrome, \.ch-wb-head\) \{ -webkit-app-region: drag; app-region: drag; \}/);
  assert.equal(rule(css, '.ch-wb--window-buttons.is-nav-folded .ch-wb-head'), 'padding-left: var(--wb-buttons-w);');
  // The right-hand column: the overview's 380 px, the mode the rest; the full view
  assert.equal(rule(css, '.ch-wb-overview'), 'flex: none; width: var(--inspector-width); min-width: 0; min-height: 0;');
  assert.equal(rule(css, '.ch-wb-overview.is-over'), 'flex: 1 1 auto; width: 100%;');
  assert.equal(rule(css, '.ch-wb-mode'), 'display: flex; flex: 1 1 0; flex-direction: column; min-width: 0; min-height: 0;');
  assert.match(css, /\.ch-wb\.is-full \.ch-wb-main \{ grid-column: 2 \/ -1; grid-row: 3; \}/);
  // Pages: the welcome, the new session page and its tall box, a page and its embedded form, a catalog's grid
  assert.match(rule(css, '.ch-wb-welcome')!, /gap: 19px; min-width: 0; padding: 75px 10px 65px;/);
  assert.match(rule(css, '.ch-wb-where-path')!, /direction: rtl;/);
  assert.equal(rule(css, '.ch-wb-compose--home'), '--composer-input-min: 92px; width: min(680px, 100%); margin: 0 auto; padding: 8px 28px 48px;');
  assert.match(css, /min-height: var\(--composer-input-min, 22px\);/);
  assert.equal(rule(css, '.ch-wb-page'), 'flex: 1; min-width: 0; min-height: 0; padding: 32px 36px 60px; overflow: auto;');
  assert.equal(rule(css, '.ch-wb-page.ch-wb-page--embedded'), 'flex: none; padding: 0; overflow: visible;');
  assert.equal(rule(css, '.ch-wb-catalogs'), 'display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: 27px; min-height: 420px;');
  assert.match(rule(css, '.ch-wb-brand-button')!, /display: flex; flex: 1; align-items: center; gap: 8px;/);
  // The steps fall where the workbench's do (max-width 1100 / 1200 / 760 px, so at those widths too), so taking the frame
  // changes nothing at a window of exactly that width
  assert.match(css, /@container ch-wb \(width <= 1100px\) \{\n  \.ch-wb-modes > \.ch-icon-btn \{ max-width: 27px; \}[^@]*\.ch-wb-head \.ch-wb-where \{ display: none; \}/);
  assert.match(css, /@container ch-wb \(width <= 1200px\) \{ \.ch-wb-page \{ padding: 28px 24px; \} \}\n@container ch-wb \(width <= 760px\) \{ \.ch-wb-page \{ padding: 23px 17px; \} \}/);
  assert.match(css, /@container ch-wb \(width <= 1200px\) \{ \.ch-wb-catalogs \{ grid-template-columns: 180px minmax\(0, 1fr\); gap: 20px; \} \}/);
  assert.match(css, /@media \(width < 761px\) \{\n  \.ch-wb-catalogs, \.ch-wb-page--embedded \.ch-wb-catalogs \{ grid-template-columns: minmax\(0, 1fr\); gap: 25px; \}[^}]*\}\n  \.ch-wb-catalogs > \.ch-wb-catalog-detail \{ padding-top: 20px; \}/);
  assert.doesNotMatch(css, /@container ch-wb \(width < 1(100|200)px\)/);
  // The gallery draws them with the parts, not with its own classes
  const demo = read('components/workbench-shell/demo.html') + read('components/workbench-shell/card.html');
  for (const name of ['ch-wb-overview', 'ch-wb-mode', 'ch-wb-modes', 'ch-wb-head-start', 'ch-wb-side-chrome', 'ch-wb-welcome', 'ch-wb-welcome-files', 'ch-wb-where-path', 'ch-wb-home', 'ch-wb-compose--home', 'ch-wb-page', 'ch-wb-page--embedded', 'ch-wb-catalogs', 'ch-wb-brand-button', 'ch-wb--window-buttons']) assert.match(demo, new RegExp(`class="(?:[^"]* )?${name}(?: [^"]*)?"`), name);
  assert.doesNotMatch(demo + read('components/workbench-shell/demo.css'), /[\s".]g-wbs-(modes|welcome|files|path|folder|catalog-list|catalog(?![\w-]))/);
  for (const page of ['show-circle', 'show-agents']) assert.match(read(`showcase/${page}.html`), /<nav class="ch-wb-modes" aria-label="工作抽屉">/);
});

test('the radii the components wrote as literals are tokens with the same values, and the components use them', async () => {
  const { conformance } = await import('../lib/conformance.mjs');
  const tokens = JSON.parse(read('tokens.json')).radius.tokens as { name: string; value: string }[];
  const value = (name: string) => tokens.find((t) => t.name === name)?.value;
  assert.deepEqual([value('radius-2xs'), value('radius-panel'), value('radius-2xl')], ['2px', '12px', '16px']);
  assert.ok(['2px', '12px', '16px'].every((v) => conformance().tokens.radii.includes(v)));
  const { readdirSync } = await import('node:fs');
  for (const id of readdirSync(new URL('../components/', import.meta.url))) {
    for (const sheet of ['style.css', 'skin.css']) {
      let css = '';
      try { css = read(`components/${id}/${sheet}`); } catch { continue; }
      for (const [decl] of css.matchAll(/border-(?:(?:top|bottom)-(?:left|right)-)?radius:[^;}]*/g)) assert.doesNotMatch(decl, /(?<![\w.-])(2|12|16)px\b/, `${id}/${sheet}: ${decl}`);
    }
  }
  assert.match(rule(cssFor(['composer']), '.ch-composer-queue')!, /border-radius: var\(--radius-panel\);/);
  assert.match(cssFor(['link']), /border-radius: var\(--radius-2xs\);/);
});

test('the goal has two places, never both: the overview\'s card, whose frame is the overview\'s, and a line in a frame of its own over the message box', async () => {
  const { goalClass, GOAL_PARTS } = await import('../components/goal/markup.ts');
  assert.equal(goalClass(), 'ch-goal');
  assert.equal(goalClass({ above: true }), 'ch-goal ch-goal--above');
  const products = JSON.parse(read('products/workbench.json')).components as string[];
  assert.ok(products.includes('goal'));
  const css = read('components/goal/style.css');
  // The line's own frame has the measure of the queue's above it, and is not drawn with the queue's class
  const queue = rule(read('components/composer/style.css'), '.ch-composer-queue')!;
  for (const declaration of rule(css, '.ch-goal-line, .ch-goal-panel')!.split(';').map((d) => d.trim()).filter(Boolean)) assert.ok(queue.includes(declaration), declaration);
  assert.doesNotMatch(css, /ch-composer|ch-overview-card/);
  // The mark is quiet, and in the information colour only while the goal is active
  assert.equal(rule(css, '.ch-goal-line > .ch-i'), 'color: var(--text-tertiary);');
  assert.equal(rule(css, '.ch-goal-line[data-state="active"] > .ch-goal-mark'), 'color: var(--status-info);');
  assert.equal(rule(css, '.ch-goal-mark > circle[r="1"]'), 'r: 4px; fill: currentColor; stroke: none;');
  // The demo draws every part, in both places, and only the two states
  const demo = read('components/goal/demo.html');
  for (const name of Object.values(GOAL_PARTS)) assert.match(demo, new RegExp(`class="(?:[^"]* )?${name}(?: [^"]*)?"|\\{\\{i [^}]*${name}\\}\\}`), name);
  assert.deepEqual([...new Set([...demo.matchAll(/class="ch-goal-line"[^>]*data-state="([^"]*)"/g)].map((m) => m[1]))].sort(), ['active', 'paused']);
  // The text of an active goal cannot be changed, so nothing there offers to; loops alone have no mark and no button
  for (const [, card] of demo.matchAll(/<section class="ch-overview-card"[^>]*>([\s\S]*?)<\/section>/g)) if (card.includes('执行中 ·')) assert.doesNotMatch(card, />修改</);
  for (const [, line] of demo.matchAll(/<section class="ch-goal-line" aria-label="循环"[^>]*>([\s\S]*?)<\/section>/g)) assert.doesNotMatch(line, /<button|ch-goal-mark/);
  // Its card stands between the environment and the context
  const heads = [...read('components/overview-panel/demo.html').split('</demo>')[0].matchAll(/ch-overview-head">([^{<]+)/g)].map((m) => m[1]);
  assert.deepEqual(heads, ['环境', '目标', '上下文', '用量', '进行中', '后台任务', '产出', '改动']);
});

test('the plan\'s usage is the body of an overview card: a row for each limit, its bar the thin meter, used up in words', async () => {
  const { usageClass, USAGE_PARTS } = await import('../components/plan-usage/markup.ts');
  const { meterClass } = await import('../components/meter/markup.ts');
  assert.equal(usageClass(), 'ch-usage');
  const products = JSON.parse(read('products/workbench.json')).components as string[];
  assert.ok(products.includes('plan-usage'));
  // The card and the bar belong to the overview and the meter; only their place among the words is this component's
  const css = read('components/plan-usage/style.css');
  assert.doesNotMatch(css, /ch-overview|ch-meter/);
  const demo = read('components/plan-usage/demo.html');
  for (const name of Object.values(USAGE_PARTS)) assert.match(demo, new RegExp(`class="(?:[^"]* )?${name}(?: [^"]*)?"`), name);
  const rows = [...demo.matchAll(/<li class="ch-usage-row"([^>]*)>([\s\S]*?)<\/li>/g)];
  assert.ok(rows.length >= 12);
  for (const [, attributes, row] of rows) {
    const used = Number(row.match(/aria-valuenow="(\d+)"/)![1]);
    const state = used >= 100 ? ' data-state="over"' : used >= 80 ? ' data-state="near"' : '';
    assert.equal(attributes, state, row);
    assert.ok(row.includes(`<span class="${meterClass({ thin: true })}"${state}>`), row);
    // The number as the service gives it, and the words where nothing is left; the meter says both, and when it starts again
    assert.ok(row.includes(`<span class="ch-usage-pct">${used >= 100 ? '已用完' : `${used}%`}</span>`), row);
    const reset = row.match(/<span class="ch-usage-reset"[^>]*>([^<]*)<\/span>/)![1];
    assert.ok(row.includes(`aria-valuetext="${used >= 100 ? '已用完' : `已用 ${used}%`}，${reset}"`), row);
  }
});

test('the compose area keeps the transcript its share, and in it the queued messages scroll under their heading', () => {
  const css = cssFor(['workbench-shell', 'composer', 'goal']);
  assert.equal(rule(css, '.ch-wb-compose:not(.ch-wb-compose--home)'), 'display: flex; flex-direction: column; max-height: 58%;');
  assert.equal(rule(css, '.ch-wb-compose:not(.ch-wb-compose--home) > :not([popover])'), 'width: 100%;');
  // A goal's form over the box: a larger share, and the rest of the area gives way before it
  assert.equal(rule(css, '.ch-wb-compose:has(> .ch-goal--above > .ch-goal-panel)'), 'max-height: 76%;');
  assert.equal(rule(css, '.ch-wb-compose:has(> .ch-goal--above > .ch-goal-panel) > :not(.ch-goal--above)'), 'flex-shrink: 1000000;');
  // In full view the area is all there is in its row: a share of its own height would squeeze it
  assert.match(css, /\n  \.ch-wb\.is-full \.ch-wb-compose \{ max-height: 58vh; \}/);
  assert.match(css, /\n  \.ch-wb\.is-full \.ch-wb-compose:has\(> \.ch-goal--above > \.ch-goal-panel\) \{ max-height: calc\(\(100vh - var\(--wb-head-h\)\) \* \.76\); \}/);
  assert.match(rule(css, '.ch-composer-queue')!, /^display: flex; flex-direction: column; min-height: calc\(32px \+ var\(--type-shift\)\);/);
  assert.equal(rule(css, '.ch-composer-queue > :is(summary, .ch-composer-queue-head), .ch-composer-queue-foot'), 'flex: none;');
  assert.match(rule(css, '.ch-composer-queue-list')!, /^flex: 0 1 auto; min-height: 0; [^}]*overflow-y: auto;/);
});

test('a field for one short value beside its name, and a bare textarea that grows with what is typed', async () => {
  const { fieldClass, controlClass } = await import('../components/text-field/markup.ts');
  assert.equal(fieldClass(), 'ch-field');
  assert.equal(fieldClass({ inline: true }), 'ch-field ch-field--inline');
  assert.equal(fieldClass({ short: true }), 'ch-field ch-field--short');
  assert.equal(controlClass({ block: true, grow: true }), 'ch-control ch-control--block ch-control--grow');
  const css = read('components/text-field/style.css');
  assert.equal(rule(css, '.ch-field--short > :is(.ch-input, .ch-control)'), 'flex: 0 1 var(--field-short-w, 160px);');
  // Its height follows the words, not its width
  assert.match(rule(css, 'textarea.ch-control--grow')!, /width: 100%; [^}]*resize: none; field-sizing: content;$/);
  // After the plain textarea's rule, which lets it be dragged
  assert.ok(css.indexOf('textarea.ch-control--grow {') > css.indexOf('textarea.ch-control {'));
});
