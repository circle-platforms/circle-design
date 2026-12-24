// The goal's line and form in a real browser: which part gives way first where there is little room, and what stays in sight.
// Needs Playwright's Chromium: npm run test:browser.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { chromium, type Browser, type Page } from 'playwright';
import { workbenchSheet } from '../../lib/render.mjs';
import { btnClass } from '../../components/button/markup.ts';
import { composerClass, COMPOSER_PARTS as BOX } from '../../components/composer/markup.ts';
import { goalClass, GOAL_PARTS as GOAL } from '../../components/goal/markup.ts';
import { iconBtnClass } from '../../components/icon-button/markup.ts';
import { OVERVIEW_PARTS } from '../../components/overview-panel/markup.ts';
import { controlClass, fieldClass, FIELD_PARTS } from '../../components/text-field/markup.ts';
import { wbClass, wbComposeClass, WB_PARTS } from '../../components/workbench-shell/markup.ts';

const sheet = workbenchSheet(JSON.parse(readFileSync(new URL('../../products/workbench.json', import.meta.url), 'utf8')).components);
let browser: Browser;
let page: Page;
before(async () => {
  browser = await chromium.launch();
  page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
});
after(() => browser?.close());
// Every box measured with its border, as the workbench's own sheet has it
const draw = (body: string, type = '14px') => page.setContent(`<!doctype html><html style="color-scheme: dark; --type-base: ${type}"><head><style>@layer reset, design;${sheet} *, *::before, *::after { box-sizing: border-box; }</style></head><body style="margin:0">${body}</body></html>`);

test('the loops go first and whole, then the reason is cut, then the title; the state, the time and the buttons stay', async () => {
  await draw(`<div id="room"><div class="${goalClass({ above: true })}"><section class="${GOAL.line}" data-state="paused">
    <svg class="ch-i ${GOAL.mark}" width="14" height="14" viewBox="0 0 24 24"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="12" r="10"/></svg>
    <strong class="${GOAL.state}">goal paused</strong><span class="${GOAL.time}">26m 40s</span><span class="${GOAL.title}">fix the refresh token</span><span class="${GOAL.why}">token budget reached</span>
    <span class="${GOAL.loops}"><span>2 loops · next 15:52</span></span>
    <button class="${btnClass({ size: 'xs' })}">raise budget…</button><button class="${iconBtnClass({ size: 'sm' })}">⋯</button></section></div></div>`);
  const seen = await page.evaluate((parts) => {
    const room = document.getElementById('room')!;
    const line = room.querySelector<HTMLElement>('.' + parts.line)!;
    const part = (name: string) => line.querySelector<HTMLElement>('.' + name)!;
    const cut = (name: string) => part(name).scrollWidth > part(name).clientWidth;
    const rows = [];
    // The narrowest the line stands in is a conversation of 420 px, with 28 px at either side
    for (let width = 900; width >= 360; width -= 5) {
      room.style.width = width + 'px';
      const frame = line.getBoundingClientRect();
      const loops = part(parts.loops).getBoundingClientRect();
      const words = part(parts.loops).firstElementChild!.getBoundingClientRect();
      const inside = [part(parts.mark), part(parts.state), part(parts.time), ...line.querySelectorAll('button')].every((one) => one.getBoundingClientRect().right <= frame.right && one.getBoundingClientRect().width > 0);
      const whole = [parts.state, parts.time].every((name) => !cut(name));
      rows.push({ width, height: frame.height, loops: words.top < loops.bottom - 1 && words.right <= loops.right + 1 && words.left >= loops.left - 1, hidden: words.top >= loops.bottom - 1, why: part(parts.why).clientWidth, cutWhy: cut(parts.why), cutTitle: cut(parts.title), inside, whole });
    }
    return rows;
  }, GOAL);
  for (const at of seen) {
    const say = JSON.stringify(at);
    assert.ok(at.inside && at.whole, say);
    assert.equal(at.height, 32, say);
    assert.ok(at.loops || at.hidden, `all of the loops' words or none: ${say}`);
    if (at.cutWhy) assert.ok(at.hidden, `the loops before the reason: ${say}`);
    if (at.cutTitle) assert.ok(at.why <= 1, `the reason before the title: ${say}`);
  }
  assert.ok(seen[0].loops && !seen[0].cutWhy && !seen[0].cutTitle, 'all of it where there is room');
  assert.ok(seen.some((at) => at.hidden && !at.cutWhy) && seen.some((at) => at.cutWhy && at.why > 20) && seen.at(-1)!.cutTitle, 'each of the steps');
});

/** The form over the message box: the parts filled in, with a note over them, then the error and the buttons. */
const form = ({ text, note = '', error = '' }: { text: string; note?: string; error?: string }) => `<section class="${GOAL.panel}"><form class="${GOAL.form}"><div class="${GOAL.fields}">${note && `<div role="status"><p class="${GOAL.note}">${note}</p><button type="button" class="${OVERVIEW_PARTS.more}">show more</button></div>`}<textarea rows="3" class="${controlClass({ block: true, grow: true })}">${text}</textarea><label class="${fieldClass({ short: true })}"><span class="${FIELD_PARTS.label}">token budget</span><input type="number" class="${controlClass()}"></label></div>${error && `<p class="${FIELD_PARTS.error}">${error}</p>`}<div class="ch-actions"><button type="button" class="${btnClass({ size: 'xs' })}">save</button><button type="button" class="${btnClass({ size: 'xs' })}">cancel</button></div></form></section>`;

test('in a low window the queued messages scroll and the form keeps its buttons in sight, with room left for the transcript', async () => {
  const messages = Array.from({ length: 10 }, (_, i) => `<li><p>message ${i}</p></li>`).join('');
  const list = `<ul class="${BOX.queueList}">${messages}</ul><div class="${BOX.queueFoot}"><button class="${btnClass({ variant: 'ghost', size: 'xs' })}">clear all</button></div>`;
  const queues = {
    button: `<section class="${BOX.queue}"><button class="${BOX.queueHead}" aria-expanded="true">10 messages queued</button>${list}</section>`,
    details: `<details class="${BOX.queue}" open><summary>10 messages queued</summary>${list}</details>`,
  };
  const goals = {
    line: `<section class="${GOAL.line}" data-state="active"><strong class="${GOAL.state}">goal active</strong><button class="${iconBtnClass({ size: 'sm' })}">pause</button></section>`,
    form: form({ text: 'a long goal '.repeat(200) }),
  };
  for (const [kind, queue] of Object.entries(queues))
    for (const [shown, goal] of Object.entries(goals)) {
      const say = `${kind}, ${shown}`;
      await draw(`<div style="height:620px"><div class="${wbClass()}"><div class="${WB_PARTS.layout}"><main class="${WB_PARTS.main}"><div class="${WB_PARTS.convo}"></div><div class="${wbComposeClass()}">${queue}<div class="${goalClass({ above: true })}">${goal}</div><div class="${composerClass()}"><textarea class="${BOX.input}" rows="1"></textarea></div><div class="${BOX.bar}"></div></div></main></div></div></div>`);
      const at = await page.evaluate((box) => {
        const one = (selector: string) => document.querySelector<HTMLElement>(selector)!;
        const reach = (node: Element) => {
          const { left, top, width, height } = node.getBoundingClientRect();
          return node.contains(document.elementFromPoint(left + width / 2, top + height / 2));
        };
        const list = one('.' + box.queueList);
        const first = reach(list.firstElementChild!);
        list.scrollTop = list.scrollHeight;
        return { first, last: reach(list.lastElementChild!), clear: reach(one('.' + box.queueFoot + ' button')), head: reach(one(`.${box.queueHead}, summary`)), scrolls: list.scrollHeight > list.clientHeight, goal: reach(one('.ch-goal--above button')), send: reach(one('.' + box.input)), share: one('.ch-wb-compose').getBoundingClientRect().height / one('.ch-wb-main').getBoundingClientRect().height };
      }, BOX);
      const { share, ...rest } = at;
      assert.deepEqual(rest, { first: true, last: true, clear: true, head: true, scrolls: true, goal: true, send: true }, say);
      assert.ok(share <= (shown === 'form' ? 0.761 : 0.581), `${say}: ${share}`);
    }
});

test('whatever the form over the message box has to say, its error and its buttons are in sight, and the rest of the area gives way first', async () => {
  const text = 'refresh tokens return 401 once they are out of date', note = 'the goal was changed meanwhile '.repeat(30), error = 'the goal has used that many tokens already';
  const forms = { open: { text }, refused: { text, error }, changed: { text, note }, 'changed and refused': { text, note, error }, 'refused at length': { text, error: `${error} `.repeat(5) }, 'long and refused': { text: 'a long goal '.repeat(200), error } };
  const pending = `<button class="${BOX.pending}"><span>1 request waits</span></button>`;
  const queue = `<section class="${BOX.queue}"><button class="${BOX.queueHead}" aria-expanded="true">10 messages queued</button><ul class="${BOX.queueList}">${'<li><p>a message</p></li>'.repeat(10)}</ul><div class="${BOX.queueFoot}"><button class="${btnClass({ variant: 'ghost', size: 'xs' })}">clear all</button></div></section>`;
  const draft = Array.from({ length: 30 }, (_, i) => `line ${i}`).join('\n');
  try {
    // The desktop's window is at least 560 px high; in full view the area is alone in its row
    for (const [width, height, full] of [[900, 560, false], [900, 660, false], [900, 800, false], [1200, 560, true], [1200, 900, true]] as const) {
      await page.setViewportSize({ width, height });
      for (const type of ['14px', '17px'])
        for (const [shown, says] of Object.entries(forms)) {
          await draw(`<div style="height:100vh"><div class="${wbClass({ full })}"><div class="${WB_PARTS.layout}"><header class="${WB_PARTS.head}"></header><main class="${WB_PARTS.main}"><div class="${WB_PARTS.convo}"></div><div class="${wbComposeClass()}">${pending}${queue}<div class="${goalClass({ above: true })}">${form(says)}</div><div class="${composerClass()}"><textarea class="${BOX.input}" rows="8">${draft}</textarea></div><div class="${BOX.bar}"></div></div></main></div></div></div>`, type);
          const at = await page.evaluate(([box, field]) => {
            // All of it shows: no box round it that scrolls, and not the window, cuts it
            const whole = (node: Element | null) => {
              if (!node) return true;
              const { top, bottom } = node.getBoundingClientRect();
              if (top < 0 || bottom > innerHeight + 0.5) return false;
              for (let up = node.parentElement; up; up = up.parentElement) {
                const round = up.getBoundingClientRect();
                if (getComputedStyle(up).overflowY !== 'visible' && (top < round.top - 0.5 || bottom > round.bottom + 0.5)) return false;
              }
              return true;
            };
            const one = (selector: string) => document.querySelector(selector);
            const fields = one('.ch-goal-fields')!, list = one('.' + box.queueList)!;
            return { buttons: [...document.querySelectorAll('.ch-goal-form > .ch-actions > button')].map(whole), error: whole(one('.' + field.error)), bar: whole(one('.' + box.bar)), message: whole(list.firstElementChild), clear: whole(one(`.${box.queueFoot} button`)), waits: fields.scrollHeight <= fields.clientHeight + 1 || list.clientHeight <= 33 };
          }, [BOX, FIELD_PARTS] as const);
          const { message, clear, ...rest } = at;
          const say = `${width}x${height} ${type}, ${shown}`;
          assert.deepEqual(rest, { buttons: [true, true], error: true, bar: true, waits: true }, say);
          if (height >= 660) assert.deepEqual({ message, clear }, { message: true, clear: true }, say);
          // Lower than that the goal's text keeps to two lines, so what removes the messages stays as long as it can
          else if (shown === 'open' && type === '14px') assert.equal(clear, true, say);
        }
    }
  } finally {
    await page.setViewportSize({ width: 1000, height: 700 });
  }
});
