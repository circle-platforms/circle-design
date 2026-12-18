// lib/audit.ts in a real browser: each rule on a page made to break it, and a page that keeps every rule (#12).
// Needs Playwright's Chromium: npm run test:browser.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium, type Browser, type Page } from 'playwright';
import { auditPage, finishAnimations, type AuditOptions, type AuditResult } from '../../lib/audit.ts';
import { conformance } from '../../lib/conformance.mjs';
import { loadTokens, tokensCss } from '../../lib/tokens.mjs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const data = conformance();
let browser: Browser;
let page: Page;
before(async () => {
  browser = await chromium.launch();
  page = await browser.newPage({ viewport: { width: 800, height: 600 } });
});
after(() => browser?.close());

async function audit(body: string, options: Partial<AuditOptions> = {}, { scheme = 'dark', bodyStyle = '', head = '' } = {}): Promise<AuditResult> {
  await page.setContent(`<!doctype html><html style="color-scheme: ${scheme}"><head>${head}</head><body style="margin:0;font:14px sans-serif;${bodyStyle}">${body}</body></html>`);
  return page.evaluate(auditPage, { conformance: data, product: 'workbench', ...options });
}
// The tokens as custom properties on :root, as the library's sheets define them
const tokenSheet = `<style>${tokensCss(loadTokens(fileURLToPath(new URL('../../tokens.json', import.meta.url))))}${readFileSync(new URL('../../foundation/vars.css', import.meta.url), 'utf8')}</style>`;
const keys = (result: AuditResult) => result.reports.map((r) => r.key);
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

test('text-overflow: a space a kept-space line wraps at hangs past its box and is not text past it; a word that runs past still is', async () => {
  // pre-wrap keeps the space at a soft wrap at the end of the line, past the box: it draws nothing
  const hanging = await audit('<div class="ch-card" style="width:21ch;font:12px monospace;white-space:pre-wrap;overflow-wrap:anywhere">export async function refresh(token: string) {</div>');
  assert.deepEqual(rules(hanging), []);
  const word = await audit('<div class="ch-card" style="width:60px;font:12px monospace;white-space:pre-wrap">a_word_too_long_for_its_box and more</div>');
  assert.deepEqual(rules(word), ['text-overflow div.ch-card']);
});

test('a details still opening is judged opened: auditPage and finishAnimations end the transition Chromium does not list', async () => {
  // Chromium does not list a transition on ::details-content among the page's animations: it is ended all the same
  const fold = '<style>details::details-content { interpolate-size: allow-keywords; overflow: clip; transition: block-size 10s, content-visibility 10s; transition-behavior: allow-discrete; } details:not([open])::details-content { block-size: 0; }</style><div class="ch-card" style="width:300px;overflow:hidden"><details><summary>arguments</summary><pre style="margin:0">{\n  "runId": 314\n}</pre></details></div>';
  await page.setContent(`<!doctype html><html style="color-scheme: dark"><body style="margin:0;font:14px sans-serif">${fold}</body></html>`);
  await page.click('summary');
  const opening = await page.evaluate(() => document.querySelector('details')!.getBoundingClientRect().height);
  const result = await page.evaluate(auditPage, { conformance: data, product: 'workbench' });
  assert.deepEqual(result.violations.filter((v) => v.rule === 'cut-off').map((v) => v.key), []);
  const opened = await page.evaluate(() => document.querySelector('details')!.getBoundingClientRect().height);
  assert.ok(opened > opening + 20, `opened ${opened}px, ${opening}px while opening`);

  await page.setContent(`<!doctype html><html><body style="margin:0;font:14px sans-serif">${fold}</body></html>`);
  await page.click('summary');
  const before = await page.evaluate(() => document.querySelector('details')!.getBoundingClientRect().height);
  await page.evaluate(finishAnimations);
  const after = await page.evaluate(() => document.querySelector('details')!.getBoundingClientRect().height);
  assert.ok(after > before + 20, `after ${after}px, before ${before}px`);
});

test('cut-off: text a box hides without an ellipsis, but not one it ends with an ellipsis or lets scroll', async () => {
  const cut = await audit('<div class="ch-card" style="width:80px;overflow:hidden;white-space:nowrap">text that the box cuts off</div>');
  assert.deepEqual(rules(cut), ['cut-off div.ch-card']);
  const ellipsis = await audit('<div class="ch-card" style="width:80px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">text that the box cuts off</div>');
  assert.deepEqual(rules(ellipsis), []);
  const scrolls = await audit('<div class="ch-card" style="width:80px;overflow:auto;white-space:nowrap">text that the box scrolls to</div>');
  assert.deepEqual(rules(scrolls), []);
});

test('cut-off: a box does not cut off what is placed outside it', async () => {
  const clipping = 'width:100px;height:40px;overflow:hidden';
  // A toast fixed to the window, written inside a box that clips
  const toast = '<div class="ch-toast" style="position:fixed;left:20px;top:10px;white-space:nowrap">saved to the folder the team shares</div>';
  assert.deepEqual(rules(await audit(`<div class="ch-card" style="${clipping}">${toast}</div>`)), []);
  // A box that holds fixed boxes, by a transform, is the toast's containing block and clips it
  assert.deepEqual(rules(await audit(`<div class="ch-card" style="${clipping};transform:translateX(0)">${toast}</div>`)), ['cut-off div.ch-card']);
  // An open popover is in the top layer: not even a placed box around it clips it
  const popover = '<div popover="manual" id="tip" class="ch-popover" style="position:absolute;inset:auto;left:20px;top:10px;margin:0;width:400px;white-space:nowrap">a popover written inside a box that clips</div>';
  assert.deepEqual(rules(await audit(`<div class="ch-card" style="${clipping};position:relative">${popover}</div><script>document.getElementById('tip').showPopover()</script>`)), []);
  // An absolutely placed label is clipped by its containing block and the boxes around that, not by the ones between
  const label = '<span class="ch-tag" style="position:absolute;left:10px;top:10px;white-space:nowrap">a label longer than the box around it</span>';
  assert.deepEqual(rules(await audit(`<div class="ch-card" style="position:relative;width:400px;height:100px"><div class="ch-card" style="${clipping}">${label}</div></div>`)), []);
  assert.deepEqual(rules(await audit(`<div class="ch-card" style="position:relative;width:400px;height:100px"><div class="ch-card" style="${clipping};position:relative">${label}</div></div>`)), ['cut-off div.ch-card > div.ch-card']);
  // Text in the flow of a box that clips it is still cut off
  assert.deepEqual(rules(await audit(`<div class="ch-card" style="${clipping};white-space:nowrap">text in the flow of the box that clips it</div>`)), ['cut-off div.ch-card']);
});

test('cut-off: a box a component clips on purpose (conformance.json intendedClips)', async () => {
  const code = (classes: string) => `<figure class="${classes}" style="margin:0"><pre class="ch-code-body" style="height:40px;overflow-y:hidden;margin:0">one\ntwo\nthree\nfour\nfive</pre></figure>`;
  assert.deepEqual(rules(await audit(code('ch-code is-clipped'))), []);
  assert.deepEqual(rules(await audit(code('ch-code'))), ['cut-off figure.ch-code > pre.ch-code-body']);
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

test('overlap: a control a box crops covers nothing past the crop', async () => {
  // A window frame that clips its rows, and a button under the frame: the row's box reaches over the button, its drawing does not
  const framed = (clip: string) => `<div class="ch-card" style="height:40px;${clip}"><a class="ch-card-row" href="#a" style="display:block;height:80px">row</a></div><button class="ch-btn" style="display:block;width:100px;height:30px">below</button>`;
  assert.deepEqual(rules(await audit(framed('overflow:hidden'))), []);
  assert.deepEqual(rules(await audit(framed(''))), ['overlap button.ch-btn | div.ch-card > a.ch-card-row']);
});

test('overlap: thousands of controls cost about one pass, not a comparison for every pair', async () => {
  // A guard against the rule turning quadratic again, not a benchmark: it takes tens of milliseconds here, and took
  // about nine seconds when every pair was compared, so the bound is generous
  const buttons = Array.from({ length: 3000 }, (_, i) => `<button class="ch-btn" aria-label="item ${i}" style="width:20px;height:10px;padding:0;border:0;margin:0"></button>`).join('');
  await page.setContent(`<!doctype html><html style="color-scheme: dark"><body style="margin:0;font:14px sans-serif"><div class="ch-card" style="display:grid;grid-template-columns:repeat(30, 20px);gap:4px">${buttons}</div></body></html>`);
  const started = performance.now();
  const result = await page.evaluate(auditPage, { conformance: data, product: 'workbench' });
  const took = performance.now() - started;
  assert.deepEqual(rules(result), []);
  assert.ok(result.checked > 3000);
  assert.ok(took < 2000, `3000 buttons took ${Math.round(took)} ms`);
  // Two of them moved onto each other are still found
  const crowded = buttons.replace('"item 1" style="width:20px', '"item 1" style="position:relative;left:-12px;width:20px');
  const found = await audit(`<div class="ch-card" style="display:grid;grid-template-columns:repeat(30, 20px);gap:4px">${crowded}</div>`);
  assert.deepEqual(rules(found), ['overlap div.ch-card > button.ch-btn | div.ch-card > button.ch-btn']);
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
  // A name a page makes up from a component's block is not the component's
  assert.deepEqual(rules(await audit('<div class="ch-card-mine">x</div>')), ['ownership ch-card-mine']);
  assert.deepEqual(rules(await audit('<div class="ch-card-head">x</div>')), []);
  // Nor is a class of a component the product does not take: the console has no agent tree
  assert.deepEqual(rules(await audit('<div class="ch-agents-title">x</div>', { product: 'console' })), ['ownership ch-agents-title']);
  assert.deepEqual(rules(await audit('<div class="ch-agents-title">x</div>')), []);
});

test('native-control: a bare select', async () => {
  assert.deepEqual(rules(await audit('<div><select><option>one</option></select></div>')), ['native-control select']);
  assert.deepEqual(rules(await audit('<label class="ch-card"><input type="checkbox"> on</label>')), []);
  // A state class says nothing about who draws an element: the nearest element with other classes does
  assert.deepEqual(rules(await audit('<div class="ch-card"><ol><li class="is-now"><button>step</button></li></ol></div>')), []);
  assert.deepEqual(rules(await audit('<div><select class="is-open"><option>one</option></select></div>')), ['native-control select']);
});

test('token: a colour outside the palette is reported, not failed', async () => {
  const result = await audit('<div class="ch-card" style="color:#ff00ff">magenta</div>');
  assert.deepEqual(rules(result), []);
  assert.ok(result.reports.some((r) => r.key === 'color: rgb(255, 0, 255)'));
});

test('token: the palette is the one of the scheme the page is drawn in, light or dark', async () => {
  // text-tertiary: #5f6670 light, #8f96a0 dark
  for (const [scheme, own, other] of [['light', 'rgb(95, 102, 112)', 'rgb(143, 150, 160)'], ['dark', 'rgb(143, 150, 160)', 'rgb(95, 102, 112)']] as const) {
    const result = await audit(`<div class="ch-card" style="color:${own}">token</div><div class="ch-card" style="background-color:${other}">the other scheme's</div><div class="ch-card" style="color:#ff00ff">no token</div>`, {}, { scheme });
    const keys = result.reports.map((r) => r.key);
    assert.ok(!keys.includes(`color: ${own}`), `${scheme}: ${keys.join(', ')}`);
    assert.ok(keys.includes(`background-color: ${other}`), `${scheme}: ${keys.join(', ')}`);
    assert.ok(keys.includes('color: rgb(255, 0, 255)'), `${scheme}: ${keys.join(', ')}`);
  }
  // The library's own default, both schemes, follows the window: a light window here
  const both = await audit('<div class="ch-card" style="color:#5f6670">token</div>', {}, { scheme: 'light dark' });
  assert.ok(!both.reports.some((r) => r.key === 'color: rgb(95, 102, 112)'));
  // A value the browser does not take adds no colour, not the one the probe inherits
  const broken = { ...data, tokens: { ...data.tokens, colors: [...data.tokens.colors, { light: '{nowhere}', dark: '{nowhere}' }] } };
  const inherited = await audit('<div class="ch-card">inherits</div>', { conformance: broken }, { bodyStyle: 'color:#010203' });
  assert.ok(inherited.reports.some((r) => r.key === 'color: rgb(1, 2, 3)'));
});

test('an ignored area and hidden elements are not checked', async () => {
  assert.deepEqual(rules(await audit('<div class="scaffold"><div class="mine">x</div></div>', { ignore: ['.scaffold'] })), []);
  assert.deepEqual(rules(await audit('<div class="mine" style="display:none">x</div><div class="mine" style="opacity:0">y</div>')), []);
});

test('token: the library\'s own colour expressions are its colours, resolved where the element is; a near miss is still reported', async () => {
  const expressions = data.products.workbench.colorExpressions!;
  for (const expression of ['color-mix(in srgb, var(--status-warn-bg) 55%, transparent)', 'color-mix(in srgb, var(--radio-accent) 6%, var(--surface-1))', 'color-mix(in srgb, var(--inverse-surface) 88%, var(--surface-1))', 'color-mix(in srgb, var(--area) 9%, transparent)', 'color-mix(in srgb, var(--status-info) 16%, transparent)']) assert.ok(expressions.includes(expression), expression);
  for (const scheme of ['dark', 'light']) {
    const result = await audit(`
      <section class="ch-request" style="background: color-mix(in srgb, var(--status-warn-bg) 55%, transparent)">a request</section>
      <div class="ch-radio-cards" style="--radio-accent: var(--text-primary)"><label class="ch-radio ch-radio--card" style="display:block;background: color-mix(in srgb, var(--radio-accent) 6%, var(--surface-1))">a checked card</label></div>
      <button class="ch-btn ch-btn--primary" style="background: color-mix(in srgb, var(--inverse-surface) 88%, var(--surface-1)); color: #fe01fe">hovered, its text a literal</button>
      <div class="area-knowledge"><div class="ch-row is-selected" style="background: color-mix(in srgb, var(--area) 9%, transparent)">a selected row in an area</div></div>
      <div class="ch-row is-selected" style="background: color-mix(in srgb, var(--area) 9%, transparent)">a selected row</div>
      <div class="ch-card" style="background: color-mix(in srgb, var(--status-warn-bg) 50%, transparent)">a weight the sheet does not write</div>
      <div class="ch-card" style="background: color-mix(in srgb, var(--status-pass) 16%, transparent)">a token the sheet does not mix</div>
      <div class="ch-card" style="background: #ff00ff">a literal</div>`, {}, { scheme, head: tokenSheet });
    const found = keys(result).filter((key) => key.startsWith('background-color'));
    assert.equal(found.length, 3, `${scheme}: ${found.join(' | ')}`);
    assert.ok(found.includes('background-color: rgb(255, 0, 255)'), scheme);
    // The ground the sheet mixes does not excuse a literal on the same element
    assert.ok(keys(result).includes('color: rgb(254, 1, 254)'), `${scheme}: ${keys(result).join(' | ')}`);
  }
  // Only where its custom property is defined: the radio's accent is not defined here, and an expression of it would answer
  // the colour its probe inherits, the element's own, which is not taken for the library's
  const bare = await audit('<div class="ch-card" style="color:#010203">text in a colour of its own</div>', {}, { head: tokenSheet });
  assert.ok(keys(bare).includes('color: rgb(1, 2, 3)'), keys(bare).join(' | '));
  // Nor where a property the sheet mixes is defined but holds no colour: the mix is no colour there, not the element's own
  for (const held of ['--area: 5px', '--radio-accent: none', '--table-bg: 0']) {
    const odd = await audit(`<div class="ch-card" style="color:#010203; ${held}">text in a colour of its own</div>`, {}, { head: tokenSheet });
    assert.ok(keys(odd).includes('color: rgb(1, 2, 3)'), `${held}: ${keys(odd).join(' | ')}`);
  }
  // Nor where a rule for the element's children would give a probe another colour to mix from: the sheet's mix of
  // currentColor is the element's own colour mixed, not that one
  const child = await audit('<style>.ch-card > * { color: #010203 }</style><div class="ch-card" style="color: var(--text-primary); background: color-mix(in srgb, #010203 16%, transparent)">a literal mix</div>', {}, { head: tokenSheet });
  assert.ok(keys(child).some((key) => key.startsWith('background-color')), keys(child).join(' | '));
});

test('token: transparent text is no colour, as a transparent ground is; a plain colour beside it is still reported', async () => {
  const result = await audit(`
    <span class="ch-toolcall-verb" style="color: transparent; background: linear-gradient(90deg, var(--text-primary), var(--text-tertiary)); -webkit-background-clip: text; background-clip: text">execute</span>
    <span class="ch-card" style="color: rgba(10, 20, 30, 0)">clear</span>
    <span class="ch-card" style="color: #123456">plain</span>`, {}, { head: tokenSheet });
  const found = keys(result).filter((key) => key.startsWith('color'));
  assert.deepEqual(found, ['color: rgb(18, 52, 86)']);
});

test('token: a colour still moving to its value is judged at its end, in the same task as the check', async () => {
  // A theme change starts a colour transition; the check runs while it is under way
  await page.setContent(`<!doctype html><html style="color-scheme: dark"><head>${tokenSheet}</head><body style="margin:0;font:14px sans-serif"><div class="ch-card" id="t" style="color: var(--text-primary); transition: color 60s linear, background-color 60s linear">fading</div></body></html>`);
  const result = await page.evaluate(async (options) => {
    const element = document.getElementById('t')!;
    getComputedStyle(element).color;
    element.style.color = 'var(--text-tertiary)';
    element.style.backgroundColor = '#ff00ff';
    getComputedStyle(element).color;
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const midway = getComputedStyle(element).color;
    // auditPage is passed in as text and rebuilt here, as page.evaluate would send it
    const audit = new Function(`return (${options.source})`)() as typeof auditPage;
    return { midway, result: audit(options.audit) };
  }, { source: auditPage.toString(), audit: { conformance: data, product: 'workbench' } });
  // --text-tertiary's dark value, #8f96a0, is where the colour ends
  assert.notEqual(result.midway, 'rgb(143, 150, 160)', 'the colour was moving when the check began');
  const found = keys(result.result);
  assert.ok(!found.some((key) => key.startsWith('color:')), found.join(' | '));
  // Its end is judged like any value: a ground that ends outside the tokens is still reported
  assert.ok(found.includes('background-color: rgb(255, 0, 255)'), found.join(' | '));
});

test('token: radii are the tokens, 12 px among them now; one off by a pixel is still reported', async () => {
  const result = await audit('<div class="ch-card" style="border-radius:12px">panel</div><div class="ch-card" style="border-radius:16px">composer</div><div class="ch-card" style="border-radius:2px">link</div><div class="ch-card" style="border-radius:15px">near</div>', {}, { head: tokenSheet });
  assert.deepEqual(keys(result).filter((key) => key.startsWith('border-radius')), ['border-radius: 15px']);
});

test('token: fail makes what is not the library\'s a violation; report, the default, fails nothing', async () => {
  const body = '<div class="ch-card" style="color:#ff00ff">magenta</div>';
  const reported = await audit(body);
  assert.deepEqual(rules(reported), []);
  assert.ok(keys(reported).includes('color: rgb(255, 0, 255)'));
  assert.deepEqual(rules(await audit(body, { tokens: 'report' })), []);
  const failed = await audit(body, { tokens: 'fail' });
  assert.ok(rules(failed).includes('token color: rgb(255, 0, 255)'), rules(failed).join(' | '));
  assert.deepEqual(failed.reports, []);
  // A page drawn with the library's colours keeps every rule, failing tokens or not
  assert.deepEqual(rules(await audit('<div class="ch-card" style="color: var(--text-primary); background: var(--surface-1)">fine</div>', { tokens: 'fail' }, { head: tokenSheet })).filter((rule) => rule.startsWith('token') && !rule.includes('font-family')), []);
});
