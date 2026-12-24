// The bare field (ch-control) in a real browser: its width while it grows, and its edge and focus mark with forced colours.
// Needs Playwright's Chromium: npm run test:browser.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium, type Browser, type Page } from 'playwright';
import { workbenchSheet } from '../../lib/render.mjs';
import { controlClass, inputClass } from '../../components/text-field/markup.ts';

const sheet = workbenchSheet(['text-field']);
let browser: Browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());
const draw = (page: Page, body: string) => page.setContent(`<!doctype html><html style="color-scheme: dark"><head><style>@layer reset, design;${sheet} *, *::before, *::after { box-sizing: border-box; }</style></head><body style="margin:0"><div style="width:600px">${body}</div></body></html>`);

test('a textarea that grows keeps the width of its room, whatever is typed in it', async () => {
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  await draw(page, `<textarea rows="3" class="${controlClass({ grow: true })}"></textarea>`);
  const size = (words: string) => page.locator('textarea').evaluate((node: HTMLTextAreaElement, words) => {
    node.value = words;
    return { width: node.offsetWidth, height: node.offsetHeight };
  }, words);
  // Two lines at first and ten at most, 20 px each, in 7 px of room over and under them
  assert.deepEqual(await size(''), { width: 600, height: 54 });
  assert.deepEqual(await size('abc'), { width: 600, height: 54 });
  assert.deepEqual(await size('line\n'.repeat(5)), { width: 600, height: 134 });
  assert.deepEqual(await size('line\n'.repeat(40)), { width: 600, height: 214 });
  await page.close();
});

test('with forced colours a bare field has an edge and a focus mark, as the one in a box has', async () => {
  const page = await browser.newPage({ viewport: { width: 800, height: 600 }, forcedColors: 'active', reducedMotion: 'reduce' });
  await draw(page, `<textarea id="text" class="${controlClass({ block: true, grow: true })}"></textarea><input id="number" type="number" class="${controlClass()}"><span id="box" class="${inputClass()}"><input></span>`);
  const look = (selector: string) => page.locator(selector).evaluate((node) => {
    const { borderTopWidth, borderTopStyle, borderTopColor, outlineStyle, outlineWidth, outlineOffset } = getComputedStyle(node);
    return { edge: [borderTopWidth, borderTopStyle, borderTopColor], mark: outlineStyle === 'none' ? 'none' : [outlineWidth, outlineStyle, outlineOffset] };
  });
  const rest = await look('#box');
  assert.deepEqual([rest.edge.slice(0, 2), rest.mark], [['1px', 'solid'], 'none']);
  await page.locator('#box input').focus();
  const focused = await look('#box');
  assert.deepEqual(focused.mark, ['2px', 'solid', '1px']);
  for (const field of ['#text', '#number']) {
    assert.deepEqual(await look(field), rest, field);
    await page.locator(field).focus();
    assert.deepEqual(await look(field), focused, field);
    await page.locator('#box input').focus();
  }
  await page.close();
});
