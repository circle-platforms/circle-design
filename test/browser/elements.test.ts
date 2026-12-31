// What the Hub's and Circle's UI tests proved about an element, proved once here on the element (owner, 2026-12-31: every
// UI test is a test of a circle-design module or element; the products check their calls, input, output and where things
// stand). What needs no browser is in ../elements.test.ts. npm run test:browser; CH_CHROMIUM names another browser, as
// for check.mjs.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { chromium, type Browser, type Page } from 'playwright';
import { h, toHtml } from '../../lib/markup.ts';
import { cssFor, workbenchSheet } from '../../lib/render.mjs';
import { loadTokens } from '../../lib/tokens.mjs';
import { appShell } from '../../components/app-shell/markup.ts';
import { tile, tilesClass } from '../../components/card/markup.ts';
import { copyClass } from '../../components/copy-button/markup.ts';
import { KV_PARTS } from '../../components/description-list/markup.ts';
import { ERROR_PARTS, errorClass } from '../../components/error-state/markup.ts';
import { iconBtnClass } from '../../components/icon-button/markup.ts';
import { ROW_PARTS } from '../../components/list-row/markup.ts';
import { mark } from '../../components/logo/markup.ts';
import { heroHead } from '../../components/page-header/markup.ts';
import { searchClass } from '../../components/search-field/markup.ts';
import { sectionsClass } from '../../components/section/markup.ts';
import { stat } from '../../components/stat/markup.ts';

const file = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const listed = (product: string): string[] => JSON.parse(file(`products/${product}.json`)).components;

let browser: Browser;
before(async () => { browser = await chromium.launch(process.env.CH_CHROMIUM ? { executablePath: process.env.CH_CHROMIUM } : {}); });
after(() => browser?.close());

/** A page of these components alone, with the sheet and the scripts the library ships for them, on a made-up origin so
 *  that it can keep storage. */
async function draw(ids: string[], body: string, { width = 900, height = 700, theme = 'dark', type = '14px', css = '', clock = false, motion = false } = {}): Promise<Page> {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: motion ? 'no-preference' : 'reduce' });
  if (clock) await page.clock.install();
  const scripts = ids.map((id) => `components/${id}/script.js`).filter((path) => existsSync(new URL(`../../${path}`, import.meta.url)));
  const code = ['foundation/base.js', ...scripts].map((path) => `<script>${file(path).replaceAll('</script', '<\\/script')}</script>`).join('');
  const html = `<!doctype html><html lang="zh-CN" data-theme="${theme}" style="color-scheme: ${theme}; --type-base: ${type}"><head><meta charset="utf-8"><style>@layer reset, design;${css || workbenchSheet(ids)} *, *::before, *::after { box-sizing: border-box; }</style></head><body style="margin:0">${body}<script>window.__chIcons = {};</script>${code}</body></html>`;
  await page.route('http://elements.test/', (route) => route.fulfill({ contentType: 'text/html', body: html }));
  await page.goto('http://elements.test/');
  return page;
}

/** A token's colour as the page computes it. */
const token = (page: Page, name: string) => page.evaluate((name) => {
  const probe = document.body.appendChild(document.createElement('i'));
  probe.style.color = name.startsWith('--') ? `var(${name})` : name;
  const colour = getComputedStyle(probe).color;
  probe.remove();
  return colour;
}, name);
const style = (page: Page, selector: string, ...names: string[]) => page.locator(selector).first().evaluate((node, names) => names.map((name) => getComputedStyle(node).getPropertyValue(name)), names);
const box = (page: Page, selector: string) => page.locator(selector).first().evaluate((node) => node.getBoundingClientRect().toJSON() as DOMRect);
const still = (page: Page) => page.addStyleTag({ content: '*, *::before { transition: none !important; }' });

type Theme = 'dark' | 'light';
const THEMES: Theme[] = ['dark', 'light'];
const colors: { name: string; value: Record<Theme, string> }[] = loadTokens(new URL('../../tokens.json', import.meta.url).pathname).color.tokens;
const value = (name: string, theme: Theme): string => {
  const found = colors.find((token) => token.name === name);
  assert.ok(found, name);
  const written = found.value[theme];
  return written.startsWith('{') ? value(written.slice(1, -1), theme) : written;
};

/** Whether an element's words are cut with an ellipsis, and whether it stays inside another. */
const cut = (page: Page, selector: string) => page.locator(selector).first().evaluate((node) => ({ cut: node.scrollWidth > node.clientWidth, mark: getComputedStyle(node).textOverflow }));
const inside = (page: Page, root: string) => page.locator(root).first().evaluate((node) => {
  const edge = node.getBoundingClientRect();
  return [...node.querySelectorAll('*')].filter((child) => {
    if (child.closest('[popover], svg')) return false;
    for (let up = child.parentElement; up && up !== node; up = up.parentElement) if (getComputedStyle(up).overflowX !== 'visible') return false;
    const rect = child.getBoundingClientRect();
    return rect.width > 0 && (rect.right > edge.right + 1 || rect.left < edge.left - 1);
  }).map((child) => `${child.tagName}.${child.className} +${Math.round(child.getBoundingClientRect().right - edge.right)}`);
});
const long = 'organizationMembership'.repeat(6);

const rows = (n: number) => Array.from({ length: n }, (_, i) => `<div class="ch-session ch-session--nav"><a class="ch-session-link" href="#s${i}"${i === 0 ? ' aria-current="page"' : ''} interestfor="c${i}"><span class="ch-session-title">session ${i}</span></a>
  <button type="button" class="ch-icon-btn ch-icon-btn--sm ch-session-more" aria-label="session ${i} actions" commandfor="m${i}" command="toggle-popover">⋯</button>
  <div popover="auto" id="m${i}" class="ch-float ch-menu" data-ch-menu><button type="button" class="ch-menu-item"><span class="ch-menu-label">rename</span></button></div>
  <div popover="hint" id="c${i}" class="ch-float ch-session-card"><span>project ${i}</span><span>just now</span></div></div>`).join('');

test('theme: with no choice it follows the system, and a chosen theme replaces every colour', async () => {
  const page = await draw([], '');
  await page.evaluate(() => delete document.documentElement.dataset.theme);
  await page.evaluate(() => (document.documentElement.style.colorScheme = ''));
  const names = colors.map((token) => token.name);
  for (const [choice, system] of [[null, 'dark'], [null, 'light'], ['dark', 'light'], ['light', 'dark'], [null, 'dark']] as const) {
    await page.emulateMedia({ colorScheme: system });
    await page.evaluate((choice) => { if (choice) document.documentElement.dataset.theme = choice; else delete document.documentElement.dataset.theme; }, choice);
    assert.deepEqual(await Promise.all(names.map((name) => token(page, '--' + name))), await Promise.all(names.map((name) => token(page, value(name, choice ?? system)))), 'chosen ' + choice + ', system ' + system);
  }
});

test('text size: interface and code text move together with the base size, under both themes', async () => {
  const page = await draw([], '<p style="font:var(--t-body)">a</p><p style="font:var(--t-code)">b</p>');
  const sizes = () => page.locator('p').evaluateAll((nodes) => nodes.map((node) => parseFloat(getComputedStyle(node).fontSize)));
  const [body, code] = await sizes();
  for (const theme of THEMES)
    for (const base of [13, 14, 15, 17]) {
      await page.evaluate(([theme, base]) => { document.documentElement.dataset.theme = theme as string; document.documentElement.style.setProperty('--type-base', base + 'px'); }, [theme, base] as const);
      assert.deepEqual(await sizes(), [base, code + base - body], theme + ' ' + base);
    }
});

test("the marks take the four brand colours in both themes", async () => {
  for (const theme of ['dark', 'light']) {
    const page = await draw(['logo'], toHtml(mark('hub', 22)) + toHtml(mark('circle', 22)), { theme });
    for (const [i, hue] of ['blue', 'violet', 'red'].entries()) assert.deepEqual(await style(page, `.ch-mark--hub .s${i + 1}`, 'fill'), [await token(page, `--brand-${hue}`)], `${theme} ${hue}`);
    assert.deepEqual(await style(page, '.ch-mark--circle .s4', 'fill'), [await token(page, '--brand-orange')], theme);
    }
});

test('app shell: navigation, main area and detail column stand side by side in a wide window', async () => {
  const page = await draw([], toHtml(appShell({ nav: h('nav', { class: 'ch-nav' }, 'N'), main: 'M', side: { label: 'S', content: 'S' } })), { width: 1440, css: cssFor(listed('console')) });
  const [nav, main, side] = await page.evaluate(() => ['.ch-app-nav', '.ch-app-pane', '.ch-app-side'].map((s) => document.querySelector(s)!.getBoundingClientRect().toJSON()));
  assert.ok(nav.width > 0 && side.width > 0 && main.width > side.width, JSON.stringify({ nav, main, side }));
  assert.ok(nav.right <= main.left + 1 && main.right <= side.left + 1 && Math.abs(nav.top - side.top) < 2, JSON.stringify({ nav, main, side }));
});

test('workbench frame: a folded column is hidden, and in a narrow window Escape closes the column laid over and gives the focus back', async () => {
  const frame = '<div style="height:600px"><div class="ch-wb"><div class="ch-wb-layout"><nav class="ch-wb-nav"><a href="#a">a</a></nav><header class="ch-wb-head"><button type="button" data-ch-wb-open="nav">nav</button><button type="button" data-ch-wb-open="drawer">overview</button></header><main class="ch-wb-main"></main><aside class="ch-wb-drawer"><button type="button">in the column</button></aside></div></div></div>';
  const page = await draw(['workbench-shell'], frame, { width: 1280 });
  const visible = () => page.evaluate(() => ['.ch-wb-nav', '.ch-wb-drawer'].map((s) => getComputedStyle(document.querySelector(s)!).visibility));
  const press = (name: string) => page.getByRole('button', { name, exact: true }).click();
  assert.deepEqual(await visible(), ['visible', 'visible']);
  await press('nav');
  await press('overview');
  assert.deepEqual(await visible(), ['hidden', 'hidden']);
  await page.setViewportSize({ width: 700, height: 600 });
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.ch-wb-drawer')!).visibility === 'hidden');
  await press('overview');
  await page.waitForFunction(() => document.activeElement?.textContent === 'in the column');
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'overview');
  assert.equal((await visible())[1], 'hidden');
});

test('browser: a long address fits its field, its host reads stronger and a warning in the warning colour; the ring while Circle works neither covers nor moves the page', async () => {
  const page = await draw(['browser', 'icon-button', 'drawer'], `<div style="display:flex;width:240px;height:28px"><div class="ch-browser-url"><input value="x"><span class="ch-browser-url-display"><b>a-very-long-host-name.example.internal.test</b><span>/a/long/path/to/the/page?query=1</span></span></div></div>
    <button type="button" class="ch-icon-btn ch-icon-btn--sm" aria-label="menu">⋮</button>
    <div class="ch-drawer-frame ch-drawer-frame--page" style="width:300px;height:200px"><div class="ch-browser-page">page</div></div>`);
  const address = await page.locator('.ch-browser-url-display').evaluate((n) => ({ over: n.scrollWidth - n.clientWidth, cut: n.querySelector('b')!.scrollWidth > n.querySelector('b')!.clientWidth, how: getComputedStyle(n.querySelector('b')!).textOverflow }));
  assert.ok(address.over <= 1 && address.cut && address.how === 'ellipsis', JSON.stringify(address));
  assert.deepEqual(await page.locator('.ch-icon-btn').evaluate((n) => [n.getBoundingClientRect().width, n.getBoundingClientRect().height]), [26, 26]);
  const where = () => page.locator('.ch-browser-page').evaluate((n) => n.getBoundingClientRect().toJSON());
  const rest = await where();
  await page.locator('.ch-drawer-frame').evaluate((n) => n.setAttribute('data-state', 'run'));
  assert.deepEqual(await where(), rest);
  const frame = await page.locator('.ch-drawer-frame').evaluate((n) => ({ top: n.getBoundingClientRect().top, shadow: getComputedStyle(n).boxShadow }));
  assert.ok(rest.top - frame.top >= 3 && /3px inset/.test(frame.shadow), JSON.stringify(frame));

  const mark_ = await draw(['browser'], '<div class="ch-browser-url"><span class="ch-browser-security ch-browser-security--warn">not secure</span><input value="x"><span class="ch-browser-url-display"><span>http://</span><b>host.example</b><span>/path</span></span></div>');
  const [host, quiet, warn] = await Promise.all(['text-primary', 'text-tertiary', 'status-warn-text'].map((name) => token(mark_, '--' + name)));
  assert.deepEqual([(await style(mark_, '.ch-browser-url-display > b', 'color'))[0], (await style(mark_, '.ch-browser-url-display > span', 'color'))[0], (await style(mark_, '.ch-browser-security', 'color'))[0]], [host, quiet, warn]);
});

test('message box: a long draft stops at its cap, the brand ring while a turn works or waits (the only frame in every approval mode), the mode colour at rest, the model name whole', async () => {
  const box = (mode: string, state: string, text = '') => `<div class="ch-composer" data-state="${state}"${mode && ` data-mode="${mode}"`}><textarea class="ch-composer-input" rows="1">${text}</textarea></div>
    <div class="ch-composer-bar"><div></div><div><button type="button" class="ch-model"><i class="ch-model-dot"></i><span class="ch-model-name">gpt-6.1-terra gyp</span></button></div></div>`;
  const frame = (page: Page) => page.locator('.ch-composer').evaluate((n) => ({ border: getComputedStyle(n).borderTopWidth, edge: getComputedStyle(n).borderTopColor, ring: getComputedStyle(n, '::before').opacity }));
  const modes = { '': '--line-control', 'accept-edits': '--area-knowledge', plan: '--area-workflow', auto: '--area-task' };
  for (const theme of ['dark', 'light']) for (const [mode, colour] of Object.entries(modes)) {
    const page = await draw(['composer', 'model-picker'], box(mode, 'idle'), { theme });
    // The ring and the frame fade: read them settled
    await still(page);
    assert.deepEqual(await frame(page), { border: mode ? '2px' : '1px', edge: await token(page, colour), ring: '0' }, `${theme} ${mode} at rest`);
    for (const state of ['working', 'waiting']) {
      await page.locator('.ch-composer').evaluate((n, state) => n.setAttribute('data-state', state), state);
      assert.deepEqual(await frame(page), { border: '2px', edge: 'rgba(0, 0, 0, 0)', ring: '1' }, `${theme} ${mode} ${state}: the ring is the only frame`);
    }
  }
  for (const type of ['13px', '14px', '15px', '17px']) {
    const page = await draw(['composer', 'model-picker'], box('', 'idle', 'a line of a long draft\n'.repeat(600)), { type });
    const seen = await page.evaluate(() => {
      const input = document.querySelector('textarea')!;
      const name = document.querySelector('.ch-model-name')!;
      return { height: input.getBoundingClientRect().height, max: parseFloat(getComputedStyle(input).maxHeight), scrolls: input.scrollHeight > input.clientHeight, cut: name.scrollHeight > name.clientHeight || name.scrollWidth > name.clientWidth };
    });
    assert.ok(seen.height <= seen.max + 0.5 && seen.scrolls && !seen.cut, `${type} ${JSON.stringify(seen)}`);
  }
});

test('code block: long lines of a log keep their breaks and scroll inside the block, by keyboard too, without widening the page', async () => {
  const lines = Array.from({ length: 30 }, (_, i) => `<span class="ch-code-line">${i} ${'word '.repeat(60)}</span>`).join('\n');
  const page = await draw(['code-block'], `<figure class="ch-code ch-code--plain"><pre class="ch-code-body"><code>${lines}</code></pre></figure>`, { width: 375 });
  const body = page.locator('.ch-code-body');
  const size = await body.evaluate((n) => ({ over: n.scrollWidth - n.clientWidth, page: document.documentElement.scrollWidth - innerWidth, space: getComputedStyle(n.querySelector('.ch-code-line')!).whiteSpace }));
  assert.ok(size.over > 0 && size.page <= 0 && size.space === 'pre', JSON.stringify(size));
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => document.querySelector('.ch-code-body')!.scrollLeft > 0);
});

test('copy stands at the top right of a command\'s block and a code block, and at the end of a failure\'s first line', async () => {
  const copy = '<button type="button" class="ch-copy" aria-label="copy"><span class="ch-copy-marks"><svg class="ch-i ch-copy-idle" width="14" height="14"></svg></span></button>';
  const page = await draw(['tool-call', 'code-block', 'streaming', 'copy-button'], '<div style="width:500px"><div class="ch-toolcall-block" id="call"><span class="ch-toolcall-label">command</span><pre class="ch-toolcall-io">' + 'npm test '.repeat(30) + '</pre><span class="ch-toolcall-copy">' + copy + '</span></div><figure class="ch-code ch-code--plain" id="code"><pre class="ch-code-body"><code><span class="ch-code-line">npm test</span></code></pre><div class="ch-code-tools">' + copy + '</div></figure><div class="ch-stream-fail-line" id="fail"><p class="ch-stream-cause">' + 'the gateway answered 502 '.repeat(8) + '</p><span class="ch-stream-copy">' + copy + '</span></div></div>');
  const box = (selector: string) => page.locator(selector).evaluate((n) => { const r = n.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; });
  for (const [block, ground] of [['#call', '#call pre'], ['#code', '#code']]) {
    const at = await box(block + ' button'), of = await box(ground);
    assert.ok(of.right - at.right >= 0 && of.right - at.right <= 8 && at.top >= of.top - 8 && at.top - of.top <= 8, block + ' ' + JSON.stringify({ at, of }));
  }
  const at = await box('#fail button'), cause = await box('#fail p');
  assert.ok(at.left >= cause.right && at.top - cause.top <= 8, JSON.stringify({ at, cause }));
});

test('diff: a long line wraps under its own text beside one gutter, the row colour runs the full width, the text copies row by row', async () => {
  const row = (n: number, text: string) => `<span class="ch-diff-row is-add"><span class="ch-diff-gutter">+  ${n}  </span><span class="ch-diff-code">${text}</span></span>`;
  const rows = [row(1, '# 标题'), row(2, '长行的差异；'.repeat(40)), row(3, 'x'.repeat(400))];
  const page = await draw(['diff'], `<figure class="ch-diff ch-diff--copy"><pre class="ch-diff-body"><span class="ch-diff-hunk">@@ -0,0 +1,3 @@</span>\n${rows.join('\n')}</pre></figure>`, { width: 600 });
  const seen = await page.evaluate(() => {
    const pre = document.querySelector('pre')!;
    const all = [...document.querySelectorAll('.ch-diff-row')];
    return {
      sideways: pre.scrollWidth - pre.clientWidth,
      widths: all.map((r) => Math.round(r.getBoundingClientRect().width) - pre.clientWidth),
      lefts: new Set(all.map((r) => Math.round(r.querySelector('.ch-diff-code')!.getBoundingClientRect().left))).size,
      heights: all.map((r) => r.getBoundingClientRect().height),
      ground: getComputedStyle(all[1]).backgroundColor,
      lines: pre.textContent!.split('\n').slice(0, 2),
    };
  });
  assert.equal(seen.sideways, 0);
  assert.deepEqual(seen.widths, [0, 0, 0]);
  assert.equal(seen.lefts, 1);
  assert.ok(seen.heights[1] > 2 * seen.heights[0] && seen.heights[2] > 2 * seen.heights[0], JSON.stringify(seen.heights));
  assert.notEqual(seen.ground, 'rgba(0, 0, 0, 0)');
  assert.deepEqual(seen.lines, ['@@ -0,0 +1,3 @@', '+  1  # 标题']);
});

test("a difference without line numbers: the sign is the whole gutter and the code keeps its indent", async () => {
  const row = (sign: string, code: string) => `<div class="ch-diff-row"><span class="ch-diff-sign">${sign}</span><span class="ch-diff-code">${code}</span></div>`;
  const page = await draw(['diff'], `<div class="ch-diff ch-diff--plain" style="width:500px"><div class="ch-diff-body"><div class="ch-diff-rows">${row('+', '  indented')}${row('+', 'flush')}</div></div></div>`);
  const { code, words } = await page.evaluate(() => {
    const code = [...document.querySelectorAll('.ch-diff-code')];
    return {
      code: code.map((node) => node.getBoundingClientRect().left - node.parentElement!.getBoundingClientRect().left - parseFloat(getComputedStyle(node.parentElement!).paddingLeft)),
      words: code.map((node) => {
        const range = document.createRange();
        const text = node.firstChild!;
        range.setStart(text, text.textContent!.search(/[^ ]/));
        range.setEnd(text, text.textContent!.length);
        return range.getBoundingClientRect().left - node.getBoundingClientRect().left;
      }),
    };
  });
  const [sign] = [(await box(page, '.ch-diff-sign')).width];
  assert.ok(Math.abs(code[0] - sign) < 1 && code[0] < 24, `no column for a number: ${code[0]} ${sign}`);
  assert.ok(words[0] > 8 && words[1] === 0, `the indent is drawn: ${words}`);
});

test('data table: the empty row keeps its ground under the pointer, where a row of data lights', async () => {
  const page = await draw(['data-table'], '<div class="ch-table-wrap"><div class="ch-table-scroll"><table class="ch-table"><tbody><tr id="data"><td>a</td></tr><tr class="ch-table-empty" id="empty"><td>none</td></tr></tbody></table></div></div>');
  await still(page);
  const ground = (id: string) => page.locator(`#${id} td`).evaluate((n) => getComputedStyle(n).backgroundColor);
  const rest = await ground('empty');
  await page.hover('#empty td');
  assert.equal(await ground('empty'), rest);
  await page.hover('#data td');
  assert.notEqual(await ground('data'), rest);
});

test('a table in a reply: words stay whole, a short head stays on one line, a wide table scrolls inside itself by keyboard', async () => {
  const heads = ['任务', '执行状态说明', '结果'];
  const cell = 'Completed verification of the retained workspace state';
  const page = await draw(['response'], `<div class="ch-reply-body"><div class="ch-reply-table"><table><thead><tr>${heads.map((t) => `<th>${t}</th>`).join('')}</tr></thead><tbody><tr><td>${cell}</td><td>${cell}</td><td>Completed</td></tr></tbody></table></div></div>`, { width: 260 });
  const seen = await page.evaluate(() => {
    const region = document.querySelector('.ch-reply-table')!;
    const lines = (node: Node, from: number, to: number) => { const r = document.createRange(); r.setStart(node, from); r.setEnd(node, to); return r.getClientRects().length; };
    const words = [...region.querySelectorAll('td')].flatMap((td) => [...td.textContent!.matchAll(/\S+/g)].map((m) => lines(td.firstChild!, m.index, m.index + m[0].length)));
    return { words: Math.max(...words), heads: [...region.querySelectorAll('th')].map((th) => lines(th.firstChild!, 0, th.textContent!.length)), over: region.scrollWidth - region.clientWidth, page: document.documentElement.scrollWidth - innerWidth };
  });
  assert.deepEqual([seen.words, seen.heads], [1, [1, 1, 1]]);
  assert.ok(seen.over > 0 && seen.page <= 0, JSON.stringify(seen));
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => document.querySelector('.ch-reply-table')!.scrollLeft > 0);
});

test("prose: a line of dashes is a rule, a task's box stands where the bullet would, the footnotes are smaller under a line", async () => {
  const page = await draw(['response', 'checkbox'], '<div class="ch-prose"><p>一段话</p><hr><ul><li class="ch-prose-task"><span class="ch-check-box"><input type="checkbox" checked disabled></span>完成</li></ul><section class="ch-prose-notes"><p>内容</p></section></div>');
  assert.equal((await box(page, 'hr')).height, 1);
  assert.deepEqual(await style(page, '.ch-prose-task', 'list-style-type'), ['none']);
  assert.ok((await box(page, '.ch-check-box')).right <= (await box(page, '.ch-prose-task')).left + 2);
  const size = async (selector: string) => parseFloat((await style(page, selector, 'font-size'))[0]);
  assert.ok((await size('.ch-prose-notes p')) < (await size('.ch-prose > p')));
  assert.match((await style(page, '.ch-prose-notes', 'box-shadow'))[0], /inset/);
});

test("an original shown in the page scrolls inside its own region, so a quotation near the end of a long one is reached", async () => {
  const page = await draw(['source-block'], `<div class="ch-source-preview" role="region" tabindex="0">${'<div>正文</div>'.repeat(400)}<mark class="ch-source-mark">合成引文</mark></div>`, { height: 600 });
  assert.ok((await box(page, '.ch-source-preview')).height <= 600 * 0.55 + 2);
  await page.locator('mark').evaluate((node) => node.scrollIntoView({ block: 'nearest' }));
  const [region, quoted] = [await box(page, '.ch-source-preview'), await box(page, 'mark')];
  assert.ok(quoted.top >= region.top && quoted.bottom <= region.bottom);
  assert.equal(await page.evaluate(() => scrollY), 0);
});

test("a reply that failed: the cause whole and wrapped, what the endpoint said kept line by line, the arrow turns, the actions wrap", async () => {
  const cause = `✖ ${'no-break-'.repeat(20)} https://example.test/settings/usage`;
  const page = await draw(['streaming', 'icon-button', 'button'], `<section class="ch-stream" data-state="error" role="alert" style="width:320px"><div class="ch-stream-fail">
    <div class="ch-stream-fail-line"><p class="ch-stream-cause">${cause}</p><button class="ch-icon-btn ch-icon-btn--sm" aria-expanded="false" aria-label="错误详情"><svg class="ch-stream-chev"></svg></button></div>
    <div class="ch-stream-fail-body"><pre class="ch-stream-detail">first
  second</pre><div class="ch-stream-acts"><button class="ch-btn ch-btn--secondary">继续对话</button><button class="ch-btn ch-btn--secondary">检查连接配置</button></div></div></div></section>`);
  const fit = await page.locator('.ch-stream-cause').evaluate((node) => [node.scrollWidth <= node.clientWidth, node.scrollHeight <= node.clientHeight]);
  assert.deepEqual(fit, [true, true]);
  assert.deepEqual(await style(page, '.ch-stream-cause', 'color', 'user-select'), [await token(page, '--status-fail-text'), 'auto']);
  assert.equal(await page.locator('.ch-stream-detail').innerText(), ['first', '  second'].join(String.fromCharCode(10)));
  assert.deepEqual(await inside(page, '.ch-stream'), []);
  const turn = async () => (await style(page, '.ch-stream-chev', 'rotate'))[0];
  assert.equal(await turn(), 'none');
  await page.locator('[aria-expanded]').evaluate((node) => node.setAttribute('aria-expanded', 'true'));
  assert.equal(await turn(), '90deg');
});

test("folded technical details are closed at first; opened, the raw text stands as it was", async () => {
  const raw = `GitHub permission denied\n  at ${long}`;
  const page = await draw(['tech-details'], `<div style="width:320px" id="a"><details class="ch-tech"><summary>技术详情</summary><div class="ch-tech-body"><pre class="ch-tech-pre">${raw}</pre></div></details></div>`);
  assert.equal(await page.locator('pre').isVisible(), false);
  await page.locator('summary').click();
  assert.equal(await page.locator('pre').innerText(), raw);
  assert.equal(await page.locator('pre').evaluate((node) => node.scrollWidth <= node.clientWidth), true, 'a long word wraps');
});

test('thinking: closed at first, Enter opens and closes it, the chevron turns, the text is shown whole', async () => {
  const text = Array.from({ length: 80 }, (_, i) => '<p>line ' + i + '</p>').join('');
  const page = await draw(['thinking'], '<details class="ch-think"><summary><svg class="ch-think-chev"></svg><span class="ch-think-label">thought</span></summary><div class="ch-think-body">' + text + '</div></details>');
  const look = () => page.locator('details').evaluate((d: HTMLDetailsElement) => {
    const body = d.querySelector<HTMLElement>('.ch-think-body')!;
    return { open: d.open, turned: getComputedStyle(d.querySelector('.ch-think-chev')!).rotate, shown: body.checkVisibility(), whole: body.scrollHeight <= body.clientHeight + 1 && d.getBoundingClientRect().bottom >= body.getBoundingClientRect().bottom };
  });
  const { whole, ...closed } = await look();
  assert.deepEqual(closed, { open: false, turned: 'none', shown: false });
  await page.locator('summary').focus();
  await page.keyboard.press('Enter');
  assert.deepEqual(await look(), { open: true, turned: '90deg', shown: true, whole: true });
  await page.keyboard.press('Enter');
  assert.equal((await look()).open, false);
});

test('tool group line: one row in its column; the summary gives way first, the counts keep their words, the clock is cut last; only the failed part is marked', async () => {
  const page = await draw(['tool-group'], '<div id="column"><div class="ch-toolgroup" data-state="done"><button class="ch-toolgroup-head" aria-expanded="false"><span class="ch-toolgroup-sum"><span class="ch-toolgroup-fail">failed to run a command</span><span>, ran 12 commands, read 34 files, searched the code 5 times, edited refresh.ts</span></span><span class="ch-toolgroup-note">2 cancelled</span><span class="ch-toolgroup-diff"><span class="is-add">+120</span><span class="is-del">-31</span></span><span class="ch-toolgroup-clock">Thought for 12.4 s, 1.9k tokens</span></button></div></div>', { width: 1200 });
  let cutSummary = false;
  for (let width = 900; width >= 300; width -= 10) {
    const row = await page.evaluate((width) => {
      const column = document.getElementById('column')!;
      column.style.width = width + 'px';
      const one = (name: string) => column.querySelector<HTMLElement>('.ch-toolgroup-' + name)!;
      const cut = (name: string) => one(name).scrollWidth > one(name).clientWidth;
      return { height: one('head').getBoundingClientRect().height, room: one('sum').clientWidth, sum: cut('sum'), note: cut('note') || cut('diff'), clock: cut('clock'), out: one('clock').getBoundingClientRect().right - column.getBoundingClientRect().right };
    }, width);
    const say = width + ' ' + JSON.stringify(row);
    assert.equal(row.height, 28, say);
    assert.equal(row.note, false, say);
    if (row.room >= 1) assert.equal(row.clock, false, say);
    assert.ok(row.out <= 0.5, say);
    cutSummary ||= row.sum;
  }
  assert.ok(cutSummary, 'the summary gave way somewhere');
  assert.equal((await style(page, '.ch-toolgroup-sum', 'text-overflow'))[0], 'ellipsis');
  const [fail] = await Promise.all(['status-fail-text'].map((name) => token(page, '--' + name)));
  assert.equal((await style(page, '.ch-toolgroup-fail', 'color'))[0], fail);
  assert.notEqual((await style(page, '.ch-toolgroup-sum > span:last-child', 'color'))[0], fail);
});

test('dialog: in a low, narrow window its body scrolls and the foot\'s buttons stay in view', async () => {
  const fields = '<p>field</p>'.repeat(30);
  const page = await draw(['dialog', 'button'], `<dialog class="ch-dialog"><div class="ch-dialog-head"><h2 class="ch-dialog-title">T</h2></div><div class="ch-dialog-body">${fields}</div><div class="ch-dialog-foot"><button type="button" class="ch-btn">Cancel</button><button type="button" class="ch-btn ch-btn--primary">Start</button></div></dialog>`, { width: 375, height: 420 });
  await page.evaluate(() => document.querySelector('dialog')!.showModal());
  await still(page);
  const seen = await page.evaluate(() => {
    const body = document.querySelector('.ch-dialog-body')!;
    return { scrolls: body.scrollHeight > body.clientHeight, buttons: [...document.querySelectorAll('.ch-dialog-foot > button')].map((b) => b.getBoundingClientRect().toJSON()) };
  });
  assert.ok(seen.scrolls);
  for (const b of seen.buttons) assert.ok(b.top >= 0 && b.bottom <= 420 && b.left >= 0 && b.right <= 375, JSON.stringify(seen.buttons));
});

test("a picture: a small one on its button under the call, the whole one inside the window in its dialog", async () => {
  const picture = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200"><rect width="1600" height="1200"/></svg>');
  const page = await draw(['tool-group', 'dialog'], `<button class="ch-toolgroup-shot"><img src="${picture}" alt="shot"></button><dialog class="ch-dialog ch-dialog--lg"><div class="ch-dialog-body"><img class="ch-dialog-image" src="${picture}" alt="shot"></div></dialog>`, { width: 900, height: 600 });
  const small = await box(page, '.ch-toolgroup-shot');
  assert.ok(small.width <= 180 && small.height <= 122, `${small.width}x${small.height}`);
  await page.locator('dialog').evaluate((node: HTMLDialogElement) => node.showModal());
  const [whole, dialog] = [await box(page, '.ch-dialog-image'), await box(page, 'dialog')];
  assert.ok(whole.height <= 600 * 0.65 + 2 && whole.width <= dialog.width && dialog.bottom <= 600, `${whole.width}x${whole.height}`);
});

test("a dialog with an index in a narrow window: one row without its headings, the page scrolls alone, all inside the window", async () => {
  const group = (name: string) => `<div class="ch-dialog-index-group" role="group" aria-labelledby="${name}"><p class="ch-wb-side-label" id="${name}">${name}</p><button class="ch-wb-sitem">${name}一</button></div>`;
  const body = `<dialog class="ch-dialog ch-dialog--lg"><div class="ch-dialog-body"><div class="ch-dialog-indexed"><div class="ch-dialog-index"><div class="ch-dialog-index-list">${group('通用')}${group('能力')}</div></div><div class="ch-dialog-page">${'<p>设置项</p>'.repeat(60)}</div></div></div></dialog>`;
  for (const [width, direction, heading] of [[1100, 'column', true], [500, 'row', false]] as const) {
    const page = await draw(['dialog', 'workbench-shell'], body, { width, height: 600 });
    await page.locator('dialog').evaluate((node: HTMLDialogElement) => node.showModal());
    assert.deepEqual(await style(page, '.ch-dialog-index-list', 'flex-direction'), [direction]);
    assert.equal(await page.locator('.ch-wb-side-label').first().isVisible(), heading, `${width}`);
    assert.equal(await page.getByRole('group', { name: '能力' }).count(), 1);
    assert.equal(await page.locator('.ch-dialog-page').evaluate((node) => node.scrollHeight > node.clientHeight && getComputedStyle(node).overflowY === 'auto'), true);
    const dialog = await box(page, 'dialog');
    assert.ok(dialog.left >= 0 && dialog.top >= 0 && dialog.right <= width && dialog.bottom <= 600);
    }
});

test("the effort menu shows its seven levels without scrolling", async () => {
  const item = (name: string) => `<button class="ch-menu-item ch-menu-item--tall" role="menuitemradio"><span class="ch-menu-text"><span class="ch-menu-label">${name}</span><span class="ch-menu-desc">这一档的一行说明</span></span></button>`;
  const page = await draw(['model-picker', 'dropdown-menu'], `<div popover class="ch-float ch-menu ch-model-menu ch-model-menu--effort"><div class="ch-menu-list">${['默认', '最低', '低', '中', '高', '很高', '最大'].map(item).join('')}</div></div>`, { type: '17px' });
  await page.locator('[popover]').evaluate((node: HTMLElement) => node.showPopover());
  const hidden = await page.locator('[popover]').evaluate((node) => [node, ...node.querySelectorAll('*')].filter((part) => part.scrollHeight > part.clientHeight + 1 && /auto|scroll|hidden/.test(getComputedStyle(part).overflowY)).map((part) => part.className));
  assert.deepEqual(hidden, []);
});

test("a menu from a button near the bottom: inside the window, its last item reachable, Esc gives the button the keyboard", async () => {
  const page = await draw(['dropdown-menu', 'button'], `<div style="height:340px"></div><button id="t" class="ch-btn ch-btn--secondary" commandfor="m" command="toggle-popover">项目</button><div id="m" popover class="ch-float ch-menu" data-ch-menu><div class="ch-menu-list">${Array.from({ length: 20 }, (_, i) => `<button class="ch-menu-item">第 ${i} 项</button>`).join('')}</div></div>`, { height: 400 });
  await page.locator('#t').focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.activeElement?.textContent === '第 0 项');
  await page.keyboard.press('End');
  const [menu, item] = [await box(page, '#m'), await page.evaluate(() => document.activeElement!.getBoundingClientRect().toJSON() as DOMRect)];
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), '第 19 项');
  assert.ok(menu.top >= 0 && menu.bottom <= 400 && item.bottom <= menu.bottom + 1 && item.top >= menu.top - 1, JSON.stringify({ menu, item }));
  await page.keyboard.press('Escape');
  await page.locator('#m').waitFor({ state: 'hidden' });
  assert.equal(await page.evaluate(() => document.activeElement?.id), 't');
});

test('popover: its first field takes the keyboard, and a field the person is already in keeps it', async () => {
  const page = await draw(['popover'], `<button commandfor="p" command="toggle-popover">+</button><div popover="auto" id="p" class="ch-popover"><input id="one"><input id="two"></div>`);
  const focused = () => page.evaluate(() => document.activeElement?.id);
  await page.getByRole('button').click();
  await page.waitForFunction(() => document.activeElement?.id === 'one');
  await page.keyboard.press('Escape');
  // The toggle event, where the first field is chosen, is delivered after the person has moved to the second
  await page.evaluate(() => new Promise((done) => {
    const pop = document.getElementById('p')!;
    pop.addEventListener('toggle', () => setTimeout(done), { once: true });
    pop.showPopover();
    document.getElementById('two')!.focus();
  }));
  assert.equal(await focused(), 'two');
});

test('the wheel scrolls the open list of a select in a modal dialog, to its last option', async () => {
  const options = Array.from({ length: 60 }, (_, i) => `<option value="${i}">provider ${i}</option>`).join('');
  const page = await draw(['dialog', 'select'], `<dialog class="ch-dialog" id="d" aria-label="connection"><div class="ch-dialog-body"><select class="ch-select" aria-label="provider"><button><selectedcontent></selectedcontent></button>${options}</select></div></dialog>`);
  await page.evaluate(() => (document.getElementById('d') as HTMLDialogElement).showModal());
  await page.locator('select').click();
  const last = page.locator('option').last();
  assert.ok((await last.boundingBox())!.y > 600, 'the last option starts below the window');
  const third = (await page.locator('option').nth(2).boundingBox())!;
  await page.mouse.move(third.x + 20, third.y + third.height / 2);
  for (let turn = 0; turn < 20; turn++) await page.mouse.wheel(0, 200);
  await page.waitForFunction(() => document.querySelector('option:last-of-type')!.getBoundingClientRect().bottom <= innerHeight);
  await last.click();
  assert.equal(await page.locator('select').inputValue(), '59');
});

test('toast: the notice stays centred and inside the window all the while it comes in', async () => {
  const page = await draw(['toast'], '<section class="ch-toasts" popover="manual"><div class="ch-toast"><div class="ch-toast-body"><p class="ch-toast-text">' + 'a notice long enough to wrap '.repeat(4) + '</p></div></div></section>', { width: 1280, motion: true });
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 700 });
    const at = await page.evaluate(() => {
      // The entry starts again at each width
      document.querySelector<HTMLElement>('.ch-toasts')!.hidePopover();
      void document.body.offsetWidth;
      document.querySelector<HTMLElement>('.ch-toasts')!.showPopover();
      const toast = document.querySelector('.ch-toast')!;
      const animation = toast.getAnimations()[0];
      animation.pause();
      return [0, 0.5, 0.99, 1].map((progress) => {
        animation.currentTime = Number(animation.effect!.getTiming().duration) * progress;
        const box = toast.getBoundingClientRect();
        return { left: box.left, right: box.right, width: innerWidth };
      });
    });
    for (const box of at)
      assert.ok(Math.abs((box.left + box.right) / 2 - box.width / 2) <= 1 && box.left >= 0 && box.right <= box.width + 1, JSON.stringify(box));
  }
});

test('tooltip: a resting pointer waits 450 ms for it, the keyboard does not', async () => {
  const page = await draw(['tooltip'], '<p><span tabindex="0" interestfor="tip">term</span></p><div popover="hint" id="tip" class="ch-tooltip">what it means</div>', { clock: true });
  await page.clock.pauseAt(await page.evaluate(() => Date.now()) + 1000);
  const shown = () => page.locator('#tip').evaluate((n) => n.matches(':popover-open'));
  await page.locator('span').hover();
  await page.clock.runFor(440);
  assert.equal(await shown(), false);
  await page.clock.runFor(20);
  assert.equal(await shown(), true);
  await page.mouse.move(600, 500);
  await page.clock.runFor(1000);
  assert.equal(await shown(), false);
  await page.keyboard.press('Tab');
  assert.equal(await shown(), true);
});

test('segmented: one radio checked and one Tab stop; the arrows wrap, Home and End go to the ends', async () => {
  const page = await draw(['segmented'], '<div class="ch-seg" role="radiogroup" aria-label="theme"><button type="button" role="radio" aria-checked="true">system</button><button type="button" role="radio" aria-checked="false">light</button><button type="button" role="radio" aria-checked="false">dark</button></div>');
  const state = () => page.locator('[role="radio"]').evaluateAll((nodes) => nodes.map((n) => [n.getAttribute('aria-checked'), (n as HTMLElement).tabIndex, document.activeElement === n].join(' ')));
  const only = (at: number) => [0, 1, 2].map((i) => i === at ? 'true 0 true' : 'false -1 false');
  await page.locator('[role="radio"]').first().focus();
  for (const [key, at] of [['ArrowLeft', 2], ['ArrowRight', 0], ['End', 2], ['Home', 0], ['ArrowDown', 1]] as const) {
    await page.keyboard.press(key);
    assert.deepEqual(await state(), only(at), key);
  }
});

test('switch: its words name and turn it; a save that fails slides it back and says why', async () => {
  const page = await draw(['switch'], `<div><label class="ch-switch"><span class="ch-switch-text"><span class="ch-switch-label">inspector</span><span class="ch-switch-state" hidden></span></span><input type="checkbox" role="switch" class="ch-switch-ctl"></label></div>`);
  const control = page.getByRole('switch', { name: 'inspector' });
  await page.getByText('inspector').click();
  assert.equal(await control.isChecked(), true);
  await page.evaluate(() => {
    const input = document.querySelector('input')!;
    void (window as any).CH.saveSwitch(input, () => new Promise((_, no) => ((window as any).fail = no)));
  });
  assert.equal(await page.locator('.ch-switch').getAttribute('aria-busy'), 'true');
  assert.equal(await control.evaluate((node) => getComputedStyle(node).pointerEvents), 'none');
  await page.evaluate(() => (window as any).fail(new Error('refused by the server')));
  await page.locator('.ch-switch-error').waitFor();
  assert.equal(await control.isChecked(), false);
  assert.equal(await page.locator('.ch-switch-error').innerText(), 'refused by the server');
  assert.equal(await page.locator('.ch-switch').getAttribute('aria-busy'), null);
});

test("a field marked invalid draws the failure line, and its message stands under it", async () => {
  const page = await draw(['text-field'], `<label class="ch-field" style="width:300px"><span class="ch-field-label">结构化数据</span><span class="ch-input"><textarea aria-invalid="true">{bad</textarea></span><span class="ch-field-error">不是合法的 JSON</span></label>`);
  assert.ok((await style(page, '.ch-input', 'box-shadow'))[0].includes(await token(page, '--status-fail')));
  assert.ok((await box(page, '.ch-field-error')).top >= (await box(page, '.ch-input')).bottom);
});

test("a request's box for a reason: its buttons beside it where there is room, under it where there is not, in the text face, the plan card's heading too", async () => {
  const body = `<section class="ch-plan-card"><header class="ch-plan-card-head"><strong>接下来怎么做？</strong></header></section><section class="ch-request"><header class="ch-request-head"><strong>需要审核</strong></header><form class="ch-request-explain"><label class="ch-field"><span class="ch-field-label">退回原因</span><textarea class="ch-control"></textarea></label><div class="ch-request-acts"><button class="ch-btn ch-btn--primary">确认退回</button><button class="ch-btn ch-btn--secondary">取消</button></div></form></section>`;
  for (const [width, beside] of [[800, true], [340, false]] as const) {
    const page = await draw(['plan', 'permission-request', 'text-field', 'button'], body, { width });
    const [field, acts] = [await box(page, '.ch-field'), await box(page, '.ch-request-acts')];
    assert.deepEqual([acts.left >= field.right, acts.top >= field.bottom], [beside, !beside], `${width}`);
    assert.deepEqual(await style(page, '.ch-plan-card-head > strong', 'font-family'), await style(page, '.ch-plan-card', 'font-family'));
    // A question's heading takes its card's font, not the monospace of a tool card
    assert.deepEqual(await style(page, '.ch-request-head > strong', 'font-family'), await style(page, '.ch-request', 'font-family'));
    }
});

test("an entry waiting for verification has a hollow ring, unlike a warning's filled dot", async () => {
  const page = await draw(['knowledge-row'], '<i class="ch-dot ch-dot--pending"></i><i class="ch-dot ch-dot--warn"></i>');
  assert.deepEqual(await style(page, '.ch-dot--pending', 'background-color'), ['rgba(0, 0, 0, 0)']);
  assert.match((await style(page, '.ch-dot--pending', 'box-shadow'))[0], /inset/);
  assert.deepEqual(await style(page, '.ch-dot--warn', 'background-color'), [await token(page, '--status-warn')]);
});

test("an overview card folds in place, by details or by a head button that says it is open", async () => {
  const page = await draw(['overview-panel'], '<section class="ch-overview-card"><h3><button class="ch-overview-head" aria-expanded="true">进行中<svg class="ch-overview-chev"></svg></button></h3></section><details class="ch-overview-card" open><summary class="ch-overview-head">计划</summary><div class="ch-overview-body">步骤</div></details>');
  const turned = async () => (await style(page, 'button .ch-overview-chev', 'rotate'))[0];
  assert.equal(await turned(), '0deg');
  await page.locator('button').evaluate((node) => node.setAttribute('aria-expanded', 'false'));
  assert.equal(await turned(), '-90deg');
  await page.locator('summary').click();
  assert.equal(await page.locator('.ch-overview-body').isVisible(), false);
  await page.locator('summary').click();
  assert.equal(await page.locator('.ch-overview-body').isVisible(), true);
});

test('background jobs: a long phase name is cut on its one line while its counts stay whole', async () => {
  const counts = '1120/1400 · 120 个失败 · 100 个已停止';
  const page = await draw(['background-tasks', 'agent-tree'], `<div class="ch-agents ch-jobs-list" style="width:320px"><section class="ch-agents-group"><h3 class="ch-agents-label"><button type="button" class="ch-jobs-group-toggle"><svg class="ch-i ch-jobs-chev" width="13" height="13"></svg><span>Adversarial review of every finding, once more</span> <span>${counts}</span></button></h3></section></div>`);
  const seen = await page.locator('.ch-jobs-group-toggle').evaluate((n) => {
    const [name, count] = n.querySelectorAll('span');
    return { nameCut: name.scrollWidth > name.clientWidth, countCut: count.scrollWidth > count.clientWidth, lines: n.getClientRects().length, height: n.getBoundingClientRect().height, outside: n.getBoundingClientRect().right - n.closest('.ch-agents')!.getBoundingClientRect().right };
  });
  assert.ok(seen.nameCut && !seen.countCut && seen.height < 30 && seen.outside <= 0, JSON.stringify(seen));
});

test("names with no room end in an ellipsis: a subagent's row, its opened heading, an overview row whose end stays whole", async () => {
  const page = await draw(['drawer', 'agent-tree', 'overview-panel'], `<div id="a" style="width:320px">
    <div class="ch-drawer-bar"><div class="ch-agents-title"><span>${long}</span><small>${long}</small></div><span class="ch-drawer-bar-end"><button>关</button></span></div>
    <button class="ch-agents-row"><span class="ch-agents-dot"></span><span class="ch-agents-text"><span class="ch-agents-name">${long}</span><span class="ch-agents-detail">${long}</span></span><span class="ch-agents-time">12m 4s</span></button>
    <section class="ch-overview-card"><div class="ch-overview-row"><span class="ch-overview-name">general-purpose</span><span class="ch-overview-detail">${long}</span><span class="ch-overview-end is-wait"><span>等待批准中</span></span></div>
    <div class="ch-overview-row" id="busy"><span class="ch-overview-name">general-purpose</span><span class="ch-overview-end"><span>${long}</span></span></div></section></div>`);
  for (const selector of ['.ch-agents-title > span', '.ch-agents-name', '.ch-agents-detail', '.ch-overview-detail', '#busy .ch-overview-end > span'])
    assert.deepEqual(await cut(page, selector), { cut: true, mark: 'ellipsis' }, selector);
  for (const selector of ['.ch-overview-name', '.ch-overview-end.is-wait > span', '#busy .ch-overview-name', '.ch-agents-time'])
    assert.equal((await cut(page, selector)).cut, false, selector);
  assert.deepEqual(await inside(page, '#a'), []);
});

test("an open file's head: a long folder and source are cut, \"read-only\" stays whole, nothing runs past a narrow drawer", async () => {
  const page = await draw(['drawer', 'tag', 'icon-button'], `<header class="ch-drawer-file-head" style="width:343px"><div class="ch-drawer-file-titles"><div class="ch-drawer-file-name"><strong>${long}.md</strong></div><div class="ch-drawer-file-from"><span>${long}</span><span tabindex="0">Agent 来源：${long}</span><span class="ch-tag ch-tag--soft ch-tag--sm">只读</span></div></div><span class="ch-drawer-bar-end"><button class="ch-icon-btn ch-icon-btn--sm">x</button></span></header>`);
  for (const selector of ['.ch-drawer-file-name > strong', '.ch-drawer-file-from > span', '.ch-drawer-file-from > [tabindex]'])
    assert.deepEqual(await cut(page, selector), { cut: true, mark: 'ellipsis' }, selector);
  assert.equal((await cut(page, '.ch-tag')).cut, false);
  assert.ok((await box(page, '.ch-tag')).width > 20);
  assert.deepEqual(await inside(page, 'header'), []);
});

test('change marks beside the editor\'s line numbers paint a changed, a new and a deleted line in their own status colours', async () => {
  const page = await draw(['drawer'], ['changed', 'added', 'deleted'].map((k) => `<div class="ch-drawer-file-mark ch-drawer-file-mark--${k}" style="position:relative;width:10px;height:20px"></div>`).join(''));
  const paint = (kind: string, property: string) => page.locator(`.ch-drawer-file-mark--${kind}`).evaluate((n, p) => getComputedStyle(n, '::before').getPropertyValue(p), property);
  assert.equal(await paint('changed', 'background-color'), await token(page, '--area-task'));
  assert.equal(await paint('added', 'background-color'), await token(page, '--area-knowledge'));
  assert.equal(await paint('deleted', 'border-left-color'), await token(page, '--status-fail'));
});

test('drawer tabs that do not fit stay on one row and scroll, short names whole; a long name ends in an ellipsis and keeps its close', async () => {
  const tab = (name: string) => '<div class="ch-drawer-tab"><button type="button" role="tab" aria-selected="false"><span class="ch-drawer-tab-name">' + name + '</span></button><button type="button" class="ch-drawer-tab-close" aria-label="close">x</button></div>';
  const names = Array.from({ length: 10 }, (_, i) => 'terminal ' + (i + 1));
  const page = await draw(['drawer'], '<div style="width:320px;display:flex"><div class="ch-drawer-tabs" role="tablist">' + names.map(tab).join('') + tab('a page whose title is far longer than a tab can ever be') + '</div></div>');
  const at = await page.locator('.ch-drawer-tabs').evaluate((strip) => {
    const tabs = [...strip.querySelectorAll<HTMLElement>('.ch-drawer-tab')];
    const cut = tabs.map((t) => { const n = t.querySelector<HTMLElement>('.ch-drawer-tab-name')!; return n.scrollWidth > n.clientWidth; });
    const long = tabs.at(-1)!;
    return { rows: new Set(tabs.map((t) => t.offsetTop)).size, scrolls: strip.scrollWidth > strip.clientWidth, cut, long: long.offsetWidth, close: long.querySelector('.ch-drawer-tab-close')!.getBoundingClientRect().right <= long.getBoundingClientRect().right, ellipsis: getComputedStyle(long.querySelector('.ch-drawer-tab-name')!).textOverflow };
  });
  assert.deepEqual(at, { rows: 1, scrolls: true, cut: [...names.map(() => false), true], long: 190, close: true, ellipsis: 'ellipsis' });
});

test('drawer: the frame is ringed blue while Circle works and orange while it waits; a button\'s count sits at its top right', async () => {
  const frame = (state: string) => '<div class="ch-drawer-frame" data-state="' + state + '" id="' + state + '">$</div>';
  const page = await draw(['drawer', 'icon-button', 'count'], frame('run') + frame('wait') + '<button type="button" class="ch-icon-btn" aria-label="jobs"><svg class="ch-i" width="16" height="16"></svg><span class="ch-count">3</span></button>');
  const [run, wait] = await Promise.all(['status-info', 'area-task'].map((name) => token(page, '--' + name)));
  assert.equal((await style(page, '#run', 'border-top-color'))[0], run);
  assert.equal((await style(page, '#wait', 'border-top-color'))[0], wait);
  const at = await page.locator('button').evaluate((b) => {
    const box = b.getBoundingClientRect(), count = b.querySelector('.ch-count')!.getBoundingClientRect();
    return { right: count.left + count.width / 2 > box.left + box.width / 2, top: count.top + count.height / 2 < box.top + box.height / 2 };
  });
  assert.deepEqual(at, { right: true, top: true });
});

test("the file tree: a changed name and its letter take the change's colour, its folder a dot; arrows only move, Enter opens", async () => {
  const leaf = (name: string, change = '') => `<li class="ch-tree-item" role="treeitem" data-path="src/${name}"${change && ` data-change="${change}"`}><div class="ch-tree-row"><span class="ch-tree-name">${name}</span>${change && `<span class="ch-tree-change">${change}</span>`}</div></li>`;
  for (const theme of ['dark', 'light']) {
    const page = await draw(['tree-view'], `<ul class="ch-tree" role="tree" aria-label="文件"><li class="ch-tree-item" role="treeitem" data-path="src" aria-expanded="true"><div class="ch-tree-row"><span class="ch-tree-name">src</span><span class="ch-tree-dirty"></span></div><ul class="ch-tree-group" role="group"><div class="ch-tree-clip">${leaf('outside.ts', 'M')}${leaf('fresh.ts', 'A')}${leaf('plain.ts')}</div></ul></li></ul>`, { theme });
    for (const [name, colour] of [['outside.ts', '--status-warn-text'], ['fresh.ts', '--status-pass-text']])
      for (const part of ['name', 'change']) assert.deepEqual(await style(page, `[data-path="src/${name}"] .ch-tree-${part}`, 'color'), [await token(page, colour)], `${theme} ${name} ${part}`);
    assert.notDeepEqual(await style(page, '[data-path="src/plain.ts"] .ch-tree-name', 'color'), [await token(page, '--status-warn-text')]);
    assert.deepEqual(await style(page, '.ch-tree-dirty', 'background-color'), [await token(page, '--status-warn')]);
    await page.evaluate(() => {
      (window as any).opened = [];
      document.addEventListener('ch-change', (e) => (window as any).opened.push((e as CustomEvent).detail.value));
    });
    await page.locator('[role="tree"]').focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    assert.deepEqual(await page.evaluate(() => (window as any).opened), []);
    await page.keyboard.press('Enter');
    assert.deepEqual(await page.evaluate(() => (window as any).opened), ['src/fresh.ts']);
    }
  // The flat form a virtual list draws: a deleted file takes only its letter's colour
  {
    const row = (change: string) => '<div class="ch-tree-row ch-tree-item" data-change="' + change + '" id="' + change + '"><span class="ch-tree-name">file</span><span class="ch-tree-change">' + change + '</span></div>';
    const page = await draw(['tree-view'], '<div class="ch-tree">' + row('M') + row('A') + row('D') + '<div class="ch-tree-row"><span class="ch-tree-name" id="plain">plain</span><span class="ch-tree-dirty"></span></div></div>');
    const [warn, pass, fail, dot] = await Promise.all(['status-warn-text', 'status-pass-text', 'status-fail-text', 'status-warn'].map((name) => token(page, '--' + name)));
    const plain = (await style(page, '.ch-tree-row:not([data-change]) .ch-tree-name', 'color'))[0];
    for (const [change, name, letter] of [['M', warn, warn], ['A', pass, pass], ['D', plain, fail]])
      assert.deepEqual([(await style(page, '#' + change + ' .ch-tree-name', 'color'))[0], (await style(page, '#' + change + ' .ch-tree-change', 'color'))[0]], [name, letter], change);
    assert.equal((await style(page, '.ch-tree-dirty', 'background-color'))[0], dot);
  }
});

test("the split pane: keys and pointer size it, a cancelled drag puts it back, a chosen width comes back with the room and after a reload", async () => {
  const page = await draw(['split-pane'], `<div id="room" style="width:900px;height:300px"><div class="ch-split ch-split--end" data-min="180" data-max="420" data-rest-min="240" data-default="240" data-ch-split-key="t" style="height:100%"><div class="ch-split-pane">文件</div><div class="ch-split-handle" aria-label="调整宽度"></div><div class="ch-split-pane">索引</div></div></div>`, { width: 1000 });
  const handle = page.locator('.ch-split-handle');
  const now = async () => Number(await handle.getAttribute('aria-valuenow'));
  const width = async () => Math.round((await box(page, '.ch-split-pane:last-child')).width);
  await page.waitForFunction(() => document.querySelector('.ch-split-handle')!.getAttribute('aria-valuenow') === '240');
  await handle.focus();
  for (const [key, value] of [['ArrowLeft', 256], ['ArrowRight', 240], ['Shift+ArrowLeft', 304], ['End', 420], ['Home', 180]] as const) {
    await page.keyboard.press(key);
    assert.deepEqual([await now(), await width()], [value, value], key);
  }
  const at = await box(page, '.ch-split-handle');
  await page.mouse.move(at.x + at.width / 2, at.y + 100);
  await page.mouse.down();
  await page.mouse.move(at.x + at.width / 2 - 200, at.y + 100);
  await page.mouse.up();
  assert.equal(await now(), 380);
  const again = await box(page, '.ch-split-handle');
  await page.mouse.move(again.x + again.width / 2, again.y + 100);
  await page.mouse.down();
  await page.mouse.move(again.x + again.width / 2 + 60, again.y + 100);
  assert.equal(await now(), 320);
  await handle.dispatchEvent('pointercancel', { pointerId: 1 });
  await page.mouse.up();
  assert.equal(await now(), 380, 'a cancelled drag puts the width back');
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).userSelect), 'auto');
  for (const [room, value] of [['500px', 259], ['900px', 380]] as const) {
    await page.locator('#room').evaluate((node: HTMLElement, room) => (node.style.width = room), room);
    await page.waitForFunction((value) => document.querySelector('.ch-split-handle')!.getAttribute('aria-valuenow') === String(value), value);
  }
  await page.reload();
  await page.waitForFunction(() => document.querySelector('.ch-split-handle')!.getAttribute('aria-valuenow') === '380');
});

test('sidebar session rows: one Tab stop, arrows between rows and to the menu button, a title until the row is pointed at', async () => {
  const page = await draw(['icon-button', 'dropdown-menu', 'session-row'], `<div style="width:260px"><div class="ch-session-list ch-session-list--nav">${rows(3)}</div></div><button id="after">after</button>`);
  const focused = () => page.evaluate(() => (document.activeElement!.getAttribute('aria-label') ?? document.activeElement!.textContent)!.trim());
  const shown = () => page.evaluate(() => [...document.querySelectorAll(':popover-open')].map((one) => one.id));
  const link = page.locator('.ch-session-link');
  const ground = (i: number) => page.locator('.ch-session--nav').nth(i).evaluate((row) => getComputedStyle(row).backgroundColor);

  // At rest: the open session stands on its own ground, every row is its title alone
  assert.notEqual(await ground(0), await ground(1));
  assert.deepEqual(await shown(), []);
  assert.equal(await page.locator('.ch-session-more').nth(1).evaluate((node) => getComputedStyle(node).opacity), '0');
  await link.nth(1).hover();
  await page.waitForFunction(() => document.getElementById('c1')!.matches(':popover-open'));
  await page.mouse.move(900, 500);
  await page.waitForFunction(() => !document.querySelector(':popover-open'));

  await page.keyboard.press('Tab');
  assert.equal(await focused(), 'session 0');
  await page.keyboard.press('ArrowDown');
  assert.equal(await focused(), 'session 1');
  await page.keyboard.press('ArrowUp');
  assert.equal(await focused(), 'session 0');
  // To the menu button: the row's card goes, and no tip comes for the button
  await page.waitForFunction(() => document.getElementById('c0')!.matches(':popover-open'));
  await page.keyboard.press('ArrowRight');
  assert.equal(await focused(), 'session 0 actions');
  await page.waitForFunction(() => !document.querySelector(':popover-open'));
  await page.keyboard.press('ArrowLeft');
  assert.equal(await focused(), 'session 0');
  await page.keyboard.press('Shift+F10');
  await page.waitForFunction(() => document.getElementById('m0')!.matches(':popover-open'));
  assert.deepEqual((await shown()).filter((id) => id.startsWith('m')), ['m0']);
  await page.keyboard.press('Escape');
  await page.locator('#m0').waitFor({ state: 'hidden' });
  assert.equal(await focused(), 'session 0 actions');
  await link.nth(0).focus();
  await page.keyboard.press('Tab');
  assert.equal(await focused(), 'after', 'Tab leaves the list');

  // The rename field stops where the menu button's place begins
  const more = (await page.locator('.ch-session-more').nth(0).boundingBox())!;
  await page.keyboard.press('F2');
  const field = (await page.locator('.ch-session-rename').boundingBox())!;
  assert.ok(field.x + field.width <= more.x + 0.5 && more.width > 0, JSON.stringify({ field, more }));
  await page.keyboard.press('Escape');
  // Renaming in place a title with no room for it: all of it selected and read from its start, Enter keeps, Esc leaves
  await page.locator('.ch-session-title').first().evaluate((node, title) => (node.textContent = title), long);
  await link.nth(0).focus();
  const input = page.locator('.ch-session-rename');
  for (const [key, title] of [['Escape', long], ['Enter', '新标题']] as const) {
    await page.keyboard.press('F2');
    assert.deepEqual(await input.evaluate((node: HTMLInputElement) => [node.selectionStart, node.selectionEnd, node.value.length, node.scrollLeft, document.activeElement === node]), [0, long.length, long.length, 0, true]);
    await input.fill('新标题');
    await page.keyboard.press(key);
    assert.equal(await page.locator('.ch-session-title').first().textContent(), title, key);
  }
});

test('the sidebar\'s session list scrolls in the room the side column leaves it', async () => {
  const page = await draw(['workbench-shell', 'session-row'], `<div style="height:400px;display:flex;flex-direction:column"><div class="ch-wb-side"><div class="ch-wb-side-scroll" id="s"><div class="ch-session-list ch-session-list--nav" style="flex:none">${rows(40)}</div></div></div></div>`);
  await page.locator('.ch-session-link').first().hover();
  await page.mouse.wheel(0, 240);
  await page.waitForFunction(() => document.getElementById('s')!.scrollTop > 0);
  assert.equal(await page.evaluate(() => document.scrollingElement!.scrollTop), 0);
});

test("a long path in a list row wraps inside its row, the button stays, in both themes", async () => {
  for (const theme of ['dark', 'light']) {
    const page = await draw(['list-row', 'button'], `<ul class="ch-list ch-list--wrap" style="width:400px"><li class="ch-row"><div class="ch-row-body"><span class="ch-row-title">/synthetic/outside/${long}/report.txt</span><div class="ch-row-meta"><span>只读</span></div></div><div class="ch-row-side"><button class="ch-btn ch-btn--secondary ch-btn--sm">撤销访问权限</button></div></li></ul>`, { theme });
    assert.ok(await page.locator('.ch-row-title').evaluate((node) => { const text = document.createRange(); text.selectNodeContents(node); return new Set([...text.getClientRects()].map((line) => Math.round(line.top))).size > 1; }), `${theme}: the path wraps`);
    assert.deepEqual(await inside(page, 'ul'), [], theme);
    assert.equal((await cut(page, 'button')).cut, false);
    }
});

test('copy button: its small size is 24 pixels', async () => {
  const page = await draw(['copy-button'], `<button type="button" class="${copyClass({ xs: true })}" aria-label="copy"><span class="ch-copy-marks"><svg class="ch-i ch-copy-idle" width="14" height="14"></svg></span></button>`);
  const at = await box(page, '.ch-copy');
  assert.deepEqual([at.width, at.height], [24, 24]);
});

test('icon button: its smallest size is 24 pixels, with its own corner', async () => {
  const page = await draw(['icon-button'], `<button type="button" class="${iconBtnClass({ size: 'xs' })}" aria-label="copy"><svg class="ch-i" width="14" height="14"></svg></button>`);
  const at = await box(page, '.ch-icon-btn');
  assert.deepEqual([at.width, at.height, (await style(page, '.ch-icon-btn', 'border-top-left-radius'))[0]], [24, 24, '6px']);
});

test('description list: a value kept as written is in the code font, a size under the row and on its line', async () => {
  const page = await draw(['description-list'], `<dl class="ch-kv"><div><dt>name</dt><dd>hub</dd></div><div><dt>path</dt><dd class="${KV_PARTS.mono}">/a/b</dd></div></dl><i style="font-family:var(--font-mono)"></i>`);
  assert.deepEqual(await style(page, 'dd:not([class])', 'line-height'), ['20px']);
  assert.deepEqual(await style(page, `.${KV_PARTS.mono}`, 'font-family', 'font-size', 'line-height'), [(await style(page, 'i', 'font-family'))[0], '12px', '20px']);
});

test('error state on a page of its own: the title in the page title\'s font, the words as wide as the column', async () => {
  const words = 'the server did not prove that it is the site it says it is '.repeat(4);
  const page = await draw(['error-state'], `<div class="${errorClass({ page: true })}"><h1 class="${ERROR_PARTS.title}">T</h1><p class="${ERROR_PARTS.text}">${words}</p><p class="${ERROR_PARTS.fix}">${words}</p></div><i style="font:var(--t-page-title)"></i>`);
  assert.deepEqual(await style(page, `.${ERROR_PARTS.title}`, 'font-size', 'line-height', 'font-weight'), await style(page, 'i', 'font-size', 'line-height', 'font-weight'));
  assert.equal((await box(page, '.ch-error')).width, 600);
  const column = await page.locator('.ch-error').evaluate((n) => n.clientWidth - parseFloat(getComputedStyle(n).paddingLeft) - parseFloat(getComputedStyle(n).paddingRight));
  for (const part of [ERROR_PARTS.text, ERROR_PARTS.fix]) assert.equal((await box(page, `.${part}`)).width, column, part);
});

test('tiles of figures with charts: two to a row, the last of an odd number across it, one to a row in a narrow window', async () => {
  const page = await draw(['card'], `<div class="${tilesClass({ pair: true })}">${['a', 'b', 'c'].map((name) => toHtml(tile({ children: name }))).join('')}</div>`, { width: 1200 });
  const places = () => page.locator('.ch-tile').evaluateAll((nodes) => nodes.map((n) => { const r = n.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.width)]; }));
  assert.deepEqual(await places(), [[0, 592], [608, 592], [0, 1200]]);
  await page.setViewportSize({ width: 800, height: 700 });
  assert.deepEqual(await places(), [[0, 800], [0, 800], [0, 800]]);
});

test('page head of a way in: one centred column, a large title that is smaller in a narrow frame, the search across it', async () => {
  const head = heroHead({ lead: h('a', { href: '#' }, 'lead'), title: 'title', search: h('form', null, h('input', null)), state: h('a', { href: '#' }, 'state') });
  const page = await draw(['page-header'], toHtml(head));
  const middle = async (selector: string) => { const r = await box(page, selector); return Math.round(r.left + r.width / 2); };
  assert.deepEqual([await middle('.ch-page-head > a'), await middle('.ch-page-head-state > a'), (await box(page, 'form')).width], [450, 450, 900]);
  assert.deepEqual(await style(page, '.ch-page-head-title', 'font-size', 'line-height', 'text-align'), ['34px', '42px', 'center']);
  // The column's gap of 24 pixels, the states 16 of them nearer the search
  const [search, state] = [await box(page, 'form'), await box(page, '.ch-page-head-state')];
  assert.equal(Math.round(state.top - search.bottom), 8, JSON.stringify({ search, state }));
  await page.setViewportSize({ width: 500, height: 700 });
  assert.deepEqual(await style(page, '.ch-page-head-title', 'font-size', 'line-height'), ['28px', '36px']);
});

test('search field, the one a page is about: 48 pixels, text a size up, the brand light round it with the keyboard', async () => {
  const page = await draw(['text-field', 'search-field'], `<label class="${searchClass({ size: 'lg' })}" style="width:400px"><input type="search" aria-label="search"></label>`);
  await still(page);
  assert.equal((await box(page, '.ch-search')).height, 48);
  assert.deepEqual(await style(page, 'input', 'font-size', 'line-height'), ['16px', '24px']);
  const shadow = async () => (await style(page, '.ch-search', 'box-shadow'))[0];
  const rest = await shadow();
  await page.keyboard.press('Tab');
  const lit = await shadow();
  assert.ok(lit.includes('28px') && !rest.includes('28px'), `${rest} | ${lit}`);
});

test('sections of a way in: a centred page at most 1040 wide, three columns, one column in a narrow window', async () => {
  const page = await draw(['section'], `<div class="${sectionsClass({ page: true })}"><div class="${sectionsClass({ columns: true })}"><section>a</section><section>b</section><section>c</section></div><p>p</p></div>`, { width: 1400 });
  const whole = await box(page, '.ch-sections--page');
  assert.deepEqual([whole.width, whole.left], [1040, 180]);
  assert.deepEqual(await style(page, '.ch-sections--page', 'padding-top', 'row-gap'), ['35px', '40px']);
  const lefts = () => page.locator('section').evaluateAll((nodes) => nodes.map((n) => Math.round(n.getBoundingClientRect().left)));
  assert.deepEqual(await lefts(), [180, 537, 895]);
  await page.setViewportSize({ width: 800, height: 700 });
  assert.deepEqual(await lefts(), [0, 0, 0]);
});

test('list row: what the thing belongs to is quiet before its name, and reads stronger on a row pointed at or selected', async () => {
  const row = (cls: string) => `<li class="ch-row ${cls}"><div class="ch-row-body"><span class="ch-row-title"><span class="${ROW_PARTS.under}">team / </span>name</span></div></li>`;
  const page = await draw(['list-row'], `<ul class="ch-list">${row('')}${row('is-selected')}</ul>`);
  await still(page);
  const colours = () => page.locator(`.${ROW_PARTS.under}`).evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n).color));
  const [quiet, strong] = await Promise.all(['--text-tertiary', '--text-secondary'].map((name) => token(page, name)));
  assert.deepEqual(await colours(), [quiet, strong]);
  assert.deepEqual(await style(page, `.${ROW_PARTS.under}`, 'font-weight'), ['400']);
  await page.locator('.ch-row').first().hover();
  assert.deepEqual(await colours(), [strong, strong]);
});

test('stat: the change stands after the number, apart and quiet, its arrow drawn from the direction', async () => {
  const directions = ['up', 'down', 'flat'] as const;
  const page = await draw(['stat'], directions.map((direction) => toHtml(stat({ value: '128', change: { direction, text: '12%', spoken: 'change' } }))).join(''));
  assert.deepEqual(await style(page, '.ch-stat-change', 'margin-left', 'color'), ['4px', await token(page, '--text-secondary')]);
  assert.ok(parseFloat((await style(page, '.ch-stat-change', 'font-size'))[0]) < parseFloat((await style(page, '.ch-stat-value', 'font-size'))[0]));
  const arrows = await page.locator('.ch-stat-change').evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n, '::before').content));
  assert.deepEqual(arrows.map((content) => content.slice(1, 2)), ['↗', '↘', '→']);
});

test('prose: inline code breaks anywhere, and each piece carries its own ground and padding', async () => {
  // Without the product's element defaults, which would break a long word by themselves
  const page = await draw(['response'], `<div class="ch-reply-body" style="width:200px"><p>run <code>${long}</code></p></div>`, { css: cssFor(['response'], { elements: false }) });
  const seen = await page.locator('code').evaluate((node) => ({ pieces: node.getClientRects().length, over: node.closest('div')!.scrollWidth - node.closest('div')!.clientWidth, each: getComputedStyle(node).getPropertyValue('box-decoration-break') || getComputedStyle(node).getPropertyValue('-webkit-box-decoration-break'), ground: getComputedStyle(node).backgroundColor, padding: getComputedStyle(node).paddingLeft, wrap: getComputedStyle(node).overflowWrap }));
  // The padding of a piece (5 px) may hang over the end of its line, its text does not
  assert.ok(seen.pieces > 1 && seen.over <= 5, JSON.stringify(seen));
  // anywhere, not the reply's break-word: a box that shrinks to its words is not widened by a long command
  assert.deepEqual([seen.wrap, seen.each, seen.ground, seen.padding], ['anywhere', 'clone', await token(page, '--surface-2'), '5px']);
});

test('levels: dialog under menu under popover under tooltip under toast, as each element takes them, a stack of notices too', async () => {
  const levels = {
    dialog: ['dialog.ch-dialog', '.ch-dialog-scrim', '.ch-dialog-layer'],
    menu: ['.ch-menu', '.ch-ctxmenu'],
    popover: ['.ch-popover', '.ch-hovercard'],
    tooltip: ['.ch-tooltip', '.ch-toggletip', '.ch-tip-bubble', '.ch-charttip'],
    toast: ['section.ch-toasts', '#alone'],
  };
  const page = await draw(['dialog', 'dropdown-menu', 'context-menu', 'popover', 'hover-card', 'tooltip', 'chart-parts', 'toast'],
    `<dialog class="ch-dialog"></dialog><div class="ch-dialog-scrim" hidden></div><div class="ch-dialog-layer"></div><div popover class="ch-menu"></div><div popover class="ch-ctxmenu"></div><div popover class="ch-popover"></div><div popover class="ch-hovercard"></div><div popover class="ch-tooltip"></div><div popover class="ch-toggletip"></div><span class="ch-tip-bubble"></span><div popover class="ch-charttip"></div><section popover="manual" class="ch-toasts"></section><div class="ch-toast" id="alone"></div>
    <div class="ch-toasts is-stacked" id="stack">${'<div class="ch-toast"><div class="ch-toast-body">notice</div></div>'.repeat(14)}</div>`);
  const of = async (selector: string) => Number((await style(page, selector, 'z-index'))[0]);
  const taken: number[] = [];
  for (const [name, selectors] of Object.entries(levels)) {
    const level = Number(await page.evaluate((name) => getComputedStyle(document.documentElement).getPropertyValue(name), `--z-${name}`));
    for (const selector of selectors) assert.equal(await of(selector), level, `${selector} at --z-${name}`);
    taken.push(level);
  }
  assert.ok(taken.every((level, i) => i === 0 || level > taken[i - 1]), String(taken));
  // In a stack that is no popover each notice takes its own level beside the rest of the page: none under the toasts'
  // level, however many there are, the newest (written last) in front
  const stacked = await page.locator('#stack > .ch-toast').evaluateAll((nodes) => nodes.map((n) => Number(getComputedStyle(n).zIndex)));
  assert.equal(Math.min(...stacked), taken[4], String(stacked));
  assert.ok(stacked.every((level, i) => i === 0 || level > stacked[i - 1]), String(stacked));
});

test('session row: the menu button under the keyboard stands on the pressed ground without a ring, which high contrast keeps', async () => {
  const page = await draw(['icon-button', 'dropdown-menu', 'session-row'], `<div style="width:260px"><div class="ch-session-list ch-session-list--nav">${rows(2)}</div></div>`);
  await still(page);
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'session 0 actions');
  assert.deepEqual(await style(page, '.ch-session-more', 'outline-style', 'background-color', 'color', 'opacity'), ['none', await token(page, '--surface-pressed'), await token(page, '--text-primary'), '1']);
  await page.emulateMedia({ forcedColors: 'active' });
  assert.deepEqual(await style(page, '.ch-session-more', 'outline-style', 'outline-width'), ['solid', '2px']);
});
