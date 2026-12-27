// The prose of a reply in a real browser. Only the second and third heading had a rule: the browser drew the first at twice
// the text, and rules further down took the gaps under headings and round lists away (owner, 2026-12-27).
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium, type Browser } from 'playwright';
import { cssFor } from '../../lib/render.mjs';

let browser: Browser;
before(async () => { browser = await chromium.launch(); });
after(() => browser?.close());

test('every heading level has a size of the library, and what follows a heading, a paragraph or a list stands off it', async () => {
  const page = await browser.newPage();
  const levels = [1, 2, 3, 4, 5, 6];
  await page.setContent(`<!doctype html><style>${cssFor(['response'])}</style><div class="ch-prose">${levels.map((n) => `<h${n}>heading</h${n}><p>text</p><ul><li>item</li></ul><p>text</p>`).join('')}</div>`);
  const { sizes, gaps } = await page.evaluate(() => {
    const parts = [...document.querySelector('.ch-prose')!.children];
    const gap = (from: string, to: string) => [...new Set(parts.flatMap((part, i) => {
      const next = parts[i + 1];
      return next && part.matches(from) && next.matches(to) ? [Math.round(next.getBoundingClientRect().top - part.getBoundingClientRect().bottom)] : [];
    }))];
    return {
      sizes: parts.filter((part) => /^H\d$/.test(part.tagName)).map((part) => getComputedStyle(part).fontSize),
      gaps: { underHeading: gap('h1, h2, h3, h4, h5, h6', 'p'), beforeList: gap('p', 'ul'), afterList: gap('ul', 'p') },
    };
  });
  assert.deepEqual(sizes, ['18px', '15px', '14px', '14px', '14px', '14px']);
  assert.deepEqual(gaps, { underHeading: [6], beforeList: [12], afterList: [12] });
  await page.close();
});
