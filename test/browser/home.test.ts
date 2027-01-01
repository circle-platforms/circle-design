// With the request list open, centring an overflowing column put the first
// controls above the scroll origin even when the person scrolled all the way up.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright';
import { workbenchSheet } from '../../lib/render.mjs';
import { WB_PARTS, wbComposeClass } from '../../components/workbench-shell/markup.ts';
import { composerClass, COMPOSER_PARTS } from '../../components/composer/markup.ts';
import { listClass, rowClass } from '../../components/list-row/markup.ts';

test('a short new session page can reach the composer and the last waiting conversation', async t => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 660, height: 330 } });
  const sheet = workbenchSheet(['workbench-shell', 'composer', 'list-row']);
  await page.setContent(`<!doctype html><style>${sheet}</style>
    <main style="height:100vh;display:flex;flex-direction:column">
      <div class="${WB_PARTS.home}">
        <div class="${WB_PARTS.welcome}"><h2 class="${WB_PARTS.greet}">New session</h2></div>
        <div class="${wbComposeClass({ home: true })}"><div class="${composerClass()}">
          <textarea rows="1" class="${COMPOSER_PARTS.input}"></textarea>
        </div></div>
        <ul class="${listClass({ lined: true })}" style="flex:none">
          ${Array.from({ length: 12 }, (_, i) => `<li class="${rowClass()}"><button>Session ${i}</button></li>`).join('')}
        </ul>
      </div>
    </main>`);
  for (const control of [page.getByRole('button').last(), page.getByRole('textbox')]) {
    await control.evaluate(el => el.scrollIntoView({ block: 'nearest' }));
    assert.ok(await control.evaluate(el => {
      const rect = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2));
    }), `${control} cannot be reached by scrolling`);
  }
});
