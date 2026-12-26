// The rows of the plan's usage in a real browser: their columns stand under each other, and with little room the bar and
// the reset give way while the names and the numbers stay whole.
// Needs Playwright's Chromium: npm run test:browser.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { chromium, type Browser, type Page } from 'playwright';
import { workbenchSheet } from '../../lib/render.mjs';
import { meterClass, METER_PARTS } from '../../components/meter/markup.ts';
import { OVERVIEW_PARTS } from '../../components/overview-panel/markup.ts';
import { usageClass, USAGE_PARTS } from '../../components/plan-usage/markup.ts';

const sheet = workbenchSheet(JSON.parse(readFileSync(new URL('../../products/workbench.json', import.meta.url), 'utf8')).components);
let browser: Browser;
let page: Page;
before(async () => {
  browser = await chromium.launch();
  page = await browser.newPage({ viewport: { width: 700, height: 500 } });
});
after(() => browser?.close());

const row = (name: string, used: string, reset: string) => `<li class="${USAGE_PARTS.row}"><span class="${USAGE_PARTS.name}">${name}</span><span class="${meterClass({ thin: true })}"><span class="${METER_PARTS.track}"><span class="${METER_PARTS.fill}" style="--v:40%"></span></span></span><span class="${USAGE_PARTS.pct}">${used}</span><span class="${USAGE_PARTS.reset}">${reset}</span></li>`;
const draw = (type: string) => page.setContent(`<!doctype html><html style="color-scheme: dark; --type-base: ${type}"><head><style>@layer reset, design;${sheet} *, *::before, *::after { box-sizing: border-box; }</style></head><body><section class="${OVERVIEW_PARTS.card}" id="card"><div class="${OVERVIEW_PARTS.body}"><ul class="${usageClass()}">${row('5 hours', 'used up', 'resets 23:25')}${row('week', '84%', 'resets Dec 28 09:00')}${row('month', '2%', 'resets Jan 26 18:20')}</ul></div></section></body></html>`);

test('the columns are shared, and the names and the numbers are never cut', async () => {
  for (const type of ['14px', '17px']) {
    await draw(type);
    for (const width of [356, 306, 260]) {
      const rows = await page.evaluate(([parts, bar, at]) => {
        const card = document.getElementById('card')!;
        card.style.width = `${at}px`;
        const right = card.getBoundingClientRect().right;
        return [...card.querySelectorAll<HTMLElement>('.' + parts.row)].map((one) => {
          const part = (name: string) => one.querySelector<HTMLElement>('.' + name)!;
          const track = part(bar).getBoundingClientRect();
          return {
            bar: [track.left, track.right].map(Math.round), wide: track.width, number: Math.round(part(parts.pct).getBoundingClientRect().right), end: one.getBoundingClientRect().right <= right,
            whole: [parts.name, parts.pct].every((name) => part(name).scrollWidth <= part(name).clientWidth + 1 && part(name).getClientRects().length === 1),
          };
        });
      }, [USAGE_PARTS, METER_PARTS.track, width] as const);
      const say = `${type} ${width} ${JSON.stringify(rows)}`;
      assert.equal(rows.length, 3, say);
      for (const one of rows) {
        assert.deepEqual(one.bar, rows[0].bar, say);
        assert.equal(one.number, rows[0].number, say);
        assert.ok(one.end && one.whole && one.wide >= 32, say);
      }
    }
  }
});
