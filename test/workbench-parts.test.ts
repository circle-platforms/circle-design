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
  assert.equal(rule(css, '.ch-split-side'), 'position: relative; display: flex; flex: none; flex-direction: column; min-width: 0; min-height: 0; background: var(--surface-2);');
  assert.equal(rule(css, '.ch-split-side[hidden]'), 'display: none;');
  assert.equal(rule(css, '.ch-split-side.is-over'), 'position: absolute; z-index: 2; top: 0; right: 0; bottom: 0; box-shadow: var(--shadow-dialog);');
  // Alone it grows past the width the product wrote on it, with no ground and no handle
  assert.equal(rule(css, '.ch-split-side--alone'), 'flex: 1 1 auto; width: auto; background: none;');
  assert.equal(rule(css, '.ch-split-side--alone > .ch-split-handle'), 'display: none;');
  const demo = read('components/split-pane/demo.html');
  assert.match(demo, /class="ch-split-side ch-split-side--alone g-split-side"/);
  assert.match(demo, /class="ch-split-side is-over g-split-side"/);
  assert.doesNotMatch(demo + read('components/split-pane/demo.css'), /g-split-row|g-split-doc/);
});
