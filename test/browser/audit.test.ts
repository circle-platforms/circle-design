// lib/audit.ts in a real browser: each rule on a page made to break it, and a page that keeps every rule (#12).
// Needs Playwright's Chromium: npm run test:browser.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium, type Browser, type Page } from 'playwright';
import { auditPage, type AuditOptions, type AuditResult } from '../../lib/audit.ts';
import { conformance } from '../../lib/conformance.mjs';

const data = conformance();
let browser: Browser;
let page: Page;
before(async () => {
  browser = await chromium.launch();
  page = await browser.newPage({ viewport: { width: 800, height: 600 } });
});
after(() => browser?.close());

async function audit(body: string, options: Partial<AuditOptions> = {}): Promise<AuditResult> {
  await page.setContent(`<!doctype html><html style="color-scheme: dark"><body style="margin:0;font:14px sans-serif">${body}</body></html>`);
  return page.evaluate(auditPage, { conformance: data, product: 'workbench', ...options });
}
const rules = (result: AuditResult) => result.violations.map((v) => `${v.rule} ${v.key}`);

test('a page drawn with the library keeps every rule', async () => {
  const result = await audit(`
    <div class="ch-card" style="width:300px;padding:12px">
      <span class="ch-meta">ready</span>
      <button class="ch-btn">save</button>
      <button class="ch-btn">cancel</button>
      <div class="ch-card" style="width:120px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">a long name that ends in an ellipsis</div>
    </div>`);
  assert.deepEqual(rules(result), []);
  assert.ok(result.checked >= 5);
});

test('overflow: a page wider than the window', async () => {
  assert.deepEqual(rules(await audit('<div class="ch-card" style="width:1200px">wide</div>')), [
    'overflow div.ch-card',
    'overflow page',
  ]);
});

test('text-overflow: a label running past its button', async () => {
  const result = await audit('<button class="ch-btn" style="width:60px;white-space:nowrap;overflow:visible">a label far too long for the button</button>');
  assert.deepEqual(rules(result), ['text-overflow button.ch-btn']);
});

test('cut-off: text a box hides without an ellipsis, but not one it ends with an ellipsis or lets scroll', async () => {
  const cut = await audit('<div class="ch-card" style="width:80px;overflow:hidden;white-space:nowrap">text that the box cuts off</div>');
  assert.deepEqual(rules(cut), ['cut-off div.ch-card']);
  const ellipsis = await audit('<div class="ch-card" style="width:80px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">text that the box cuts off</div>');
  assert.deepEqual(rules(ellipsis), []);
  const scrolls = await audit('<div class="ch-card" style="width:80px;overflow:auto;white-space:nowrap">text that the box scrolls to</div>');
  assert.deepEqual(rules(scrolls), []);
});

test('overlap: two buttons on top of each other', async () => {
  const result = await audit(`
    <button class="ch-btn" style="position:absolute;left:10px;top:10px;width:100px;height:30px">one</button>
    <button class="ch-btn ch-btn--primary" style="position:absolute;left:60px;top:20px;width:100px;height:30px">two</button>`);
  assert.deepEqual(rules(result), ['overlap button.ch-btn | button.ch-btn.ch-btn--primary']);
  // Avatars a stack pulls over each other with a negative margin overlap on purpose
  const stack = await audit('<span class="ch-avatars" style="display:inline-flex"><a class="ch-avatar" href="#a" style="display:inline-block;width:28px;height:28px">A</a><a class="ch-avatar" href="#b" style="display:inline-block;width:28px;height:28px;margin-left:-6px">B</a></span>', { product: undefined });
  assert.deepEqual(rules(stack), []);
});

test('anchor: a menu far from its button, outside the window, or open after its button went away', async () => {
  const far = await audit(`
    <button class="ch-btn" aria-expanded="true" aria-controls="m" style="position:absolute;left:600px;top:500px">more</button>
    <div role="menu" id="m" class="ch-menu" style="position:fixed;left:0;top:0;width:120px;height:80px"><div role="menuitem" class="ch-menu-item">new tab</div></div>`);
  assert.deepEqual(rules(far), ['anchor div#m']);
  assert.match(far.violations[0]!.detail, /from what opened it/);
  const near = await audit(`
    <button class="ch-btn" id="b" aria-expanded="true" style="position:absolute;left:10px;top:10px">more</button>
    <div role="menu" aria-labelledby="b" class="ch-menu" style="position:fixed;left:10px;top:44px;width:120px;height:80px">items</div>`);
  assert.deepEqual(rules(near), []);
  const gone = await audit('<div role="menu" aria-labelledby="nowhere" class="ch-menu" style="position:fixed;left:0;top:0;width:120px;height:80px">items</div>');
  assert.match(gone.violations[0]!.detail, /what opened it is gone/);
  const outside = await audit('<div role="menu" class="ch-menu" style="position:fixed;left:-40px;top:0;width:120px;height:80px">items</div>');
  assert.match(outside.violations.find((v) => v.rule === 'anchor')!.detail, /not wholly inside/);
});

test('ownership: a class of the page\'s own, unless the page allows it or a third-party widget draws it', async () => {
  const own = await audit('<div class="composer-area" style="padding:8px">text</div><div class="composer-area">more</div>');
  assert.deepEqual(rules(own), ['ownership composer-area']);
  assert.equal(own.violations[0]!.count, 2);
  assert.deepEqual(rules(await audit('<div class="g-stage" style="padding:8px">text</div>', { allow: ['g-*'] })), []);
  assert.deepEqual(rules(await audit('<div class="xterm"><div class="rows-of-xterm">$ ls</div></div>')), []);
  assert.deepEqual(rules(await audit('<div class="ch-card is-open has-focus">x</div>')), []);
});

test('native-control: a bare select', async () => {
  assert.deepEqual(rules(await audit('<div><select><option>one</option></select></div>')), ['native-control select']);
  assert.deepEqual(rules(await audit('<label class="ch-card"><input type="checkbox"> on</label>')), []);
});

test('token: a colour outside the palette is reported, not failed', async () => {
  const result = await audit('<div class="ch-card" style="color:#ff00ff">magenta</div>');
  assert.deepEqual(rules(result), []);
  assert.ok(result.reports.some((r) => r.key === 'color: rgb(255, 0, 255)'));
});

test('an ignored area and hidden elements are not checked', async () => {
  assert.deepEqual(rules(await audit('<div class="scaffold"><div class="mine">x</div></div>', { ignore: ['.scaffold'] })), []);
  assert.deepEqual(rules(await audit('<div class="mine" style="display:none">x</div><div class="mine" style="opacity:0">y</div>')), []);
});
