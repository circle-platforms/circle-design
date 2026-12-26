import { test } from 'node:test';
import assert from 'node:assert/strict';
import { h, raw, toHtml, cx } from '../lib/markup.ts';
import { badge, badgeClass, statusClass } from '../components/badge/markup.ts';
import { button, linkButton, btnClass } from '../components/button/markup.ts';
import { iconBtnClass } from '../components/icon-button/markup.ts';
import { switchClass, switchCtlClass } from '../components/switch/markup.ts';
import { segClass } from '../components/segmented/markup.ts';
import { emptyClass, emptyState } from '../components/empty-state/markup.ts';
import { fragmentDialog, dialogLink } from '../components/dialog/markup.ts';
import { descriptionList } from '../components/description-list/markup.ts';
import { pageTabs } from '../components/tabs/markup.ts';
import { chipLinks } from '../components/filter-chip/markup.ts';
import { field, selectBox } from '../components/text-field/markup.ts';
import { tip } from '../components/tooltip/markup.ts';
import { table, nameTables } from '../components/data-table/markup.ts';
import { crumbs } from '../components/breadcrumb/markup.ts';
import { pageHead, backLink } from '../components/page-header/markup.ts';
import { section, sectionHead } from '../components/section/markup.ts';
import { list, listRow, rowParts } from '../components/list-row/markup.ts';
import { source, sources } from '../components/source-block/markup.ts';
import { feed } from '../components/activity-feed/markup.ts';
import { appShell } from '../components/app-shell/markup.ts';
import { inspector } from '../components/inspector/markup.ts';
import { navigation, navSub, navTree, hubMark } from '../components/sidebar/markup.ts';

test('text and attribute values are escaped with the five entities', () => {
  assert.equal(toHtml(h('a', { href: `?a=1&b="x"'` }, '<b> & \'q\'')), '<a href="?a=1&amp;b=&quot;x&quot;&#39;">&lt;b&gt; &amp; &#39;q&#39;</a>');
});

test('attributes keep their order; true is a bare name; false, null and undefined are left out; empty strings stay', () => {
  assert.equal(toHtml(h('input', { type: 'radio', name: 'k', checked: true, disabled: false, title: undefined, value: '' })), '<input type="radio" name="k" checked value="">');
});

test('void elements take no children and no closing tag', () => {
  assert.throws(() => h('input', null, 'x'));
  assert.equal(toHtml(h('br')), '<br>');
});

test('style, event handlers and script are refused', () => {
  assert.throws(() => h('div', { style: 'color:red' }));
  assert.throws(() => h('div', { onclick: 'x()' }));
  assert.throws(() => h('script'));
  assert.throws(() => h('div', { 'a b': '1' }));
});

test('raw markup passes through; nested arrays, null and false vanish; numbers print', () => {
  assert.equal(toHtml([raw('<i>ok</i>'), null, false, [1, ['2']]]), '<i>ok</i>12');
  assert.equal(cx('a', false, null, 'b'), 'a b');
});

test('badge leads with its tone\'s icon, or a dot when asked', () => {
  assert.match(toHtml(badge({ tone: 'warn', children: '未完成' })), /^<span class="ch-badge ch-badge--warn"><svg class="ch-i" width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" focusable="false">.+<\/svg>未完成<\/span>$/);
  assert.equal(toHtml(badge({ tone: 'warn', mark: 'dot', children: '未完成' })), '<span class="ch-badge ch-badge--warn"><span class="ch-dot ch-dot--warn" aria-hidden="true"></span>未完成</span>');
  assert.equal(toHtml(badge({ tone: 'pass', mark: 'none', children: '通过' })), '<span class="ch-badge ch-badge--pass">通过</span>');
  assert.equal(badgeClass({ tone: 'pass', size: 'sm' }), 'ch-badge ch-badge--pass ch-badge--sm');
  assert.equal(statusClass({ tone: 'info' }), 'ch-status ch-status--info');
  assert.equal(badgeClass(), 'ch-badge');
  assert.equal(statusClass(), 'ch-status');
});

test('buttons and link buttons', () => {
  assert.equal(btnClass(), 'ch-btn ch-btn--secondary');
  assert.equal(btnClass({ variant: 'primary', size: 'sm' }), 'ch-btn ch-btn--primary ch-btn--sm');
  assert.equal(iconBtnClass(), 'ch-icon-btn');
  assert.equal(switchClass(), 'ch-switch');
  assert.equal(switchCtlClass({ size: 'sm' }), 'ch-switch-ctl ch-switch-ctl--sm');
  assert.equal(segClass({ block: true }), 'ch-seg ch-seg--block');
  assert.equal(emptyClass({ center: true, compact: true }), 'ch-empty ch-empty--center ch-empty--compact');
  assert.equal(iconBtnClass({ size: 'sm', danger: true }), 'ch-icon-btn ch-icon-btn--sm ch-icon-btn--danger');
  assert.equal(toHtml(button({ type: 'submit', variant: 'danger', name: 'op', value: '', formnovalidate: true, disabled: true, children: '删除' })),
    '<button type="submit" class="ch-btn ch-btn--danger" name="op" value="" formnovalidate disabled>删除</button>');
  assert.equal(toHtml(linkButton({ href: '/x', variant: 'primary', title: '', download: true, children: '导出' })), '<a class="ch-btn ch-btn--primary" href="/x" title="" download>导出</a>');
  assert.equal(toHtml(dialogLink({ target: 'cmd-1', className: 'ch-link', children: '查看命令…' })), '<a class="ch-link" href="#cmd-1">查看命令…</a>');
});

test('empty state: title always, text and action only when given', () => {
  assert.equal(toHtml(emptyState({ framed: true, title: 'T' })), '<div class="ch-empty ch-empty--framed"><p class="ch-empty-title">T</p></div>');
  assert.equal(toHtml(emptyState({ title: 'T', text: 'x', action: raw('<a href="/n">N</a>') })), '<div class="ch-empty"><p class="ch-empty-title">T</p><p class="ch-empty-text">x</p><div class="ch-empty-actions"><a href="/n">N</a></div></div>');
});

test('description list: one div per name and value', () => {
  assert.equal(toHtml(descriptionList({ pairs: [['A', '1'], ['B', raw('<code>x</code>')]] })), '<dl class="ch-kv"><div><dt>A</dt><dd>1</dd></div><div><dt>B</dt><dd><code>x</code></dd></div></dl>');
  assert.equal(toHtml(descriptionList({ wide: true, pairs: [] })), '<dl class="ch-kv ch-kv--wide"></dl>');
});

test('page tabs: the current one carries aria-current, a count only when given, data attributes on the nav', () => {
  assert.equal(toHtml(pageTabs({ label: 'L', attrs: { 'data-x': true }, items: [{ href: '/a', label: 'A', count: '2', current: true }, { href: '/b?x=1&y=2', label: 'B' }] })),
    '<nav class="ch-page-tabs" aria-label="L" data-x><a href="/a" aria-current="page">A <span class="ch-page-tabs-count">2</span></a><a href="/b?x=1&amp;y=2">B</a></nav>');
});

test('filter links: the one in effect carries aria-current="true", a count only when given', () => {
  assert.equal(toHtml(chipLinks({ label: 'F', items: [{ href: '/a', label: 'A', count: '3', current: true }, { href: '/b', label: 'B' }] })),
    '<nav class="ch-chip-row" aria-label="F"><a class="ch-chip" href="/a" aria-current="true">A <span class="ch-chip-count">3</span></a><a class="ch-chip" href="/b">B</a></nav>');
});

test('field: the label wraps the name, the box and the error; a title only when given', () => {
  assert.equal(toHtml(field({ label: 'N', control: h('input', { name: 'n' }) })), '<label class="ch-field"><span class="ch-field-label">N</span><span class="ch-input"><input name="n"></span></label>');
  assert.equal(toHtml(field({ label: 'N', title: 'hint', control: raw('<textarea rows="2"></textarea>'), error: raw('<span class="ch-field-error">x</span>') })), '<label class="ch-field" title="hint"><span class="ch-field-label">N</span><span class="ch-input"><textarea rows="2"></textarea></span><span class="ch-field-error">x</span></label>');
});

test('select box: a native select in the input box with the chevron; a field holds a boxed control as it is', () => {
  const box = selectBox({ select: h('select', { name: 'unit' }, h('option', { selected: true }, 'GB')) });
  assert.equal(toHtml(box), '<span class="ch-input ch-input--select"><select name="unit"><option selected>GB</option></select><svg class="ch-i" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6"/></svg></span>');
  assert.match(toHtml(selectBox({ size: 'sm', select: raw('<select></select>') })), /^<span class="ch-input ch-input--sm ch-input--select"><select><\/select><svg/);
  // The field does not box the box again: found by its class, or told so for markup the product wrote itself.
  assert.equal(toHtml(field({ label: '单位', control: box })), `<label class="ch-field"><span class="ch-field-label">单位</span>${toHtml(box)}</label>`);
  assert.equal(toHtml(field({ label: 'S', boxed: true, control: raw('<span class="ch-input ch-input--select"><select></select></span>') })), '<label class="ch-field"><span class="ch-field-label">S</span><span class="ch-input ch-input--select"><select></select></span></label>');
  assert.equal(toHtml(field({ label: 'S', control: h('select', { class: 'ch-select' }) })), '<label class="ch-field"><span class="ch-field-label">S</span><span class="ch-input"><select class="ch-select"></select></span></label>');
});

test('toolbar filters: a GET form of controls each named by its visible label, the caller\'s button last', async () => {
  const { toolbarField, toolbarFilters } = await import('../components/toolbar/markup.ts');
  assert.equal(toHtml(toolbarField({ label: '成员', control: h('input', { class: 'ch-control', name: 'user' }) })), '<label class="ch-toolbar-field">成员<input class="ch-control" name="user"></label>');
  assert.equal(toHtml(toolbarField({ label: '从', title: 'hint', control: raw('<input name="from">') })), '<label class="ch-toolbar-field" title="hint">从<input name="from"></label>');
  assert.equal(toHtml(toolbarField({ label: '关键词', grow: true, control: raw('<input name="q">') })), '<label class="ch-toolbar-field ch-toolbar-grow">关键词<input name="q"></label>');
  assert.equal(toHtml(toolbarFilters({ action: '/console/records?x=1&y=2', label: '筛选调用记录', attrs: { 'data-filters': true }, children: [raw('<label></label>'), raw('<button type="submit">筛选</button>')] })),
    '<form class="ch-toolbar-filters" method="get" action="/console/records?x=1&amp;y=2" aria-label="筛选调用记录" data-filters><label></label><button type="submit">筛选</button></form>');
  assert.equal(toHtml(toolbarFilters({ action: '/s', children: '' })), '<form class="ch-toolbar-filters" method="get" action="/s"></form>');
});

test('tip: the bubble describes the trigger by reference and is never read on its own', () => {
  assert.equal(toHtml(tip({ start: true, id: 'h', label: 'L', text: 'a "b"' })), '<span class="ch-tip ch-tip--start" tabindex="0" aria-describedby="h">L<span class="ch-tip-bubble" id="h" role="tooltip" aria-hidden="true">a &quot;b&quot;</span></span>');
  assert.match(toHtml(tip({ start: true, id: 's', className: 'ch-capacity-value', label: '1 KB', text: '1,024 字节' })), /^<span class="ch-tip ch-tip--start ch-capacity-value" tabindex="0"/);
  assert.doesNotMatch(toHtml(tip({ id: 'x', label: 'L', text: 't' })), /aria-description|title=/);
});

test('fragment dialog: named by its title, not marked modal; with and without a form', () => {
  const plain = toHtml(fragmentDialog({ id: 'd', title: '确认', body: 'x', close: '关闭' }));
  assert.equal(plain, '<div class="ch-dialog-layer" id="d"><div class="ch-dialog" role="dialog" aria-labelledby="d-title"><div class="ch-dialog-head"><h2 class="ch-dialog-title" id="d-title">确认</h2></div><div class="ch-dialog-body">x</div><div class="ch-dialog-foot"><a class="ch-btn ch-btn--secondary" href="#_">关闭</a></div></div></div>');
  const form = toHtml(fragmentDialog({ id: 'd', title: 'T', level: 3, body: '', close: 'Close', form: { action: '/a', multipart: true } }));
  assert.match(form, /^<div class="ch-dialog-layer" id="d"><div class="ch-dialog" role="dialog" aria-labelledby="d-title"><form method="post" action="\/a" enctype="multipart\/form-data"><div class="ch-dialog-head"><h3 class="ch-dialog-title" id="d-title">T<\/h3>/);
  assert.doesNotMatch(plain + form, /aria-modal/);
});

test('fragment dialog: the card\'s size, a long body and more classes; a confirmation\'s card in the same layer', async () => {
  assert.match(toHtml(fragmentDialog({ id: 'd', title: 'T', body: 'x', close: '关闭', size: 'sm', long: true, className: 'g-x' })), /^<div class="ch-dialog-layer" id="d"><div class="ch-dialog ch-dialog--sm ch-dialog--long g-x" role="dialog" aria-labelledby="d-title">/);
  const { confirmDialog } = await import('../components/confirm-dialog/markup.ts');
  const out = toHtml(confirmDialog({ id: 'r', tone: 'danger', title: '收回分享', text: h('p', null, '后果'), list: ['一', '二'], body: raw('<label>勾</label>'), actions: raw('<button type="submit">收回分享</button>'), close: '关闭', form: { action: '/x' } }));
  assert.match(out, /^<div class="ch-dialog-layer" id="r"><div class="ch-dialog ch-dialog--sm ch-confirm--danger" role="dialog" aria-labelledby="r-title" aria-describedby="r-text"><form method="post" action="\/x"><div class="ch-confirm-main"><span class="ch-confirm-icon"><svg class="ch-i" width="18" height="18"[^>]*>.+?<\/svg><\/span><div class="ch-confirm-text"><h2 class="ch-dialog-title" id="r-title">收回分享<\/h2><div class="ch-confirm-desc" id="r-text"><p>后果<\/p><ul class="ch-confirm-list"><li>一<\/li><li>二<\/li><\/ul><\/div><label>勾<\/label><\/div><\/div><div class="ch-dialog-foot"><a class="ch-btn ch-btn--secondary" href="#_">关闭<\/a><button type="submit">收回分享<\/button><\/div><\/form><\/div><\/div>$/);
  // No tone: the notice colour's icon on the plain small card; md: the dialog's own width; a caller's icon; level 3.
  assert.match(toHtml(confirmDialog({ id: 'e', title: 'T', level: 3, text: 't', close: 'c', size: 'md', icon: raw('<i></i>') })), /^<div class="ch-dialog-layer" id="e"><div class="ch-dialog" role="dialog" aria-labelledby="e-title" aria-describedby="e-text"><div class="ch-confirm-main"><span class="ch-confirm-icon"><i><\/i><\/span><div class="ch-confirm-text"><h3 class="ch-dialog-title" id="e-title">T<\/h3><div class="ch-confirm-desc" id="e-text">t<\/div><\/div><\/div><div class="ch-dialog-foot">/);
  assert.match(toHtml(confirmDialog({ id: 's', tone: 'share', title: 'T', text: 't', close: 'c' })), /class="ch-dialog ch-dialog--sm ch-confirm--share"/);
});

test('table: the frame clips, the named region inside it scrolls, the caption names the table; naming the placeholders', () => {
  const t = toHtml(table({ label: '表格', view: 'runs', columns: [{ head: '名称' }, { head: '次数', num: true }], rows: [{ cells: [{ value: 'a' }, { value: '1,200', num: true }], selected: true, href: '/r/1' }] }));
  assert.equal(t, '<div class="ch-table-wrap"><div class="ch-table-scroll" tabindex="0" role="region" aria-label="表格"><table class="ch-table" data-view="runs"><caption class="ch-visually-hidden">表格</caption><thead><tr><th scope="col">名称</th><th scope="col" class="is-num">次数</th></tr></thead><tbody><tr class="is-selected" aria-selected="true" data-row-href="/r/1"><td>a</td><td class="is-num">1,200</td></tr></tbody></table></div></div>');
  const other = toHtml(table({ label: '已命名', columns: [{ head: '名称' }], rows: [{ cells: [{ value: 'b' }] }] }));
  const named = nameTables(t + other, '任务 <近期>', '表格');
  assert.equal(named.split('aria-label="任务 &lt;近期&gt;"><table class="ch-table" data-view="runs"><caption class="ch-visually-hidden">任务 &lt;近期&gt;</caption>').length, 2);
  assert.ok(named.includes('aria-label="已命名"><table class="ch-table"><caption class="ch-visually-hidden">已命名</caption>'));
  assert.ok(!named.includes('表格'));
});

test('table columns: the selection cell, a column of numbers, one kept to a line, the least width, the main cell', () => {
  const t = toHtml(table({ label: 'K', columns: [{ head: '选择', check: true }, { head: '陈述', primary: true, min: 'md' }, { head: '类型', nowrap: true }, { head: '被引用', num: true }],
    rows: [{ cells: [{ value: raw('<input type="checkbox" class="ch-table-checkbox">') }, { value: 'S' }, { value: '行为' }, { value: '38' }] }, { cells: [{ value: '' }, { value: 'T' }, { value: '定义' }, { value: '未记录', num: false }] }] }));
  assert.match(t, /<thead><tr><th scope="col" class="ch-table-check">选择<\/th><th scope="col" class="is-min-md">陈述<\/th><th scope="col">类型<\/th><th scope="col" class="is-num">被引用<\/th><\/tr><\/thead>/);
  assert.match(t, /<tr><td class="ch-table-check"><input type="checkbox" class="ch-table-checkbox"><\/td><td class="is-primary">S<\/td><td class="is-nowrap">行为<\/td><td class="is-num">38<\/td><\/tr>/);
  // A cell's own num: false keeps one text cell of a number column as text.
  assert.match(t, /<td class="is-nowrap">定义<\/td><td>未记录<\/td><\/tr>/);
  assert.match(t, /^<div class="ch-table-wrap"><div class="ch-table-scroll"/);
});

test('table layouts: columns as wide as their text, folding rows with their labels, many columns pad less', () => {
  const folded = toHtml(table({ label: 'F', fold: true, columns: [{ head: '选择', check: true }, { head: '陈述', primary: true }, { head: '类型' }, { head: raw('<span title="x">状态</span>'), label: '状态' }, { head: raw('<b>未命名</b>') }],
    rows: [{ cells: [{ value: '' }, { value: 'S' }, { value: '行为' }, { value: '已验证' }, { value: 'v' }] }] }));
  assert.match(folded, /^<div class="ch-table-wrap ch-table-wrap--fold">/);
  // Only the cells read as "label value" carry a label: not the selection cell, not the main cell, not a head that is not text.
  assert.match(folded, /<tbody><tr><td class="ch-table-check"><\/td><td class="is-primary">S<\/td><td data-label="类型">行为<\/td><td data-label="状态">已验证<\/td><td>v<\/td><\/tr><\/tbody>/);
  assert.match(toHtml(table({ label: 'M', width: 'content', tight: true, columns: [], rows: [] })), /^<div class="ch-table-wrap ch-table-wrap--content ch-table-wrap--tight">/);
  // The names of tables still reach those in a frame with modifiers.
  assert.ok(nameTables(toHtml(table({ label: '表格', fold: true, view: 'v', columns: [], rows: [] })), '知识', '表格').includes('aria-label="知识"><table class="ch-table" data-view="v"><caption class="ch-visually-hidden">知识</caption>'));
});

test('crumbs: levels as links, the page as a link to itself; data-collapse only when asked', () => {
  assert.equal(toHtml(crumbs({ label: '位置', above: [{ href: '/a?x=1&y=2', label: '任务' }], current: '生成 <用例>' })),
    '<nav class="ch-crumbs" aria-label="位置"><ol class="ch-crumbs-list"><li class="ch-crumbs-item"><a class="ch-crumbs-link" href="/a?x=1&amp;y=2">任务</a></li><li class="ch-crumbs-item"><a class="ch-crumbs-current" href="" aria-current="page">生成 &lt;用例&gt;</a></li></ol></nav>');
  assert.ok(toHtml(crumbs({ label: '位置', above: [], current: 'x', collapse: true })).startsWith('<nav class="ch-crumbs" aria-label="位置" data-collapse>'));
});

test('page head: crumbs, the h1, one element per fact, state as given, actions only when given', () => {
  assert.equal(toHtml(pageHead({ title: '总览' })),
    '<header class="ch-page-head"><div class="ch-page-head-top"><div class="ch-page-head-main"><h1 class="ch-page-head-title">总览</h1></div></div></header>');
  assert.equal(toHtml(pageHead({ crumbs: raw('<nav></nav>'), title: 't', facts: ['a', h('b', null, '2')], factsId: 'page-sub', state: raw('<p hidden></p>'), actions: 'x' })),
    '<header class="ch-page-head"><nav></nav><div class="ch-page-head-top"><div class="ch-page-head-main"><h1 class="ch-page-head-title">t</h1><p class="ch-page-head-facts" id="page-sub"><span>a</span><span><b>2</b></span></p><p hidden></p></div><div class="ch-page-head-actions">x</div></div></header>');
  assert.ok(toHtml(backLink({ href: '/list', label: '返回列表' })).startsWith('<a class="ch-page-head-back" href="/list"><svg class="ch-i" width="14" height="14"'));
});

test('list row: a link title covers the row, one element per fact, the state over what is owed, the time last', () => {
  assert.equal(toHtml(list({ label: 'L', lined: true, wrap: true, children: listRow({ href: '/r?a=1&b=2', title: '任务 <1>', facts: ['张三 · 今天', '', '运行 2 次'], state: 'S', owed: '2 项未决', time: '09:02' }) })),
    '<ul class="ch-list ch-list--lined ch-list--wrap" aria-label="L"><li class="ch-row"><div class="ch-row-body"><a class="ch-row-title" href="/r?a=1&amp;b=2">任务 &lt;1&gt;</a><div class="ch-row-meta"><span>张三 · 今天</span><span>运行 2 次</span></div></div><div class="ch-row-side"><div class="ch-row-state">S<span class="ch-row-owed">2 项未决</span></div><span class="ch-row-time">09:02</span></div></li></ul>');
  // A row that leads nowhere: its title is not a link; with nothing at the end there is no end.
  assert.equal(toHtml(listRow({ lead: raw('<span class="ch-dot"></span>'), title: '启动', id: 'event-1' })),
    '<li class="ch-row" id="event-1"><span class="ch-row-lead"><span class="ch-dot"></span></span><div class="ch-row-body"><span class="ch-row-title">启动</span></div></li>');
  // The row the page is about: tinted, its title link aria-current; a product's data attributes after the class.
  assert.equal(toHtml(listRow({ selected: true, href: '/o', title: 'O', attrs: { 'data-row-href': '/o' } })),
    '<li class="ch-row is-selected" data-row-href="/o"><div class="ch-row-body"><a class="ch-row-title" href="/o" aria-current="true">O</a></div></li>');
  // The same inside without the li, for a product's own wrapper (a disclosure's summary).
  assert.equal(toHtml(rowParts({ title: 'T', time: 't' })), '<div class="ch-row-body"><span class="ch-row-title">T</span></div><div class="ch-row-side"><span class="ch-row-time">t</span></div>');
  assert.equal(toHtml(list({ children: [] })), '<ul class="ch-list"></ul>');
});

test('a row that opens in place: the row is a summary, the arrow after its title, what opens under it, no link', async () => {
  const { foldRow, rowChev } = await import('../components/list-row/markup.ts');
  assert.match(toHtml(foldRow({ id: 'event-3', open: true, lead: raw('<span class="ch-dot"></span>'), title: '异常退出', facts: ['运行 2 小时'], time: '09:40', more: raw('<p>M</p>') })),
    /^<li class="ch-row" id="event-3"><details class="ch-row-fold" open><summary><span class="ch-row-lead"><span class="ch-dot"><\/span><\/span><div class="ch-row-body"><span class="ch-row-title">异常退出<svg class="ch-i ch-row-chev" width="14" height="14"[^>]*><path d="m9 18 6-6-6-6"\/><\/svg><\/span><div class="ch-row-meta"><span>运行 2 小时<\/span><\/div><\/div><div class="ch-row-side"><span class="ch-row-time">09:40<\/span><\/div><\/summary><div class="ch-row-more"><p>M<\/p><\/div><\/details><\/li>$/);
  assert.match(toHtml(foldRow({ title: 'T', selected: true, attrs: { 'data-x': '1' }, more: '' })), /^<li class="ch-row is-selected" data-x="1"><details class="ch-row-fold"><summary><div class="ch-row-body"><span class="ch-row-title">T<svg/);
  // A row that opens on another page ends its title with the same arrow.
  assert.match(toHtml(listRow({ href: '#e', title: ['T', rowChev()] })), /^<li class="ch-row"><div class="ch-row-body"><a class="ch-row-title" href="#e">T<svg class="ch-i ch-row-chev"/);
});

test('source: the name and place, the way there with the name for assistive technology, the quotation verbatim', () => {
  const one = toHtml(source({ wrap: true, file: 'a <b>.txt', at: '第 2 行', open: { href: '/s?x=1&y=2', label: '打开原文', name: 'a <b>.txt · 第 2 行' }, quote: '原样 <引文>', more: raw('<details>t</details>') }));
  assert.equal(one, '<figure class="ch-source ch-source--wrap"><figcaption class="ch-source-head"><span class="ch-source-loc"><span class="ch-source-file">a &lt;b&gt;.txt</span><span class="ch-source-at">第 2 行</span></span><a class="ch-source-open" href="/s?x=1&amp;y=2">打开原文<svg class="ch-i" width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg><span class="ch-visually-hidden">：a &lt;b&gt;.txt · 第 2 行</span></a></figcaption><blockquote class="ch-source-quote">原样 &lt;引文&gt;</blockquote><details>t</details></figure>');
  // Unreadable: 无法打开 where the way would be; no quotation, no more.
  assert.equal(toHtml(source({ file: '来源', unavailable: '无法打开' })), '<figure class="ch-source"><figcaption class="ch-source-head"><span class="ch-source-loc"><span class="ch-source-file">来源</span></span><span class="ch-source-at">无法打开</span></figcaption></figure>');
  assert.equal(toHtml(sources({ items: ['x', 'y'] })), '<ul class="ch-sources"><li>x</li><li>y</li></ul>');
});

test('feed: one sentence a line, a second line only when given, the time at the end', () => {
  assert.equal(toHtml(feed({ compact: true, attrs: { 'data-v': '' }, items: [{ text: 'A <1>', time: 't' }, { text: 'B', detail: 'd' }] })),
    '<div class="ch-feed ch-feed--compact" data-v=""><ol class="ch-feed-list"><li class="ch-feed-item"><div class="ch-feed-body"><p class="ch-feed-text">A &lt;1&gt;</p></div><span class="ch-feed-time">t</span></li><li class="ch-feed-item"><div class="ch-feed-body"><p class="ch-feed-text">B</p><p class="ch-feed-detail">d</p></div></li></ol></div>');
});

test('app shell: the navigation, the main area and the detail column; without a detail column the main area takes the rest', () => {
  assert.equal(toHtml(appShell({ area: 'area-knowledge', detail: true, nav: raw('<nav class="ch-nav"></nav>'), main: 'M', mainAttrs: { id: 'console-main', tabindex: '-1' }, side: { label: '详情', content: inspector({ children: 'I' }) } })),
    '<div class="ch-app area-knowledge is-detail"><div class="ch-app-layout"><div class="ch-app-nav"><nav class="ch-nav"></nav></div><main class="ch-app-pane" id="console-main" tabindex="-1">M</main><aside class="ch-app-side" aria-label="详情"><div class="ch-inspector">I</div></aside></div></div>');
  // No detail column: no aside, data-without-inspector, and is-detail has nothing to take the page.
  // The skip link goes first and points at the main area's id; without an id there is nothing to skip to.
  assert.match(toHtml(appShell({ nav: 'N', main: 'M', mainAttrs: { id: 'main' }, skip: '跳到主要内容' })), /^<div class="ch-app" data-without-inspector><a class="ch-app-skip" href="#main">跳到主要内容<\/a><div class="ch-app-layout">/);
  assert.doesNotMatch(toHtml(appShell({ nav: 'N', main: 'M', skip: '跳到主要内容' })), /ch-app-skip/);
  assert.equal(toHtml(appShell({ detail: true, nav: 'N', main: 'M' })),
    '<div class="ch-app" data-without-inspector><div class="ch-app-layout"><div class="ch-app-nav">N</div><main class="ch-app-pane">M</main></div></div>');
});

test('navigation: a script-free menu, search, named groups, the current place with its spaces, who is signed in', () => {
  const nav = toHtml(navigation({
    label: '主导航', menu: { id: 't', label: '展开导航', controls: 'places' }, brand: { word: 'circle-hub', mark: raw('<svg></svg>') },
    search: { action: '/s', label: '搜索', placeholder: '搜索', id: 'q', shortcut: '⌘K' },
    groups: [{ label: '工作', places: [{ href: '/o', label: '总览', icon: raw('<i></i>') }, { href: '/k', label: '知识库', icon: raw('<i></i>'), area: 'area-knowledge', current: true, sub: raw('<div>S</div>') }] }],
    me: { initials: '张', name: '张三', role: '管理员', nameAttrs: { 'data-evidence': '', title: 'zhang' }, out: raw('<form></form>') },
  }));
  assert.equal(nav, '<nav class="ch-nav" aria-label="主导航"><input class="ch-nav-toggle ch-visually-hidden" type="checkbox" id="t" aria-controls="places" aria-label="展开导航"><div class="ch-nav-head"><span class="ch-nav-brand"><svg></svg><span class="ch-nav-word">circle-hub</span></span><label class="ch-icon-btn ch-icon-btn--sm ch-nav-menu" for="t" title="展开导航" aria-hidden="true"><svg class="ch-i" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/></svg></label></div><form class="ch-nav-find" role="search" method="get" action="/s"><label class="ch-input ch-search"><svg class="ch-i" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><input id="q" type="search" name="q" maxlength="100" placeholder="搜索" aria-label="搜索"><kbd class="ch-kbd ch-kbd--sm" aria-hidden="true">⌘K</kbd></label></form><div class="ch-nav-scroll" id="places"><div class="ch-nav-list"><div class="ch-nav-label">工作</div><a class="ch-nav-item" href="/o"><i></i><span class="ch-nav-text">总览</span></a><a class="ch-nav-item area-knowledge" href="/k" aria-current="page"><i></i><span class="ch-nav-text">知识库</span></a><div>S</div></div></div><div class="ch-nav-foot"><span class="ch-avatar ch-avatar--sm" aria-hidden="true">张</span><span class="ch-nav-me"><span class="ch-nav-name" data-evidence="" title="zhang">张三</span><small>管理员</small></span><form></form></div></nav>');
  // A place that is not current shows no spaces even when given some.
  assert.ok(!toHtml(navigation({ label: 'n', menu: { id: 'a', label: 'b', controls: 'c' }, brand: { word: 'w', mark: '' }, search: { action: '/', label: 's' }, groups: [{ label: 'g', places: [{ href: '/', label: 'p', icon: '', sub: raw('<div>S</div>') }] }] })).includes('<div>S</div>'));
  assert.match(toHtml(hubMark(22)), /^<svg class="ch-hubmark" width="22" height="22" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle class="o"/);
});

test('spaces and folders: counts, the current space lists its folders as nested lists, a sharer heads a group', () => {
  assert.equal(toHtml(navSub({ label: '空间', spaces: [{ href: '/a', label: '全部', count: '3' }, { href: '/m', label: '我的', count: '1', current: true, tree: navTree([{ href: '/f', label: 'F', title: 'F', folders: [{ href: '/g', label: 'G', current: true }] }]) }] })),
    '<div class="ch-nav-sub" role="group" aria-label="空间"><a class="ch-nav-subitem" href="/a"><span class="ch-nav-text">全部</span> <span class="ch-nav-count">3</span></a><a class="ch-nav-subitem" href="/m" aria-current="page"><span class="ch-nav-text">我的</span> <span class="ch-nav-count">1</span></a><div class="ch-nav-tree"><ul class="ch-nav-folders"><li><a class="ch-nav-subitem" href="/f" title="F">F</a><ul class="ch-nav-folders"><li><a class="ch-nav-subitem" href="/g" aria-current="page">G</a></li></ul></li></ul></div></div>');
  assert.equal(toHtml(navTree([{ label: '李四', folders: [{ href: '/x', label: 'X' }] }])), '<ul class="ch-nav-folders"><li><span class="ch-nav-owner">李四</span><ul class="ch-nav-folders"><li><a class="ch-nav-subitem" href="/x">X</a></li></ul></li></ul>');
  assert.equal(navTree([]), null);
});

test('section: the heading line with its count and actions, a text under it; named by the heading when it has an id', () => {
  assert.equal(toHtml(sectionHead({ title: '任务', count: '2 个' })), '<div class="ch-section-head"><h2 class="ch-section-title">任务 <span class="ch-section-count">2 个</span></h2></div>');
  assert.equal(toHtml(sectionHead({ title: '同步方式', label: true, level: 3, actions: 'x' })), '<div class="ch-section-head"><h3 class="ch-section-label">同步方式</h3><div class="ch-section-actions">x</div></div>');
  assert.equal(toHtml(section({ head: { title: '记录', id: 's-1' }, text: '说明', attrs: { 'data-view': 'v' }, children: h('p', null, '正文') })),
    '<section class="ch-section" data-view="v" aria-labelledby="s-1"><div class="ch-section-head"><h2 class="ch-section-title" id="s-1">记录</h2></div><p class="ch-section-text">说明</p><p>正文</p></section>');
  assert.equal(toHtml(section({ block: true, children: 'x' })), '<section class="ch-section ch-section--block">x</section>');
});

test('meter: drawn without style, the amount and the reminder line as the SVG rectangles\' own geometry', async () => {
  const { meter } = await import('../components/meter/markup.ts');
  assert.equal(toHtml(meter({ label: '私人空间容量', value: '已用 3.2 GB / 上限 5.0 GB', used: 3.2, max: 5, mark: 0.8, valueText: '已用 3.2 GB，上限 5.0 GB', note: '剩余 1.8 GB' })),
    '<div class="ch-meter"><div class="ch-meter-head"><span class="ch-meter-label">私人空间容量</span><span class="ch-meter-value">已用 3.2 GB / 上限 5.0 GB</span></div><div class="ch-meter-track" role="meter" aria-label="私人空间容量" aria-valuemin="0" aria-valuemax="5" aria-valuenow="3.2" aria-valuetext="已用 3.2 GB，上限 5.0 GB"><svg class="ch-meter-bar" aria-hidden="true" focusable="false"><rect class="ch-meter-bar-fill" width="64%" height="100%" rx="4"></rect><rect class="ch-meter-bar-limit" x="80%" width="2" height="100%"></rect></svg></div><span class="ch-meter-note">剩余 1.8 GB</span></div>');
  // Past the limit: full, the value read out stays at the limit; the state and the thin track on the meter.
  const over = toHtml(meter({ label: raw('<b>L</b>'), name: 'L', used: 5.6, max: 5, state: 'over', thin: true, valueText: 'v' }));
  assert.match(over, /^<div class="ch-meter ch-meter--thin" data-state="over"><div class="ch-meter-head"><span class="ch-meter-label"><b>L<\/b><\/span><\/div><div class="ch-meter-track" role="meter" aria-label="L" aria-valuemin="0" aria-valuemax="5" aria-valuenow="5" aria-valuetext="v"><svg class="ch-meter-bar" aria-hidden="true" focusable="false"><rect class="ch-meter-bar-fill" width="100%" height="100%" rx="2"><\/rect><\/svg><\/div><\/div>$/);
  // A little used still shows; nothing used draws no fill. No style attribute anywhere.
  assert.match(toHtml(meter({ label: 'x', used: 1, max: 100000, valueText: 'v' })), /width="1%"/);
  assert.doesNotMatch(toHtml(meter({ label: 'x', used: 0, max: 10, valueText: 'v' })), /ch-meter-bar-fill|style=/);
});

test('version history: the versions from the newest down, the earlier ones, a comparison that needs no script', async () => {
  const { versionHistory, versionCompare } = await import('../components/version-history/markup.ts');
  assert.equal(toHtml(versionHistory({ label: '版本记录', items: [{ href: '/v?a=1&b=2', what: 'V2', state: raw('<span class="ch-badge">已启用</span>'), who: '张三', current: true }, { what: 'V1', who: '李四' }], older: { href: '/o', label: '更早的版本' }, compare: raw('<form></form>') })),
    '<div class="ch-versions ch-versions--plain"><ol class="ch-versions-list" aria-label="版本记录"><li class="ch-versions-item is-current"><span class="ch-versions-rail" aria-hidden="true"><span class="ch-versions-dot"></span></span><div class="ch-versions-body"><div class="ch-versions-head"><a class="ch-versions-what" href="/v?a=1&amp;b=2">V2</a><span class="ch-badge">已启用</span></div><span class="ch-versions-who">张三</span></div></li><li class="ch-versions-item"><span class="ch-versions-rail" aria-hidden="true"><span class="ch-versions-dot"></span></span><div class="ch-versions-body"><div class="ch-versions-head"><span class="ch-versions-what">V1</span></div><span class="ch-versions-who">李四</span></div></li></ol><a class="ch-versions-older" href="/o">更早的版本</a><form></form></div>');
  const form = toHtml(versionCompare({ action: '/diff', label: '比较知识版本', hidden: { space: 's<1>' }, submit: '比较知识版本', from: { label: '从', name: 'from', options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B', selected: true }] }, to: { label: '到', name: 'to', options: [{ value: 'a', label: 'A' }] } }));
  assert.match(form, /^<form class="ch-versions-form" method="get" action="\/diff" aria-label="比较知识版本"><input type="hidden" name="space" value="s&lt;1&gt;"><label class="ch-versions-field">从<span class="ch-input ch-input--sm ch-input--select"><select name="from"><option value="a">A<\/option><option value="b" selected>B<\/option><\/select><svg/);
  assert.match(form, /<label class="ch-versions-field">到<span class="ch-input ch-input--sm ch-input--select"><select name="to"><option value="a">A<\/option><\/select>/);
  assert.match(form, /<button type="submit" class="ch-btn ch-btn--secondary ch-btn--sm"><svg class="ch-i" width="14" height="14"[^>]*>.*<\/svg>比较知识版本<\/button><\/form>$/);
});

test('version history: two ticked versions compared without script, and the server\'s answer when the count is not two', async () => {
  const { versionPicks } = await import('../components/version-history/markup.ts');
  const items = [{ value: 'v2', what: 'V2', href: '/v/2', who: '张三', pickLabel: '选择 V2', current: true, picked: true }, { value: 'v<1>', what: 'V1', who: '李四', pickLabel: '选择 V1' }];
  const form = toHtml(versionPicks({ action: '/diff', label: '知识版本记录', name: 'v', hidden: { space: 'me' }, items, older: { href: '/o', label: '更早的版本' }, submit: '比较知识版本', hint: '勾选两个版本再比较' }));
  // The history is the GET form; the list keeps its name, each version a pick box sending its value under one name.
  assert.match(form, /^<form class="ch-versions ch-versions--picks" method="get" action="\/diff"><input type="hidden" name="space" value="me"><ol class="ch-versions-list" aria-label="知识版本记录">/);
  assert.match(form, /<li class="ch-versions-item is-current"><label class="ch-versions-pick"><input type="checkbox" name="v" value="v2" aria-label="选择 V2" checked><\/label><span class="ch-versions-rail" aria-hidden="true"><span class="ch-versions-dot"><\/span><\/span><div class="ch-versions-body"><div class="ch-versions-head"><a class="ch-versions-what" href="\/v\/2">V2<\/a><\/div><span class="ch-versions-who">张三<\/span><\/div><\/li>/);
  assert.match(form, /<li class="ch-versions-item"><label class="ch-versions-pick"><input type="checkbox" name="v" value="v&lt;1&gt;" aria-label="选择 V1"><\/label>.*<span class="ch-versions-what">V1<\/span>/);
  // Under the list: the earlier ones, then the button and the hint beside it.
  assert.match(form, /<\/ol><a class="ch-versions-older" href="\/o">更早的版本<\/a><div class="ch-versions-submit"><button type="submit" class="ch-btn ch-btn--secondary ch-btn--sm"><svg class="ch-i" width="14" height="14"[^>]*>.*<\/svg>比较知识版本<\/button><span class="ch-versions-hint">勾选两个版本再比较<\/span><\/div><\/form>$/);
  // The server's answer takes the hint's place as an alert line; no style or script anywhere.
  const problem = toHtml(versionPicks({ action: '/diff', label: 'L', name: 'v', items, submit: 'S', hint: 'H', problem: '只勾选了 1 个版本' }));
  assert.match(problem, /<span class="ch-versions-hint is-problem" role="alert"><svg class="ch-i" width="13" height="13"[^>]*>.*<\/svg>只勾选了 1 个版本<\/span><\/div><\/form>$/);
  assert.doesNotMatch(problem, />H</);
  assert.doesNotMatch(form + problem, /style=|<script|\son[a-z]+=/);
});

test('form without sections: fields two to a row, one across it, a part folded away that opens without script', async () => {
  const { formGrid, formWide, formFold } = await import('../components/form/markup.ts');
  assert.equal(toHtml(formGrid({ attrs: { 'data-fields': true }, children: [raw('<label class="ch-field">a</label>'), formWide(raw('<label class="ch-field">b</label>'))] })),
    '<div class="ch-form-grid" data-fields><label class="ch-field">a</label><div class="ch-form-wide"><label class="ch-field">b</label></div></div>');
  assert.match(toHtml(formFold({ title: '结构化数据与适用条件', hint: '都可以留空', attrs: { 'data-editor-advanced': true }, children: 'F' })),
    /^<details class="ch-form-fold" data-editor-advanced><summary><svg class="ch-i ch-form-fold-chev" width="14" height="14"[^>]*><path d="m9 18 6-6-6-6"\/><\/svg><span class="ch-form-fold-title">结构化数据与适用条件<\/span><span class="ch-form-fold-hint">都可以留空<\/span><\/summary><div class="ch-form-fold-body">F<\/div><\/details>$/);
  assert.match(toHtml(formFold({ title: 'T', open: true, children: '' })), /^<details class="ch-form-fold" open><summary>/);
  assert.equal(toHtml(formGrid({ single: true, children: '' })), '<div class="ch-form-grid ch-form-grid--single"></div>');
});

test('who it is shared with, without script: a fieldset named by a visible legend, radio choices, the one asking for a member opens its field', async () => {
  const { shareAudience } = await import('../components/share-panel/markup.ts');
  const { cssFor } = await import('../lib/render.mjs');
  const out = toHtml(shareAudience({ name: 'audience', label: '分享给', people: raw('<label>M</label>'), modes: [{ value: 'member', name: '指定成员', desc: 'd', people: true, checked: true }, { value: 'administrators', name: '全体管理员', icon: raw('<i></i>') }] }));
  assert.match(out, /^<fieldset class="ch-share-audience"><legend>分享给<\/legend><div class="ch-share-modes"><label class="ch-share-mode ch-share-mode--people"><input type="radio" name="audience" value="member" checked><span class="ch-share-mode-icon"><svg class="ch-i" width="14" height="14"[^>]*>.+?<\/svg><\/span><span class="ch-share-mode-text"><span class="ch-share-mode-name">指定成员<\/span><span class="ch-share-mode-desc">d<\/span><\/span><\/label>/);
  assert.match(out, /<label class="ch-share-mode"><input type="radio" name="audience" value="administrators"><span class="ch-share-mode-icon"><i><\/i><\/span><span class="ch-share-mode-text"><span class="ch-share-mode-name">全体管理员<\/span><\/span><\/label><\/div><div class="ch-share-people-wrap"><div class="ch-share-people-inner"><label>M<\/label><\/div><\/div><\/fieldset>$/);
  // The fieldset's own frame is gone; its legend reads as a field's label.
  assert.match(cssFor(['share-panel']), /\.ch-share-audience \{[^}]*margin: 0; padding: 0; border: 0; \}\n\.ch-share-audience > legend \{ padding: 0; margin-bottom: 6px; font: 500 calc\(13px \+ var\(--type-shift\)\)/);
});

test('a date range without script: from and to as two boxes named beside them, for the page\'s filter form', async () => {
  const { dateRangeFields } = await import('../components/date-range/markup.ts');
  assert.equal(toHtml(dateRangeFields({ label: '自定义时间范围', from: { label: '从', name: 'from', value: '2026-11-01', placeholder: '2026-11-01' }, to: { label: '到', name: 'to', attrs: { 'aria-invalid': 'true' } } })),
    '<span class="ch-daterange-fields" role="group" aria-label="自定义时间范围"><label class="ch-toolbar-field">从<input class="ch-control" name="from" value="2026-11-01" placeholder="2026-11-01" autocomplete="off"></label><label class="ch-toolbar-field">到<input class="ch-control" name="to" value="" autocomplete="off" aria-invalid="true"></label></span>');
  assert.match(toHtml(dateRangeFields({ from: { label: 'a', name: 'f' }, to: { label: 'b', name: 't' } })), /^<span class="ch-daterange-fields"><label/);
});

test('steps: each step\'s state said in words after its name, for assistive technology; the step in progress or that failed marked', async () => {
  const { stepper, stepsClass } = await import('../components/stepper/markup.ts');
  const words = { done: '已完成', current: '进行中', pending: '未开始', failed: '失败' };
  assert.equal(toHtml(stepper({ label: '步骤', words, steps: [{ title: '上传', state: 'done' }, { title: ['发布', ' ', raw('<span class="ch-tag">T</span>')], state: 'current' }, { title: '完成', state: 'pending', meta: 'm' }] })),
    '<ol class="ch-steps" aria-label="步骤"><li class="ch-steps-item" data-state="done"><span class="ch-steps-mark"><svg class="ch-i" width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 6 9 17l-5-5"/></svg></span><span class="ch-steps-text"><span class="ch-steps-title">上传<span class="ch-visually-hidden">，已完成</span></span></span></li><li class="ch-steps-item" data-state="current" aria-current="step"><span class="ch-steps-mark">2</span><span class="ch-steps-text"><span class="ch-steps-title">发布 <span class="ch-tag">T</span><span class="ch-visually-hidden">，进行中</span></span></span></li><li class="ch-steps-item" data-state="pending"><span class="ch-steps-mark">3</span><span class="ch-steps-text"><span class="ch-steps-title">完成<span class="ch-visually-hidden">，未开始</span></span><span class="ch-steps-meta">m</span></span></li></ol>');
  // The step that failed: a cross, marked as the step; the steps after it not begun.
  assert.match(toHtml(stepper({ label: 's', words, vertical: true, steps: [{ title: 'a', state: 'failed' }, { title: 'b', state: 'pending' }] })),
    /^<ol class="ch-steps ch-steps--vertical" aria-label="s"><li class="ch-steps-item" data-state="failed" aria-current="step"><span class="ch-steps-mark"><svg class="ch-i" width="12" height="12"[^>]*><path d="M18 6 6 18"\/><path d="m6 6 12 12"\/><\/svg><\/span><span class="ch-steps-text"><span class="ch-steps-title">a<span class="ch-visually-hidden">，失败<\/span><\/span><\/span><\/li><li class="ch-steps-item" data-state="pending"><span class="ch-steps-mark">2<\/span>/);
  // Every step done: no step is in progress.
  assert.doesNotMatch(toHtml(stepper({ label: 's', words, steps: [{ title: 'a', state: 'done' }, { title: 'b', state: 'done' }] })), /aria-current/);
  // A state without its word is refused rather than left unsaid.
  assert.throws(() => stepper({ label: 's', words: { done: 'd', current: 'c', pending: 'p' }, steps: [{ title: 'a', state: 'failed' }] }), /failed step needs its word/);
  assert.equal(stepsClass({ vertical: true }), 'ch-steps ch-steps--vertical');
});

test('a part folded away: an accordion of one item, the arrow and the title in its summary, the page\'s attributes on the item', async () => {
  const { accordion } = await import('../components/accordion/markup.ts');
  const chev = '<svg class="ch-i ch-accordion-chev" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m9 18 6-6-6-6"/></svg>';
  assert.equal(toHtml(accordion({ title: '说明', children: raw('<p>x</p>') })),
    `<div class="ch-accordion"><details class="ch-accordion-item"><summary>${chev}<span class="ch-accordion-title">说明</span></summary><div class="ch-accordion-body"><p>x</p></div></details></div>`);
  // Every option: the compact size, open from the start, the id and the page's attributes on the item, the summary's title.
  assert.equal(toHtml(accordion({ sm: true, open: true, id: 'h', attrs: { 'data-guide': true, 'data-n': '2' }, summaryTitle: '"提示"', title: raw('<span>T</span>'), children: 'b' })),
    `<div class="ch-accordion ch-accordion--sm"><details class="ch-accordion-item" id="h" data-guide data-n="2" open><summary title="&quot;提示&quot;">${chev}<span class="ch-accordion-title"><span>T</span></span></summary><div class="ch-accordion-body">b</div></details></div>`);
  assert.doesNotMatch(toHtml(accordion({ title: 't', open: false })), / open|title=/);
});

test('a card as the console writes it: the head\'s parts only when given, its meta as a note, a flush body, a foot; a tile with a link over it', async () => {
  const { card, tile } = await import('../components/card/markup.ts');
  assert.equal(toHtml(card({ children: 'b' })), '<section class="ch-card"><div class="ch-card-body">b</div></section>');
  assert.equal(toHtml(card({ head: { title: 'T' }, children: 'b', flush: false })), '<section class="ch-card"><div class="ch-card-head"><h2 class="ch-card-title">T</h2></div><div class="ch-card-body">b</div></section>');
  assert.equal(toHtml(card({ head: { title: raw('<span>T</span>'), meta: '3 条', tail: raw('<a href="/x">x</a>') }, flush: true, children: 'b', foot: raw('<a href="/f">f</a>') })),
    '<section class="ch-card"><div class="ch-card-head"><h2 class="ch-card-title"><span>T</span></h2><span class="ch-meta">3 条</span><span class="ch-card-tail"><a href="/x">x</a></span></div><div class="ch-card-body" data-flush>b</div><div class="ch-card-foot"><a href="/f">f</a></div></section>');
  assert.equal(toHtml(tile({ children: raw('<div class="ch-stat"></div>'), link: { href: '/r?a=1&b=2', label: '查看任务列表' } })),
    '<div class="ch-card ch-tile"><div class="ch-stat"></div><a class="ch-tile-link" href="/r?a=1&amp;b=2" aria-label="查看任务列表"></a></div>');
  assert.equal(toHtml(tile({ children: 'f' })), '<div class="ch-card ch-tile">f</div>');
});

test('the live indicator of a page that never pauses: hidden in its live state, a status, the words from the page, an empty time, no button', async () => {
  const { liveIndicator, liveClass } = await import('../components/live-indicator/markup.ts');
  assert.equal(toHtml(liveIndicator({ id: 'live-state', word: '连接中断，正在重新连接', sep: '· 数据截至' })),
    '<span class="ch-live" id="live-state" data-state="live" role="status" hidden><span class="ch-live-dot" aria-hidden="true"></span><span class="ch-live-text"><span class="ch-live-word">连接中断，正在重新连接</span><span class="ch-live-sep">· 数据截至</span><time class="ch-live-time"></time></span></span>');
  assert.match(toHtml(liveIndicator({ word: 'w', sep: 's' })), /^<span class="ch-live" data-state="live" role="status" hidden>/);
  assert.equal(liveClass(), 'ch-live');
});

test('the console\'s lockup: the hub\'s mark at 22 and the word; the classes of Circle\'s mark and of a lockup', async () => {
  const { brand, brandClass, logoClass } = await import('../components/logo/markup.ts');
  assert.equal(toHtml(brand({ word: 'circle-hub' })),
    '<div class="ch-brand"><svg class="ch-hubmark" width="22" height="22" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle class="o" cx="32" cy="32" r="20"></circle><circle class="k" cx="32" cy="32" r="8"></circle><g class="sats"><circle class="s1" cx="32" cy="12" r="6.5"></circle><circle class="s2" cx="52" cy="32" r="6.5"></circle><circle class="s3" cx="32" cy="52" r="6.5"></circle><circle class="s4" cx="12" cy="32" r="6.5"></circle></g></svg><span class="ch-brand-word">circle-hub</span></div>');
  assert.equal(logoClass(), 'ch-logo');
  assert.equal(brandClass(), 'ch-brand');
});

test('a segmented choice a product\'s script drives: the group\'s attributes after its class, radios with aria-checked, one Tab stop', async () => {
  const { segmented } = await import('../components/segmented/markup.ts');
  assert.equal(toHtml(segmented({ label: '主题', attrs: { 'data-theme-switch': true, hidden: true }, choices: [{ label: '跟随系统', checked: true, attrs: { 'data-theme-choice': 'system' } }, { label: '浅色', attrs: { 'data-theme-choice': 'light' } }, { label: '深色', attrs: { 'data-theme-choice': 'dark' } }] })),
    '<div class="ch-seg" data-theme-switch hidden role="radiogroup" aria-label="主题"><button type="button" role="radio" data-theme-choice="system" aria-checked="true" tabindex="0">跟随系统</button><button type="button" role="radio" data-theme-choice="light" aria-checked="false" tabindex="-1">浅色</button><button type="button" role="radio" data-theme-choice="dark" aria-checked="false" tabindex="-1">深色</button></div>');
  // None checked: the first choice is the Tab stop. The size and the block width as segClass() gives them.
  assert.equal(toHtml(segmented({ label: 'l', size: 'sm', block: true, choices: [{ label: 'a' }, { label: 'b', checked: false }] })),
    '<div class="ch-seg ch-seg--sm ch-seg--block" role="radiogroup" aria-label="l"><button type="button" role="radio" aria-checked="false" tabindex="0">a</button><button type="button" role="radio" aria-checked="false" tabindex="-1">b</button></div>');
  assert.match(toHtml(segmented({ label: 'l', choices: [{ label: 'a' }, { label: 'b', checked: true }] })), /aria-checked="false" tabindex="-1">a<\/button><button type="button" role="radio" aria-checked="true" tabindex="0">b</);
});

test('paging for a list read by cursor: what this page shows, the steps as small secondary link buttons with their chevrons, a missing step left out', async () => {
  const { pager, pagerClass } = await import('../components/pagination/markup.ts');
  const left = '<svg class="ch-i" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m15 18-6-6 6-6"/></svg>';
  const right = '<svg class="ch-i" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m9 18 6-6-6-6"/></svg>';
  assert.equal(toHtml(pager({ label: '分页', info: raw('本页 <b>30</b> 次运行'), previous: { href: '/r?o=0&v=1', label: '上一页' }, next: { href: '/r?o=60', label: '下一页' } })),
    `<nav class="ch-pager" aria-label="分页"><span class="ch-pager-info">本页 <b>30</b> 次运行</span><div class="ch-pager-pages"><a class="ch-btn ch-btn--secondary ch-btn--sm" href="/r?o=0&amp;v=1">${left}上一页</a><a class="ch-btn ch-btn--secondary ch-btn--sm" href="/r?o=60">下一页${right}</a></div></nav>`);
  assert.equal(toHtml(pager({ label: '分页', next: { href: '/n', label: '下一页' } })),
    `<nav class="ch-pager" aria-label="分页"><div class="ch-pager-pages"><a class="ch-btn ch-btn--secondary ch-btn--sm" href="/n">下一页${right}</a></div></nav>`);
  assert.equal(toHtml(pager({ label: '分页', info: 'i' })), '<nav class="ch-pager" aria-label="分页"><span class="ch-pager-info">i</span></nav>');
  assert.equal(pagerClass(), 'ch-pager');
});

test('every gallery case renders', async () => {
  const { readdirSync, existsSync } = await import('node:fs');
  let count = 0;
  for (const id of readdirSync(new URL('../components/', import.meta.url))) {
    if (!existsSync(new URL(`../components/${id}/demos.ts`, import.meta.url))) continue;
    const { cases } = await import(`../components/${id}/demos.ts`);
    for (const [name, make] of Object.entries(cases as Record<string, () => Parameters<typeof toHtml>[0]>)) {
      assert.ok(toHtml(make()).startsWith('<'), `${id}/${name}`);
      count++;
    }
  }
  assert.ok(count >= 5);
});

test('class functions for the workbench\'s own elements', async () => {
  const { tooltipClass } = await import('../components/tooltip/markup.ts');
  const { kbdClass } = await import('../components/kbd/markup.ts');
  const { toastClass, toastsClass } = await import('../components/toast/markup.ts');
  const { bannerClass } = await import('../components/banner/markup.ts');
  const { linkClass } = await import('../components/link/markup.ts');
  const { searchClass } = await import('../components/search-field/markup.ts');
  const { tagClass } = await import('../components/tag/markup.ts');
  const { fileClass } = await import('../components/file-chip/markup.ts');
  const { progressClass } = await import('../components/progress/markup.ts');
  const { spinnerClass } = await import('../components/spinner/markup.ts');
  assert.equal(tooltipClass(), 'ch-tooltip');
  assert.equal(tooltipClass({ below: true }), 'ch-tooltip ch-tooltip--below');
  assert.equal(kbdClass({ size: 'sm' }), 'ch-kbd ch-kbd--sm');
  assert.equal(toastClass(), 'ch-toast');
  assert.equal(toastsClass({ inline: true }), 'ch-toasts ch-toasts--inline');
  assert.equal(bannerClass({ tone: 'warn' }), 'ch-banner ch-banner--warn');
  assert.equal(bannerClass({ tone: 'neutral', page: true }), 'ch-banner ch-banner--page');
  assert.equal(linkClass({ quiet: true, size: 'sm' }), 'ch-link ch-link--quiet ch-link--sm');
  assert.equal(searchClass(), 'ch-input ch-search');
  assert.equal(searchClass({ size: 'sm' }), 'ch-input ch-search ch-input--sm');
  assert.equal(tagClass({ mono: true }), 'ch-tag ch-tag--mono');
  assert.equal(fileClass({ narrow: true }), 'ch-file ch-file--narrow');
  assert.equal(fileClass({ size: 'sm' }), 'ch-file ch-file--sm');
  const { chipClass, chipRowClass } = await import('../components/filter-chip/markup.ts');
  assert.equal(`${chipRowClass()} > ${chipClass()}`, 'ch-chip-row > ch-chip');
  assert.equal(progressClass({ size: 'lg' }), 'ch-progress ch-progress--lg');
  assert.equal(spinnerClass({ size: 'sm', kind: 'ring' }), 'ch-spinner ch-spinner--sm ch-spinner--ring');
  const { menuClass, menuItemClass, MENU_PARTS } = await import('../components/dropdown-menu/markup.ts');
  assert.equal(menuClass(), 'ch-float ch-menu');
  assert.equal(menuItemClass({ danger: true }), 'ch-menu-item ch-menu-item--danger');
  assert.equal(MENU_PARTS.heading, 'ch-menu-heading');
  const { errorClass, ERROR_PARTS } = await import('../components/error-state/markup.ts');
  assert.equal(errorClass({ inline: true, framed: true }), 'ch-error ch-error--inline ch-error--framed');
  assert.equal(ERROR_PARTS.title, 'ch-error-title');
  // Every part class a banner or an error state hands out is one its style sheet draws.
  const { BANNER_PARTS } = await import('../components/banner/markup.ts');
  const { readFileSync } = await import('node:fs');
  const { controlClass, inputClass, FIELD_PARTS } = await import('../components/text-field/markup.ts');
  const { selectClass } = await import('../components/select/markup.ts');
  assert.equal(controlClass({ size: 'sm', block: true }), 'ch-control ch-control--sm ch-control--block');
  assert.equal(inputClass({ size: 'sm' }), 'ch-input ch-input--sm');
  assert.equal(selectClass({ block: true }), 'ch-select ch-select--block');
  const { sectionClass, sectionsClass, SECTION_PARTS, settingClass, SETTING_PARTS } = await import('../components/section/markup.ts');
  assert.equal(sectionClass({ block: true }), 'ch-section ch-section--block');
  assert.equal(sectionsClass({ panel: true }), 'ch-sections ch-sections--panel');
  assert.equal(SECTION_PARTS.item, 'ch-section-item');
  assert.equal(settingClass(), 'ch-setting');
  const { codeClass, CODE_PARTS, CODE_TOKENS } = await import('../components/code-block/markup.ts');
  assert.equal(codeClass({ plain: true, wrap: true }), 'ch-code ch-code--plain ch-code--wrap');
  const { tableWrapClass, tableClass, TABLE_PARTS } = await import('../components/data-table/markup.ts');
  assert.equal(tableWrapClass({ flush: true, fixed: true }), 'ch-table-wrap ch-table-wrap--flush ch-table-wrap--fixed');
  assert.equal(tableWrapClass({ content: true, fold: true, tight: true }), 'ch-table-wrap ch-table-wrap--content ch-table-wrap--fold ch-table-wrap--tight');
  assert.equal(tableClass(), 'ch-table');
  assert.equal(TABLE_PARTS.scroll, 'ch-table-scroll');
  const { techClass, TECH_PARTS } = await import('../components/tech-details/markup.ts');
  assert.equal(techClass(), 'ch-tech');
  const { toolbarClass, TOOLBAR_PARTS } = await import('../components/toolbar/markup.ts');
  assert.equal(toolbarClass(), 'ch-toolbar');
  const { listClass, rowClass, ROW_PARTS } = await import('../components/list-row/markup.ts');
  assert.equal(listClass({ lined: true }), 'ch-list ch-list--lined');
  assert.equal(rowClass({ selected: true }), 'ch-row is-selected');
  const { radioClass, radioGroupClass, RADIO_PARTS } = await import('../components/radio/markup.ts');
  const { checkClass, checkGroupClass, CHECK_PARTS } = await import('../components/checkbox/markup.ts');
  assert.equal(radioClass({ card: true }), 'ch-radio ch-radio--card');
  assert.equal(radioGroupClass(), 'ch-radio-group');
  assert.equal(checkClass(), 'ch-check');
  assert.equal(checkGroupClass(), 'ch-check-group');
  const { treeClass, TREE_PARTS } = await import('../components/tree-view/markup.ts');
  assert.equal(treeClass(), 'ch-tree');
  const { DRAWER_PARTS, drawerBarClass, drawerFrameClass, drawerFileMarkClass } = await import('../components/drawer/markup.ts');
  assert.equal(drawerBarClass({ tight: true }), 'ch-drawer-bar ch-drawer-bar--tight');
  assert.equal(drawerFrameClass({ page: true }), 'ch-drawer-frame ch-drawer-frame--page');
  assert.equal(DRAWER_PARTS.fileHead, 'ch-drawer-file-head');
  assert.equal(DRAWER_PARTS.fileEditor, 'ch-drawer-file-editor');
  // The editor's change marks: one class for each kind, each drawn in the drawer's style sheet.
  const drawerCss = (await import('node:fs')).readFileSync(new URL('../components/drawer/style.css', import.meta.url), 'utf8');
  for (const kind of ['changed', 'added', 'deleted', 'deleted-below'] as const) {
    assert.equal(drawerFileMarkClass(kind), `ch-drawer-file-mark ch-drawer-file-mark--${kind}`);
    assert.match(drawerCss, new RegExp(`\\.ch-drawer-file-mark--${kind}::before`));
  }
  const { TERM_PARTS } = await import('../components/terminal/markup.ts');
  assert.equal(TERM_PARTS.screen, 'ch-term-screen');
  const { countClass } = await import('../components/count/markup.ts');
  const { thinkClass, THINK_PARTS } = await import('../components/thinking/markup.ts');
  assert.equal(thinkClass(), 'ch-think');
  const { diffClass, DIFF_PARTS } = await import('../components/diff/markup.ts');
  assert.equal(diffClass({ compact: true, copy: true }), 'ch-diff ch-diff--compact ch-diff--copy');
  assert.equal(countClass({ tone: 'new' }), 'ch-count ch-count--new');
  assert.equal(countClass({ pill: true }), 'ch-count ch-count--pill');
  const { meterClass, METER_PARTS } = await import('../components/meter/markup.ts');
  const { FORM_PARTS } = await import('../components/form/markup.ts');
  assert.equal(meterClass({ thin: true }), 'ch-meter ch-meter--thin');
  for (const [id, parts] of [['banner', BANNER_PARTS], ['error-state', ERROR_PARTS], ['meter', METER_PARTS], ['text-field', FIELD_PARTS], ['section', SECTION_PARTS], ['section', SETTING_PARTS], ['code-block', CODE_PARTS], ['code-block', CODE_TOKENS], ['tech-details', TECH_PARTS], ['toolbar', TOOLBAR_PARTS], ['data-table', TABLE_PARTS], ['form', FORM_PARTS], ['list-row', ROW_PARTS], ['radio', RADIO_PARTS], ['checkbox', CHECK_PARTS], ['tree-view', TREE_PARTS], ['drawer', DRAWER_PARTS], ['thinking', THINK_PARTS], ['diff', Object.fromEntries(Object.entries(DIFF_PARTS).filter(([key]) => key !== 'add' && key !== 'del'))]] as const) {
    const css = readFileSync(new URL(`../components/${id}/style.css`, import.meta.url), 'utf8');
    for (const name of Object.values(parts)) assert.match(css, new RegExp(`\\.${name}\\b`), `${id}: ${name}`);
  }
});

test('the conversation, composer and overview helpers name classes their style sheets draw', async () => {
  const { readFileSync } = await import('node:fs');
  const m = async (id: string) => import(`../components/${id}/markup.ts`);
  const call = await m('tool-call');
  assert.equal(call.toolCallClass(), 'ch-toolcall');
  assert.equal(call.toolCallsClass({ stack: true }), 'ch-toolcalls ch-toolcalls--stack');
  assert.equal((await m('response')).replyClass({ interim: true }), 'ch-reply is-interim');
  assert.equal((await m('response')).replyActionsClass(), 'ch-reply-actions');
  assert.equal((await m('response')).replyActionsClass({ quiet: true }), 'ch-reply-actions is-quiet');
  assert.equal((await m('response')).PROSE, 'ch-prose');
  assert.equal((await m('user-message')).msgClass({ shell: true }), 'ch-msg ch-msg--shell');
  assert.equal((await m('model-picker')).modelMenuClass({ effort: true }), 'ch-model-menu ch-model-menu--effort');
  assert.equal((await m('question-card')).askClass({ multi: true }), 'ch-ask ch-ask--multi');
  assert.equal((await m('time')).whenClass({ mono: true }), 'ch-when ch-when--mono');
  assert.equal((await m('waiting')).waitClass({ block: true }), 'ch-wait ch-wait--block');
  assert.equal((await m('context-meter')).ctxMeterClass({ lg: true }), 'ch-ctx-meter ch-ctx-meter--lg');
  assert.equal((await m('file-changes')).changesStateClass('fail'), 'ch-changes-state--fail');
  assert.equal((await m('background-tasks')).jobsListClass(), 'ch-jobs-list');
  assert.equal((await m('search-field')).findBarClass(), 'ch-search-find');
  assert.equal((await m('browser')).securityClass({ warn: true }), 'ch-browser-security ch-browser-security--warn');
  const sets: [string, string][] = [['tool-call', 'TOOLCALL_PARTS'], ['tool-group', 'TOOLGROUP_PARTS'], ['streaming', 'STREAM_PARTS'], ['composer', 'COMPOSER_PARTS'], ['overview-panel', 'OVERVIEW_PARTS'], ['response', 'REPLY_PARTS'], ['user-message', 'MSG_PARTS'], ['slash-menu', 'SLASH_PARTS'], ['mention-picker', 'MENTION_PARTS'], ['plan', 'PLAN_PARTS'], ['model-picker', 'MODEL_PARTS'], ['permission-request', 'REQUEST_PARTS'], ['question-card', 'ASK_PARTS'], ['agent-tree', 'AGENTS_PARTS'], ['waiting', 'WAIT_PARTS'], ['context-meter', 'CTX_PARTS'], ['plan-usage', 'USAGE_PARTS'], ['file-changes', 'CHANGES_PARTS'], ['background-tasks', 'JOBS_PARTS'], ['goal', 'GOAL_PARTS'], ['terminal', 'TERM_PARTS'], ['search-field', 'SEARCH_PARTS'], ['dropdown-menu', 'MENU_PARTS'], ['browser', 'BROWSER_PARTS']];
  for (const [id, name] of sets) {
    const parts = (await m(id))[name] as Record<string, string>;
    assert.ok(parts && Object.keys(parts).length, `${id}: ${name}`);
    const css = readFileSync(new URL(`../components/${id}/style.css`, import.meta.url), 'utf8');
    for (const value of Object.values(parts)) assert.match(css, new RegExp(`\\.${value}\\b`), `${id}: ${value}`);
  }
});

test('file types: the class helper reads the same table as the gallery script', async () => {
  const { FILE_EXTENSIONS, FILE_KIND_ICON, fileKind } = await import('../components/file-icon/markup.ts');
  const script = (await import('node:fs')).readFileSync(new URL('../components/file-icon/script.js', import.meta.url), 'utf8');
  const table = (name: string) => Function(`return (${script.match(new RegExp(`const ${name} = (\\{[\\s\\S]*?\\});`))![1]})`)();
  assert.deepEqual(FILE_EXTENSIONS, table('EXT'));
  assert.deepEqual(FILE_KIND_ICON, Object.fromEntries(Object.entries(table('KIND') as Record<string, string[]>).map(([k, v]) => [k, v[0]])));
  assert.deepEqual(fileKind('src/App.tsx'), { kind: 'code', ext: 'tsx' });
  assert.deepEqual(fileKind('docs/'), { kind: 'folder', ext: '' });
  assert.deepEqual(fileKind('Makefile'), { kind: 'other', ext: '' });
});

test('the workbench knowledge page\'s class helpers name classes their style sheets draw', async () => {
  const { readFileSync } = await import('node:fs');
  const m = async (id: string) => import(`../components/${id}/markup.ts`);
  const entry = await m('knowledge-row');
  assert.equal(entry.entriesClass(), 'ch-entries');
  assert.equal(entry.entryClass({ compact: true, selected: true }), 'ch-entry ch-entry--compact is-selected');
  assert.equal(entry.entryStateClass('pending'), 'ch-entry-state ch-entry-state--pending');
  assert.equal(entry.entryStateClass(), 'ch-entry-state');
  const memory = await m('memory-item');
  assert.equal(`${memory.memoriesClass()} > ${memory.memoryClass()}`, 'ch-memories > ch-memory');
  assert.equal((await m('source-block')).sourceClass({ wrap: true, compact: true }), 'ch-source ch-source--wrap ch-source--compact');
  assert.equal((await m('source-block')).sourcesClass(), 'ch-sources');
  assert.equal((await m('refusal')).refusalClass({ line: true }), 'ch-refusal ch-refusal--line');
  assert.equal((await m('version-history')).versionsClass({ plain: true }), 'ch-versions ch-versions--plain');
  assert.equal((await m('sync-conflict')).conflictClass(), 'ch-conflict');
  assert.equal((await m('page-header')).pageHeadClass(), 'ch-page-head');
  assert.equal((await m('split-pane')).splitHandleClass({ free: true }), 'ch-split-handle ch-split-handle--free');
  assert.equal((await m('workbench-shell')).wbNavClass({ dialog: true }), 'ch-wb-nav ch-wb-nav--dialog');
  assert.equal((await m('tooltip')).tooltipClass({ lines: true }), 'ch-tooltip ch-tooltip--lines');
  assert.equal((await m('icon-button')).iconBtnClass({ away: true }), 'ch-icon-btn ch-icon-btn--away');
  assert.equal((await m('tooltip')).tooltipClass({ below: true }), 'ch-tooltip ch-tooltip--below');
  assert.equal((await m('split-pane')).splitHandleClass({ edge: true }), 'ch-split-handle ch-split-handle--edge');
  const sets: [string, string][] = [
    ['empty-state', 'EMPTY_PARTS'],
    ['knowledge-row', 'ENTRY_PARTS'],
    ['memory-item', 'MEMORY_PARTS'],
    ['source-block', 'SOURCE_PARTS'],
    ['refusal', 'REFUSAL_PARTS'],
    ['version-history', 'VERSIONS_PARTS'],
    ['sync-conflict', 'CONFLICT_PARTS'],
    ['page-header', 'PAGE_HEAD_PARTS'],
    ['workbench-shell', 'WB_PARTS'],
    ['split-pane', 'SPLIT_PARTS'],
    ['dialog', 'DIALOG_PARTS'],
    ['card', 'CARD_PARTS'],
  ];
  for (const [id, name] of sets) {
    const parts = (await m(id))[name] as Record<string, string>;
    assert.ok(parts && Object.keys(parts).length, `${id}: ${name}`);
    const css = readFileSync(new URL(`../components/${id}/style.css`, import.meta.url), 'utf8');
    for (const value of Object.values(parts)) assert.match(css, new RegExp(`\\.${value}\\b`), `${id}: ${value}`);
  }
});

test('the drawer buttons are toggle icon buttons: one form, in the workbench\'s sheet, with no tab form or arrow keys left', async () => {
  const { readFileSync } = await import('node:fs');
  const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  const { toggleClass } = await import('../components/toggle-button/markup.ts');
  assert.equal(toggleClass(), 'ch-toggle');
  assert.equal(toggleClass({ accent: true }), 'ch-toggle ch-toggle--accent');
  assert.equal(toggleClass({ plan: true }), 'ch-toggle ch-toggle--plan');
  assert.equal(`${iconBtnClass({ away: true })} ${toggleClass()}`, 'ch-icon-btn ch-icon-btn--away ch-toggle');
  // The workbench takes the toggle: pressed, the pressed ground and a 1-pixel line in the focus colour.
  const products = JSON.parse(read('products/workbench.json')).components as string[];
  assert.ok(products.includes('toggle-button'));
  const { workbenchSheet } = await import('../lib/render.mjs');
  assert.match(workbenchSheet(products), /\n\.ch-toggle\[aria-pressed="true"\] \{ background-color: var\(--surface-pressed\); color: var\(--text-primary\); box-shadow: inset 0 0 0 1px var\(--focus-ring\); \}/);
  // The overview's tabs, its count pill and their arrow keys are gone, and so are the tabs' icon tabs and the drawer's.
  const { OVERVIEW_PARTS } = await import('../components/overview-panel/markup.ts');
  for (const gone of ['tab', 'tabs', 'badge']) assert.equal(gone in OVERVIEW_PARTS, false, gone);
  assert.doesNotMatch(read('components/overview-panel/style.css'), /ch-overview-(tab|badge)/);
  assert.doesNotMatch(read('components/tabs/style.css'), /ch-tabs--icons/);
  assert.doesNotMatch(read('components/drawer/style.css'), /\.ch-drawer-icons [^{]*role="tab/);
  for (const path of ['components/overview-panel/script.js', 'components/drawer/script.js']) assert.doesNotMatch(read(path), /ArrowRight|ArrowLeft/, path);
  // Every drawing of the row is the toggle form; a count on a button is part of its name.
  for (const path of ['components/overview-panel/demo.html', 'components/workbench-shell/demo.html', 'components/workbench-shell/card.html', 'showcase/show-circle.html', 'showcase/show-agents.html']) {
    const html = read(path);
    assert.doesNotMatch(html, /ch-overview-tab|ch-overview-badge/, path);
    const row = html.slice(html.indexOf('aria-label="工作抽屉"'), html.indexOf('</nav>', html.indexOf('aria-label="工作抽屉"')));
    assert.equal(row.match(/class="ch-icon-btn ch-toggle"/g)?.length, 7, path);
    assert.match(row, /aria-label="后台任务 面板，\d 个任务运行中"[^>]*>\{\{i activity\}\}<span class="ch-count" aria-hidden="true"/, path);
  }
});

test('a page\'s request in the browser stays one line under the page, and its sentence is a status a screen reader reads', async () => {
  const { readFileSync } = await import('node:fs');
  const demo = readFileSync(new URL('../components/browser/demo.html', import.meta.url), 'utf8');
  const asks = [...demo.matchAll(/<div class="ch-browser-ask">([\s\S]*?)<\/div>/g)].map((m) => m[1]);
  assert.equal(asks.length, 2);
  for (const ask of asks) assert.match(ask, /^\{\{i [a-z-]+ 14\}\}<span role="status">[^<]+<\/span><button /);
  const meta = JSON.parse(readFileSync(new URL('../components/browser/meta.json', import.meta.url), 'utf8'));
  assert.ok(meta.a11y.some((line: string) => line.includes('role="status"') && line.includes('网页在请求一个文件')));
  const { cssFor } = await import('../lib/render.mjs');
  assert.match(cssFor(['browser']), /\.ch-browser-ask \{ display: flex; align-items: center;/);
});

test('the plan written in plan mode opens as the drawer\'s file; the plan document of its own is gone', async () => {
  const { readFileSync } = await import('node:fs');
  const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  const { PLAN_PARTS } = await import('../components/plan/markup.ts');
  for (const gone of ['doc', 'docHead', 'docWhen', 'docBody']) assert.equal(gone in PLAN_PARTS, false, gone);
  assert.doesNotMatch(read('components/plan/style.css'), /ch-plan-doc/);
  // The demo draws it with the drawer's parts: the file's head (计划, 更新于) and its reading view.
  const demo = read('components/plan/demo.html');
  assert.match(demo, /<section class="ch-drawer-file g-plan-doc" aria-label="计划">\s*<header class="ch-drawer-file-head">[\s\S]*?<strong>计划<\/strong>[\s\S]*?<div class="ch-drawer-file-from"><span>更新于 10:24<\/span><\/div>[\s\S]*?<div class="ch-drawer-file-read" role="region"/);
  const { DRAWER_PARTS } = await import('../components/drawer/markup.ts');
  for (const part of ['file', 'fileHead', 'fileFrom', 'fileRead'] as const) assert.match(demo, new RegExp(`class="${DRAWER_PARTS[part]}[ "]`), part);
  const meta = JSON.parse(read('components/plan/meta.json'));
  assert.ok(meta.rules.some((rule: string) => rule.includes('ch-drawer-file') && rule.includes('Circle 还没有在这个会话里写计划。')));
});

test('an open file\'s head is 59 px, and the file index beside it takes that height for its toolbar so their rules meet', async () => {
  const { DRAWER_PARTS, drawerBarClass } = await import('../components/drawer/markup.ts');
  assert.equal(DRAWER_PARTS.fileIndex, 'ch-drawer-file-index');
  assert.equal(drawerBarClass(), 'ch-drawer-bar');
  const { cssFor } = await import('../lib/render.mjs');
  const css = cssFor(['drawer']);
  const height = (selector: string) => css.match(new RegExp(`\\n${selector.replace(/[.-]/g, (c) => '\\' + c)} \\{[^}]*?height: (\\d+)px`))?.[1];
  assert.equal(height('.ch-drawer-bar'), '44');
  assert.equal(height('.ch-drawer-file-head'), '59');
  assert.equal(height('.ch-drawer-file-index .ch-drawer-bar'), height('.ch-drawer-file-head'));
  const { readFileSync } = await import('node:fs');
  const meta = JSON.parse(readFileSync(new URL('../components/drawer/meta.json', import.meta.url), 'utf8'));
  assert.ok(meta.rules.some((rule: string) => rule.includes('ch-drawer-bar') && rule.includes('59 像素') && rule.includes('ch-drawer-file-index')));
});
