// The console's small pieces: the detail column's head and foot, banners, toasts, code blocks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { h, toHtml } from '../lib/markup.ts';
import { inspectorHead, inspectorFoot } from '../components/inspector/markup.ts';
import { banner } from '../components/banner/markup.ts';
import { toast } from '../components/toast/markup.ts';
import { codeBlock } from '../components/code-block/markup.ts';
import { client, clientMark } from '../components/client-mark/markup.ts';
import { mark } from '../components/logo/markup.ts';
import { requirements } from '../components/requirement-row/markup.ts';
import { timeline } from '../components/timeline/markup.ts';
import { navigation } from '../components/sidebar/markup.ts';

test('the detail column\'s head: the kind as a tag and the state on one line, the title, the facts under it', () => {
  assert.equal(toHtml(inspectorHead({ kind: '成员', state: h('span', { class: 'ch-badge' }, '已停用'), title: '张三', titleAttrs: { 'data-evidence': true } })),
    '<div class="ch-inspector-head"><div class="ch-inspector-top"><p class="ch-inspector-facts"><span class="ch-tag">成员</span><span class="ch-badge">已停用</span></p></div><h2 class="ch-inspector-title" data-evidence>张三</h2></div>');
  assert.equal(toHtml(inspectorHead({ title: '等待发布中' })), '<div class="ch-inspector-head"><h2 class="ch-inspector-title">等待发布中</h2></div>');
  assert.match(toHtml(inspectorHead({ title: 't', facts: '11-03 14:20' })), /<\/h2><p class="ch-inspector-facts">11-03 14:20<\/p><\/div>$/);
  assert.equal(toHtml(inspectorFoot({ children: h('a', { href: '#v' }, '版本记录') })), '<footer class="ch-inspector-foot"><a href="#v">版本记录</a></footer>');
});

test('a banner: the tone\'s band and icon, the words, at most the actions', () => {
  const out = toHtml(banner({ tone: 'warn', title: '2 条来源待验证', text: '验证后才能分享。', role: 'status' }));
  assert.match(out, /^<div class="ch-banner ch-banner--warn" role="status"><div class="ch-banner-in"><svg class="ch-i ch-banner-icon" width="16" height="16"/);
  assert.match(out, /<p class="ch-banner-body"><strong class="ch-banner-title">2 条来源待验证<\/strong> <span class="ch-banner-text">验证后才能分享。<\/span><\/p><\/div><\/div>$/);
  assert.match(toHtml(banner({ text: '未知' })), /^<div class="ch-banner"><div class="ch-banner-in">/, 'no tone: the neutral band');
});

test('a toast: the tone on the element, its icon, the words', () => {
  assert.match(toHtml(toast({ tone: 'pass', text: '已保存', attrs: { role: 'status' } })), /^<div class="ch-toast" data-tone="pass" role="status"><svg class="ch-i ch-toast-icon"[^>]*>.*<\/svg><div class="ch-toast-body"><p class="ch-toast-text">已保存<\/p><\/div><\/div>$/);
});

test('a code block keeps each line and escapes the text; wrapped, it says so', () => {
  assert.match(toHtml(codeBlock({ code: 'a', wrap: true })), /^<figure class="ch-code ch-code--plain ch-code--wrap">/);
  assert.equal(toHtml(codeBlock({ code: '{\n  "url": "<x>"\n}\n' })),
    '<figure class="ch-code ch-code--plain"><pre class="ch-code-body"><code><span class="ch-code-line">{</span>\n<span class="ch-code-line">  &quot;url&quot;: &quot;&lt;x&gt;&quot;</span>\n<span class="ch-code-line">}</span></code></pre></figure>');
});

test('the bar of checked rows without script: the count read out when it changes, the actions at its end, shown only while a box is checked', async () => {
  const { bulkBar, bulkBarClass } = await import('../components/bulk-bar/markup.ts');
  assert.equal(toHtml(bulkBar({ auto: true, count: h('span', { 'data-bulk-count': true }, '已选条目'), actions: h('button', { type: 'submit' }, '分享') })),
    '<div class="ch-bulkbar ch-bulkbar--auto"><span class="ch-bulkbar-count" role="status"><span data-bulk-count>已选条目</span></span><div class="ch-bulkbar-actions"><button type="submit">分享</button></div></div>');
  // Named (for three actions or more), it is a toolbar.
  assert.match(toHtml(bulkBar({ label: '对已选条目的操作', count: '已选 2 条', actions: '' })), /^<div class="ch-bulkbar" role="toolbar" aria-label="对已选条目的操作">/);
  assert.equal(bulkBarClass({ sticky: true }), 'ch-bulkbar ch-bulkbar--sticky');
  const { cssFor } = await import('../lib/render.mjs');
  assert.match(cssFor(['bulk-bar']), /:not\(:has\(input\[type="checkbox"\]:checked\)\) > \.ch-bulkbar--auto \{ display: none; \}/);
});

test('a card\'s flush body: a table, a list and an empty state each in their own flush form, lined up with the card', async () => {
  const { table, tableWrapClass } = await import('../components/data-table/markup.ts');
  const { list, listClass } = await import('../components/list-row/markup.ts');
  const { emptyState, emptyClass } = await import('../components/empty-state/markup.ts');
  assert.match(toHtml(table({ label: 'T', flush: true, width: 'content', columns: [{ head: 'A', primary: true }], rows: [{ cells: [{ value: 'a' }] }] })),
    /^<div class="ch-table-wrap ch-table-wrap--flush ch-table-wrap--content"><div class="ch-table-scroll"[^>]*><table class="ch-table"><caption class="ch-visually-hidden">T<\/caption><thead><tr><th scope="col">A<\/th><\/tr><\/thead><tbody><tr><td class="is-primary">a<\/td>/);
  assert.equal(tableWrapClass({ flush: true, fold: true }), 'ch-table-wrap ch-table-wrap--flush ch-table-wrap--fold');
  assert.equal(toHtml(list({ lined: true, wrap: true, flush: true, children: [] })), '<ul class="ch-list ch-list--lined ch-list--wrap ch-list--flush"></ul>');
  assert.equal(listClass({ flush: true }), 'ch-list ch-list--flush');
  assert.equal(toHtml(emptyState({ card: true, title: '尚无' })), '<div class="ch-empty ch-empty--card"><p class="ch-empty-title">尚无</p></div>');
  assert.equal(emptyClass({ compact: true, card: true }), 'ch-empty ch-empty--compact ch-empty--card');
  // The first and last cells stand off the edge by the frame's edge: 14 px, and the card's 20 px in a flush table.
  const { cssFor } = await import('../lib/render.mjs');
  const css = cssFor(['data-table', 'list-row', 'empty-state']);
  assert.match(css, /\.ch-table-wrap--flush \{ --table-bg: transparent; --table-edge: 20px;/);
  assert.match(css, /\.ch-table :is\(th, td\):first-child \{ padding-left: var\(--table-edge, 14px\); \}/);
  assert.match(css, /\.ch-list--flush > \.ch-row \{ padding: 12px 20px; border-radius: 0; \}/);
  assert.match(css, /\.ch-empty--card \{ padding: var\(--space-5\); \}/);
});

test('a page nobody is signed in to: one panel, the brand, the head, the body and the foot, wide when asked', async () => {
  const { signInShell } = await import('../components/app-shell/markup.ts');
  assert.equal(toHtml(signInShell({ brand: h('div', { class: 'ch-brand' }), head: h('header', null, 'H'), body: h('form', null, 'F'), bodyAttrs: { 'data-sign-in-content': true }, foot: 'T', wide: true, attrs: { 'data-sign-in': true } })),
    '<main class="ch-app-signin ch-app-signin--wide" data-sign-in><div class="ch-brand"></div><header>H</header><div class="ch-app-signin-body" data-sign-in-content><form>F</form></div><footer class="ch-app-signin-foot">T</footer></main>');
  assert.equal(toHtml(signInShell({ brand: 'B', body: 'C' })), '<main class="ch-app-signin">B<div class="ch-app-signin-body">C</div></main>');
  const { cssFor } = await import('../lib/render.mjs');
  const css = cssFor(['app-shell', 'text-field', 'error-state']);
  assert.match(css, /body:has\(> \.ch-app-signin\) \{ display: flex; min-height: 100vh;/);
  assert.match(css, /\.ch-app-signin-body form \{ display: flex; flex-direction: column; gap: var\(--space-4\); margin: 0; \}/);
  assert.match(css, /\.ch-field-error \{[^}]*overflow-wrap: anywhere; \}/);
  assert.match(css, /\.ch-error-title \{[^}]*overflow-wrap: anywhere; \}/);
});

test('accessibility in the components: values break anywhere, the scroll region holds its hidden words, forced colours keep lines', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  const css = cssFor(['description-list', 'data-table', 'text-field', 'segmented', 'sidebar']);
  assert.match(css, /\.ch-kv dd \{[^}]*overflow-wrap: anywhere; \}/);
  assert.match(css, /\.ch-table-scroll \{ position: relative; overflow: auto;/);
  // The field in a box and the bare one alike
  assert.match(css, /\.ch-input, \.ch-control \{ border: 1px solid ButtonText; \}/);
  assert.match(css, /\.ch-input:focus-within, \.ch-control:focus \{ outline: 2px solid Highlight; outline-offset: 1px; \}/);
  assert.match(css, /\.ch-seg > button:is\(\[aria-checked="true"\], \[aria-pressed="true"\]\) \{ color: HighlightText; outline: 1px solid Highlight; outline-offset: -1px; \}/);
  assert.match(css, /\.ch-nav-item\[aria-current\] \{ outline: 1px solid Highlight; outline-offset: -1px; \}/);
});

test('a table frame as wide as its region, a meta line under a cell\'s words, a legible reload', async () => {
  const { table, tableWrapClass } = await import('../components/data-table/markup.ts');
  assert.match(toHtml(table({ label: 'T', legible: true, columns: [{ head: 'A' }], rows: [{ cells: [{ value: 'a' }] }] })), /^<div class="ch-table-wrap ch-table-wrap--legible"><div class="ch-table-scroll"/);
  assert.equal(tableWrapClass({ content: true, legible: true }), 'ch-table-wrap ch-table-wrap--content ch-table-wrap--legible');
  const { cssFor } = await import('../lib/render.mjs');
  const css = cssFor(['data-table']);
  assert.match(css, /\.ch-table-wrap \{[^}]*width: 100%;\s+min-width: 0;\s+max-width: 100%;/);
  assert.match(css, /\.ch-table td > p\.ch-meta \{ margin: 2px 0 0; \}/);
  assert.match(css, /\.ch-table-wrap--legible\[aria-busy="true"\] tbody \{ opacity: \.9; \}/);
});

test('a command copied as one selects whole; the detail column\'s foot pads its buttons less', async () => {
  assert.match(toHtml(codeBlock({ code: 'a', wrap: true, selectAll: true })), /^<figure class="ch-code ch-code--plain ch-code--wrap ch-code--select-all">/);
  const { cssFor } = await import('../lib/render.mjs');
  const css = cssFor(['code-block', 'inspector']);
  assert.match(css, /\.ch-code--select-all \.ch-code-body \{ user-select: all; \}/);
  assert.match(css, /\.ch-inspector-foot :is\(a, button\) \{ --btn-px: var\(--space-2\); \}/);
});

test('states that must read 3:1: a pressed chip and a checked option keep a focus-colour line; a row\'s time strengthens', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  const css = cssFor(['filter-chip', 'segmented', 'list-row']);
  assert.match(css, /\.ch-chip\[aria-pressed="true"\], \.ch-chip\[aria-current="true"\], \.ch-chip\.is-active \{ background: var\(--surface-pressed\); box-shadow: inset 0 0 0 1px var\(--focus-ring\); color: var\(--text-primary\); \}/);
  assert.match(css, /\.ch-seg:not\(\.is-ready\) > button:is\(\[aria-checked="true"\], \[aria-pressed="true"\]\) \{ background: var\(--surface-2\); box-shadow: inset 0 0 0 1px var\(--focus-ring\); \}/);
  assert.match(css, /\.ch-seg\.is-ready::before \{[^}]*box-shadow: inset 0 0 0 1px var\(--focus-ring\);/);
  assert.doesNotMatch(css, /--seg-lift/);
  assert.match(css, /\.ch-row:hover \.ch-row-time, \.ch-row\.is-selected \.ch-row-time, \.ch-row\.is-checked \.ch-row-time \{ color: var\(--text-secondary\); \}/);
});

test('notes and heads read one step larger where the product asks: data-notes="small" on its root, nothing else changes', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  const css = cssFor(['list-row', 'breadcrumb', 'stat', 'chart-parts', 'text-field', 'tooltip', 'data-table', 'section', 'tech-details']);
  // By default the notes are the caption size and the heads the label style, as before.
  assert.match(css, /--t-note: var\(--t-caption\);\n  --t-head: var\(--t-label\);/);
  assert.match(css, /\[data-notes="small"\] \{\n  --t-note: var\(--t-small\);\n  --t-head: 500 calc\(13px \+ var\(--type-shift\)\)\/calc\(18px \+ var\(--type-shift\)\) var\(--font-sans\);\n\}/);
  for (const selector of ['.ch-meta', '.ch-row-meta', '.ch-crumbs', '.ch-stat-label', '.ch-stat-note, .ch-stat-foot', '.ch-figure-note', '.ch-legend', '.ch-field-hint', '.ch-field-error', 'details.ch-figure-tableview > summary', '.ch-tech > summary']) {
    assert.match(css, new RegExp(`\\n${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{[^}]*font: var\\(--t-note\\);`), selector);
  }
  assert.match(css, /\.ch-tip-bubble \{[^}]*font: var\(--t-note\);\n  font-weight: 400;/);
  assert.match(css, /\.ch-table th \{[^}]*font: var\(--t-head\);\n  letter-spacing: var\(--t-label-ls\);/);
  assert.match(css, /\.ch-table th\.is-num \{ font: var\(--t-head\); letter-spacing: var\(--t-label-ls\); \}/);
  assert.match(css, /\.ch-section-label \{[^}]*font: var\(--t-head\); letter-spacing: var\(--t-label-ls\);/);
  // The other caption and label text stays where it was: the stat's unit and the field's label are 13px already.
  assert.match(css, /\.ch-stat-value small, \.ch-stat-unit \{ font: 500 calc\(13px/);
  assert.doesNotMatch(css, /\.ch-field-opt \{[^}]*--t-note/);
});

test('a row that opens a page as a whole points as a link while scripting is on; its href is the product script\'s to follow', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  const { table } = await import('../components/data-table/markup.ts');
  assert.match(toHtml(table({ label: '任务', columns: [{ head: '任务' }], rows: [{ cells: [{ value: 'a' }], href: '/console/runs/r1' }] })), /<tr data-row-href="\/console\/runs\/r1"><td>a<\/td><\/tr>/);
  assert.match(cssFor(['data-table']), /@media \(scripting: enabled\) \{ \.ch-table tbody tr\[data-row-href\] \{ cursor: pointer; \} \}/);
});

test('a marked value is edged as well as tinted: its tint alone is about 1.3:1 against the ground', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  assert.match(cssFor(['source-block']), /\.ch-source-quote mark, \.ch-source-mark \{[^}]*outline: 1px solid var\(--focus-ring\); scroll-margin-block: var\(--space-4\);/);
});

test('the frame: a detail page keeps its level-one heading where the detail stands alone; the skip target draws no ring', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  const { appShell } = await import('../components/app-shell/markup.ts');
  const out = toHtml(appShell({ detail: true, nav: h('nav', null), main: 'm', mainAttrs: { id: 'main', tabindex: '-1' }, skip: '跳到主要内容', side: { label: '详情', heading: '知识库', content: h('div', { class: 'ch-inspector' }) } }));
  assert.match(out, /<aside class="ch-app-side" aria-label="详情"><h1 class="ch-visually-hidden ch-app-heading">知识库<\/h1><div class="ch-inspector"><\/div><\/aside>/);
  assert.doesNotMatch(toHtml(appShell({ nav: 'n', main: 'm', side: { label: '概况', content: 'c' } })), /<h1/, 'no heading unless asked');
  const css = cssFor(['app-shell']);
  assert.match(css, /\.ch-app-heading \{ display: none; \}\n@container ch-app \(width < 1180px\) \{ \.ch-app\.is-detail \.ch-app-heading \{ display: block; \} \}/);
  assert.match(css, /\.ch-app-pane\[tabindex="-1"\]:focus \{ outline: none; \}/);
});

test('pages without element rules of their own: hidden stays hidden, bold is 600, code reads monospaced and pre wraps', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  const css = cssFor([]);
  assert.match(css, /\[hidden\]:where\(:not\(\[hidden="until-found"\]\)\) \{ display: none !important; \}/);
  assert.match(css, /\nb, strong \{ font-weight: 600; \}/);
  assert.match(css, /\ncode, pre \{ font-family: var\(--font-mono\); \}\ncode \{ font-size: calc\(12px \+ var\(--type-shift\)\); overflow-wrap: anywhere; \}\npre \{ max-width: 100%; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; \}\npre code \{ font-size: inherit; overflow-wrap: inherit; \}/);
  // The workbench has element rules of its own and takes none of these.
  assert.doesNotMatch(cssFor([], { elements: false }), /\[hidden\]:where|b, strong \{/);
});

test('the workbench\'s element defaults: its reset layer before the design layer, in the library\'s tokens; never the console\'s', async () => {
  const { cssFor, workbenchSheet } = await import('../lib/render.mjs');
  const sheet = workbenchSheet(['button', 'text-field']);
  // Two layers, reset first: the workbench declares `@layer reset, design;` and its own rules stay unlayered.
  assert.deepEqual(sheet.match(/^@layer \w+/gm), ['@layer reset', '@layer design']);
  const reset = sheet.slice(sheet.indexOf('\n@layer reset {'), sheet.indexOf('\n@layer design {'));
  assert.match(reset, /\n:root \{ font-family: var\(--font-sans\); font-size: var\(--type-base\); color: var\(--text-primary\); background: var\(--surface-1\); font-synthesis: none; \}/);
  assert.match(reset, /\nbutton, input, textarea, select \{ font: inherit; color: inherit; \}\nbutton \{ border: 0; background: none; cursor: pointer; \}\nbutton:disabled \{ opacity: 0\.4; cursor: not-allowed; \}/);
  // The keyboard's ring, except on the library's fields and the message box, which draw their own.
  assert.match(reset, /\ntextarea:not\(\.ch-control, \.ch-input > textarea, \.ch-composer-input\):focus-visible,\nselect:focus-visible \{ outline: 2px solid var\(--focus-ring\); outline-offset: 2px; \}/);
  assert.match(reset, /\ninput, select, textarea \{ border: 1px solid var\(--line-control\); background: var\(--surface-sunken\); border-radius: var\(--radius-md\); padding: 8px 10px; min-width: 0; \}/);
  assert.match(reset, /\npre, code, kbd \{ font-family: var\(--font-mono\); \}\n::selection \{ background: var\(--surface-pressed\); \}\n\* \{ scrollbar-width: thin; scrollbar-color: var\(--line-hairline\) transparent; \}/);
  // The workbench's older names for the same values are not the library's.
  assert.doesNotMatch(reset, /var\(--(fg|bg|input|active|border|control-border|mono|ui-size)\b/);
  // The design layer holds what cssFor gives the workbench; the console's sheet has neither layer nor these rules.
  assert.ok(sheet.includes(`@layer design {\n${cssFor(['button', 'text-field'], { elements: false })}\n}`));
  assert.doesNotMatch(cssFor(['button', 'text-field']), /@layer|scrollbar-color: var\(--line-hairline\)|::selection \{ background: var\(--surface-pressed\); \}|button:disabled \{ opacity: 0\.4/);
});

test('the workbench\'s sheet ends with its components\' skins for Monaco and xterm, unlayered, each from a library class', async () => {
  const { cssFor, workbenchSheet } = await import('../lib/render.mjs');
  const ids = ['button', 'drawer', 'terminal'];
  const sheet = workbenchSheet(ids);
  const design = `@layer design {\n${cssFor(ids, { elements: false })}\n}\n`;
  assert.ok(sheet.includes(design));
  // What follows the design layer is in no layer: Monaco's and xterm's own rules are not, and the skins must beat them.
  const skins = sheet.slice(sheet.indexOf(design) + design.length);
  assert.doesNotMatch(skins, /@layer/);
  assert.match(skins, /\n\.ch-drawer-file-editor \.shadow-root-host,\n\.ch-drawer-file-editor \.suggest-widget \{ --vscode-cornerRadius-large: var\(--radius-lg\); --vscode-cornerRadius-medium: var\(--radius-sm\); --vscode-shadow-lg: var\(--shadow-popover\); font-family: var\(--font-sans\); \}/);
  // xterm's own rules are .xterm .xterm-…: a skin's selector is one class stronger, wherever the product loads xterm's sheet.
  assert.match(skins, /\n\.ch-term-screen \.xterm \.xterm-helper-textarea \{ left: 0; top: 0; width: 1px; height: 1px; opacity: 0; \}\n\.ch-term-screen \.xterm \.xterm-viewport \{ background: var\(--surface-1\); \}/);
  // A sheet without those components has no skins; the console's never has them, nor do the design layer's components.
  assert.ok(workbenchSheet(['button']).endsWith(`@layer design {\n${cssFor(['button'], { elements: false })}\n}\n`));
  assert.doesNotMatch(cssFor(ids), /\.suggest-widget|\.xterm/);
});

test('touch screens: summaries, tooltip triggers and check and radio rows reach 24px; fields read at 16px on touch and narrow', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  const css = cssFor(['tooltip', 'checkbox', 'radio']);
  assert.match(css, /@media \(pointer: coarse\) \{\n  summary \{ min-height: 24px; align-content: center; \}\n\}/);
  assert.match(css, /@media \(pointer: coarse\), \(max-width: 760px\) \{\n  :root :is\(input:not\(\[type="checkbox"\], \[type="radio"\], \[type="hidden"\]\), select, textarea\) \{ font-size: 16px; \}\n\}/);
  assert.match(css, /@media \(pointer: coarse\) \{ \.ch-tip \{ min-width: 24px; min-height: 24px; \} \}/);
  assert.match(css, /@media \(pointer: coarse\) \{ \.ch-check \{ min-height: 24px; \} \}/);
  assert.match(css, /@media \(pointer: coarse\) \{ \.ch-radio \{ min-height: 24px; \} \}/);
  // The workbench loads no element rules: the 16px fields of a narrow window are not its.
  assert.doesNotMatch(cssFor(['tooltip'], { elements: false }), /max-width: 760px\) \{\n  :root :is\(input/);
});

test('the message box reads at 16 px in a window as narrow as a phone\'s, whatever the base size, and wins over its own type', async () => {
  const { cssFor, workbenchSheet } = await import('../lib/render.mjs');
  const css = cssFor(['composer'], { elements: false });
  const narrow = '\n@media (max-width: 760px) { .ch-composer-input { font-size: 16px; } }';
  assert.ok(css.includes(narrow));
  // After the box's own type in the same layer (the workbench's design layer), so it is the one that holds.
  assert.ok(css.indexOf(narrow) > css.indexOf('\n.ch-composer-input {\n'));
  assert.ok(workbenchSheet(['composer']).includes(narrow));
});

test('a turn\'s own actions fade in 150 ms; an older turn\'s are unseen until the turn or its row is pointed at or one has the keyboard', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  const css = cssFor(['link', 'response'], { elements: false });
  // The same time and curve as before the library drew it (150 ms, ease); the duration token makes it 0 under reduced motion.
  assert.match(css, /\n\.ch-reply-actions > :is\(a, button\) \{ transition: opacity calc\(var\(--dur-fast\) \* 1\.25\) ease; \}/);
  assert.match(css, /\n\.ch-reply-actions\.is-quiet > :is\(a, button\) \{ opacity: 0; \}/);
  assert.match(css, /\n:is\(\.ch-reply, \.ch-reply-foot\):hover \.ch-reply-actions\.is-quiet > :is\(a, button\), \.ch-reply-actions\.is-quiet > :is\(a, button\):focus-visible \{ opacity: 1; \}/);
  // Its own transition outweighs the link's (0,1,1 over 0,1,0) wherever the two come in the sheet.
  assert.match(css, /\n\.ch-link \{[^}]*transition: text-decoration-color/);
});

test('a value that could not be read is written 未知 in the secondary colour at 600 (ch-unknown)', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  assert.match(cssFor([]), /\n\.ch-unknown \{ color: var\(--text-secondary\); font-weight: 600; \}/);
});

test('words that report a failure where no component says it read in the failure colour (ch-failed)', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  assert.match(cssFor([]), /\n\.ch-failed \{ color: var\(--status-fail-text\); \}/);
});

test('a product\'s own running text keeps the spacing of running text where its body asks for it (ch-running-text)', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  const css = cssFor([]);
  assert.match(css, /:where\(\.ch-running-text\) :is\(ul, ol\):is\(:not\(\[class\*="ch-"\]\), \.ch-meta, \.ch-list--lines, \.ch-list--plain\) \{ margin-block: 1em; \}\n:where\(\.ch-running-text\) h2:not\(\[class\]\) \{ margin-block: \.83em; \}\n:where\(\.ch-running-text\) h3:not\(\[class\]\) \{ margin-block: 1em; \}/);
  // Only the element rules carry it: the workbench, which has element rules of its own, does not.
  assert.doesNotMatch(cssFor([], { elements: false }), /ch-running-text/);
});

test('a list of short lines rather than rows: no marker, 10px apart, small secondary words, a time at a line\'s end on the right', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  const { listClass } = await import('../components/list-row/markup.ts');
  assert.equal(listClass({ lines: true }), 'ch-list ch-list--lines');
  const css = cssFor(['list-row']);
  assert.match(css, /\.ch-list--lines \{ gap: 10px; font: var\(--t-small\); color: var\(--text-secondary\); \}\n\.ch-list--lines > li \{ display: flex; align-items: baseline; gap: var\(--space-2\); min-width: 0; overflow-wrap: anywhere; \}\n\.ch-list--lines > li > time:last-of-type \{ margin-left: auto; \}/);
});

test('a plain list, neither rows nor lines: no marker, no indent, its items one under another (ch-list--plain)', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  const { listClass } = await import('../components/list-row/markup.ts');
  assert.equal(listClass({ plain: true }), 'ch-list ch-list--plain');
  assert.match(cssFor(['list-row']), /\.ch-list--plain \{ display: block; \}/);
});

test('what an opened row says first reads as one statement: body text, primary colour, at most 62 characters a line', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  const { ROW_PARTS } = await import('../components/list-row/markup.ts');
  assert.equal(ROW_PARTS.moreText, 'ch-row-more-text');
  assert.match(cssFor(['list-row']), /\.ch-row-more-text \{ margin: 0; max-width: 62ch; font: var\(--t-body\); color: var\(--text-primary\); \}/);
});

test('words kept on one line outside a table: a number with its unit, a count, a version\'s name (ch-nowrap)', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  assert.match(cssFor([]), /\n\.ch-nowrap \{ white-space: nowrap; \}/);
});

test('a textarea in a box starts as many lines high as its rows ask, from 5 to 12', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  const css = cssFor(['text-field']);
  for (const n of [5, 6, 7, 8, 9, 10, 11]) assert.match(css, new RegExp(`\\.ch-input:has\\(> textarea\\[rows="${n}"\\]\\) \\{ --ta-min: ${n}; \\}`), `rows ${n}`);
  assert.match(css, /\[rows="11"\]\)\) \{ --ta-min: 12; \}/);
  // 4 and the rest keep the 4 lines they had.
  assert.match(css, /\.ch-input:has\(> textarea:where\(\[rows\]:not\(\[rows="1"\], \[rows="2"\], \[rows="3"\]\)\)\) \{ --ta-min: 4; --ta-max: 24; \}/);
});

test('a field in a row takes the width its box gives it, so its own default width never props the box open', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  const css = cssFor(['text-field', 'search-field', 'browser', 'dropdown-menu', 'command-palette', 'share-panel']);
  assert.match(css, /\.ch-input > input, \.ch-input > textarea, \.ch-input > select \{\n  flex: 1;\n  width: 100%;\n  min-width: 0;/);
  for (const field of ['.ch-search-find > input', '.ch-browser-url > input', '.ch-menu-search > input', '.ch-cmdk-search input', '.ch-share-add input']) {
    assert.match(css, new RegExp(`${field.replace(/[.>]/g, (c) => '\\' + c)} \\{ flex: 1; width: 100%; min-width: `), field);
  }
});

test('a wrapper that adds no box, and the secondary bit of a cell that a narrow window drops', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  assert.match(cssFor([]), /\n\.ch-contents \{ display: contents; \}/);
  assert.match(cssFor(['data-table']), /@media \(max-width: 760px\) \{ \.ch-table \.ch-table-aside \{ display: none; \} \}/);
});

test('a banner\'s actions: extra-small ghost buttons, the step it asks for now an extra-small primary; facts or a form fill its body', async () => {
  const { bannerActionClass, BANNER_PARTS } = await import('../components/banner/markup.ts');
  assert.equal(bannerActionClass(), 'ch-btn ch-btn--ghost ch-btn--xs');
  assert.equal(bannerActionClass({ main: true }), 'ch-btn ch-btn--primary ch-btn--xs');
  assert.equal(BANNER_PARTS.body, 'ch-banner-body');
  const { cssFor } = await import('../lib/render.mjs');
  const css = cssFor(['banner', 'button', 'description-list']);
  // A body that holds facts or a form is a block: its parts one under another, 10 px apart, the actions row last.
  assert.match(css, /\ndiv\.ch-banner-body \{ display: flex; flex-direction: column; gap: 10px; min-width: 0; \}/);
  assert.match(css, /\n\.ch-actions \{ display: flex; flex-wrap: wrap; align-items: center; gap: var\(--space-2\); \}/);
  // A sentence's body stays a paragraph with no such layout.
  assert.doesNotMatch(css, /\n\.ch-banner-body \{[^}]*display: flex/);
  const { readFileSync } = await import('node:fs');
  const meta = JSON.parse(readFileSync(new URL('../components/banner/meta.json', import.meta.url), 'utf8'));
  assert.ok(meta.rules.some((rule: string) => rule.includes('bannerActionClass({ main: true })') && rule.includes('两到三个回答')));
  assert.ok(meta.rules.some((rule: string) => rule.includes('ch-kv') && rule.includes('ch-actions')));
  assert.doesNotMatch(meta.rules.join(''), /最多一个操作/);
});

test('the original shown in the page scrolls inside a region at most 55 % of the window high; a section in the sign-in panel stands as far from its body as the panel\'s blocks', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  const { SOURCE_PARTS } = await import('../components/source-block/markup.ts');
  assert.equal(SOURCE_PARTS.preview, 'ch-source-preview');
  assert.match(cssFor(['source-block']), /\n\.ch-source-preview \{ max-height: 55vh; overflow: auto; \}/);
  const css = cssFor(['section', 'app-shell']);
  assert.match(css, /\n\.ch-section \{ display: flex; flex-direction: column; gap: var\(--section-gap, 12px\); min-width: 0; \}/);
  assert.match(css, /\n\.ch-app-signin \{ --section-gap: var\(--space-4\);/);
});

test('sections stand 24 px apart in the main area and 20 px in a detail panel, by the spacing tokens; so do the detail column\'s blocks', async () => {
  const { cssFor } = await import('../lib/render.mjs');
  const css = cssFor(['section', 'inspector']);
  assert.match(css, /\n\.ch-sections \{ display: flex; flex-direction: column; gap: var\(--space-6\); min-width: 0; \}\n\.ch-sections--panel \{ gap: var\(--space-5\); \}/);
  assert.match(css, /\n\.ch-inspector \{\n  display: flex;\n  flex-direction: column;\n  gap: var\(--space-5\);/);
  assert.match(css, /\n\.ch-inspector-body \{ display: flex; flex-direction: column; gap: var\(--space-5\); min-height: 0; \}/);
  assert.doesNotMatch(css, /gap: 2[28]px/);
});

test('the foundation names its own small parts and the areas once, for products to take from circle-design/base', async () => {
  const { readFileSync } = await import('node:fs');
  const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  const { BASE, AREA } = await import('../lib/base.ts');
  const foundation = read('foundation/base.css') + read('foundation/elements.css') + read('foundation/workbench-elements.css');
  for (const [key, value] of Object.entries(BASE)) assert.match(foundation, new RegExp(`\\.${value}(?![a-z0-9-])`), key);
  const vars = read('foundation/vars.css');
  for (const [key, value] of Object.entries(AREA)) assert.match(vars, new RegExp(`\\.${value}(?![a-z0-9-])`), key);
  const { KV_PARTS } = await import('../components/description-list/markup.ts');
  assert.match(read('components/description-list/style.css'), new RegExp(`\\.${KV_PARTS.muted} \\{`));
  const { ERROR_PARTS } = await import('../components/error-state/markup.ts');
  assert.match(read('components/error-state/style.css'), new RegExp(`\\.${ERROR_PARTS.art} \\{`));
  // The package exports the file.
  const pkg = JSON.parse(read('package.json'));
  assert.deepEqual(pkg.exports['./base'], { types: './dist/lib/base.d.ts', default: './dist/lib/base.js' });
});

test('the classes the console still wrote by hand have names: each is defined in its component\'s style, and a class function returns what the component\'s markup writes', async () => {
  const { readFileSync } = await import('node:fs');
  const style = (id: string) => readFileSync(new URL(`../components/${id}/style.css`, import.meta.url), 'utf8');
  const defined = (id: string, names: readonly string[]) => { for (const name of names) for (const cls of name.split(' ')) assert.match(style(id), new RegExp(`\\.${cls}(?![a-z0-9-])`), `${id}: ${cls}`); };
  const { INSPECTOR_PARTS } = await import('../components/inspector/markup.ts');
  defined('inspector', Object.values(INSPECTOR_PARTS));
  const { statClass, statsClass, STAT_PARTS, stat, stats } = await import('../components/stat/markup.ts');
  defined('stat', [statClass(), statsClass({ compact: true, plain: true }), ...Object.values(STAT_PARTS)]);
  for (const flags of [{}, { compact: true }, { plain: true }, { compact: true, plain: true }]) assert.ok(toHtml(stats({ ...flags, items: [] })).startsWith(`<section class="${statsClass(flags)}"`), JSON.stringify(flags));
  assert.equal(toHtml(stat({ label: '名', value: '8', unit: '毫秒', note: '注' })), `<div class="${statClass()}"><span class="${STAT_PARTS.label}">名</span><span class="${STAT_PARTS.value}">8 <span class="${STAT_PARTS.unit}">毫秒</span></span><span class="${STAT_PARTS.note}">注</span></div>`);
  const { FIGURE_PARTS } = await import('../components/chart-parts/markup.ts');
  defined('chart-parts', Object.values(FIGURE_PARTS));
  const { cardClass, CARD_PARTS, tilesClass, boardClass } = await import('../components/card/markup.ts');
  assert.equal(cardClass(), 'ch-card');
  defined('card', [cardClass({ split: true }), CARD_PARTS.owed, CARD_PARTS.owedCount, tilesClass(), boardClass()]);
  const { refusalsClass, REFUSALS_PARTS } = await import('../components/refusal/markup.ts');
  defined('refusal', [refusalsClass(), ...Object.values(REFUSALS_PARTS)]);
  const { evidenceClass, EVIDENCE_PARTS } = await import('../components/evidence/markup.ts');
  defined('evidence', [evidenceClass(), ...Object.values(EVIDENCE_PARTS)]);
  const { avatarClass } = await import('../components/avatar/markup.ts');
  assert.equal(avatarClass(), 'ch-avatar');
  defined('avatar', [avatarClass({ size: 'xs' }), avatarClass({ size: 'sm', me: true }), avatarClass({ size: 'lg', off: true, more: true })]);
});

test('a page\'s script that makes a tip of an element already there takes the trigger\'s class and the bubble\'s from the library', async () => {
  const { readFileSync } = await import('node:fs');
  const { tip, tipClass, TIP_PARTS } = await import('../components/tooltip/markup.ts');
  assert.equal(tipClass(), 'ch-tip');
  assert.equal(tipClass({ start: true }), 'ch-tip ch-tip--start');
  assert.match(readFileSync(new URL('../components/tooltip/style.css', import.meta.url), 'utf8'), new RegExp(`\\.${TIP_PARTS.bubble} \\{`));
  // tip() writes the same bytes as before it took them from here.
  assert.equal(toHtml(tip({ label: 'L', text: 'T', id: 'i', start: true, className: 'x' })), '<span class="ch-tip ch-tip--start x" tabindex="0" aria-describedby="i">L<span class="ch-tip-bubble" id="i" role="tooltip" aria-hidden="true">T</span></span>');
});

test('a client\'s mark: the one the page script draws from the same name, whatever its case; Circle its own mark, no name a plug', async () => {
  const { readFile } = await import('node:fs/promises');
  const CH: Record<string, unknown> = { icon: () => 'plug', init: () => {} };
  new Function('CH', await readFile(new URL('../components/client-mark/script.js', import.meta.url), 'utf8'))(CH);
  const drawn = CH.clientMark as (name: string) => string;
  const cells = (html: string) => [...html.matchAll(/<rect class="([^"]*)" x="([^"]*)" y="([^"]*)"/g)].map((cell) => cell.slice(1).map((value, i) => i === 0 ? value : Number(value).toFixed(1)).join(' '));
  for (const name of ['claude-code', 'Cursor', 'kimi-code', '合成客户端', 'a']) {
    assert.deepEqual(cells(toHtml(clientMark({ name }))), cells(drawn(name)), name);
    assert.equal(toHtml(clientMark({ name })), toHtml(clientMark({ name: name.toUpperCase() })), name);
  }
  assert.equal(toHtml(clientMark({ name: 'Circle on demo-host', size: 24 })), `<span class="ch-client-mark ch-client-mark--24" aria-hidden="true">${toHtml(mark('circle', 24))}</span>`);
  assert.match(toHtml(clientMark({ name: null })), /<svg class="ch-i"/);
  assert.match(toHtml(client({ name: 'cursor', version: '1.0' })), /<span class="ch-client-name">cursor<\/span><span class="ch-client-ver">1\.0<\/span><\/span>$/);
});

test('checks: a row each that opens without a script, its mark for how it came out and the words at the end', () => {
  const out = toHtml(requirements({ label: '检查项', flush: true, rows: [{ name: '步骤可执行', mark: 'fail', state: '未通过', more: '说明', open: true }, { name: '设备上复验', mark: 'none', more: '' }] }));
  assert.match(out, /^<ul class="ch-reqs ch-reqs--flush" aria-label="检查项"><li><details class="ch-req" data-result="fail" open><summary><span class="ch-req-mark" aria-hidden="true">/);
  assert.match(out, /<span class="ch-req-side"><span class="ch-req-result">未通过<\/span><\/span>/);
  assert.match(out, /<details class="ch-req" data-result="none"><summary>/);
});

test('a timeline of steps: a mark in the tone of each, the sentence, the time at the end', () => {
  const out = toHtml(timeline({ label: '过程', compact: true, steps: [{ title: '开始', time: '10:02' }, { title: '交付', tone: 'todo' }] }));
  assert.equal(out, '<ol class="ch-timeline ch-timeline--compact" aria-label="过程"><li class="ch-timeline-item"><span class="ch-timeline-mark" aria-hidden="true"></span><div class="ch-timeline-body"><p class="ch-timeline-title">开始</p></div><span class="ch-timeline-time">10:02</span></li><li class="ch-timeline-item" data-tone="todo"><span class="ch-timeline-mark" aria-hidden="true"></span><div class="ch-timeline-body"><p class="ch-timeline-title">交付</p></div></li></ol>');
});

test('the sidebar\'s foot: the account is a link when it has a page', () => {
  const base = { label: '导航', menu: { id: 'menu', label: '菜单', controls: 'nav' }, brand: { word: 'circle-hub' }, search: { action: '/search', label: '搜索' }, groups: [] };
  assert.match(toHtml(navigation({ ...base, me: { initials: 'a', name: 'admin', role: '管理员', href: '/me', title: '设置', out: '' } })), /<a class="ch-nav-me" href="\/me" title="设置"><span class="ch-nav-name">admin<\/span><small>管理员<\/small><\/a>/);
  assert.match(toHtml(navigation({ ...base, me: { initials: 'a', name: 'admin', role: '管理员', out: '' } })), /<span class="ch-nav-me"><span class="ch-nav-name">/);
});

test('a secret: masked and read-only from the start, its buttons named, the plain value only where no script runs', async () => {
  const { secretField, secretOnce } = await import('../components/secret-field/markup.ts');
  const out = toHtml(secretField({ id: 't', label: '访问令牌', value: 'a"b', show: '显示令牌', copy: '复制令牌', facts: ['只用于连接客户端'], unscripted: 'a"b' }));
  assert.match(out, /<input id="t" type="password" readonly(="")? value="a&quot;b" autocomplete="off" spellcheck="false" aria-describedby="t-facts">/);
  assert.match(out, /<button type="button" class="ch-secret-toggle" aria-pressed="false" aria-label="显示令牌">/);
  assert.match(out, /class="ch-copy" aria-label="复制令牌" data-copy-target="#t"/);
  assert.match(out, /<noscript>a(&quot;|")b<\/noscript><\/div>$/);
  assert.match(toHtml(secretOnce('只显示这一次')), /^<p class="ch-secret-once" role="note"><svg[^]*<span>只显示这一次<\/span><\/p>$/);
});
