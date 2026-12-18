// The parts the Circle workbench was found to need (circle#688, the step 5 survey): each named by its component's
// markup, drawn by its own style sheet, shown in its demo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cssFor } from '../lib/render.mjs';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
/** The rule a sheet writes for a selector, as written: its declarations. */
const rule = (css: string, selector: string) => css.match(new RegExp(`(?:^|\\n|\\} )${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{([^}]*)\\}`))?.[1]?.trim();

test('a button shown only on hover stays shown while the menu it opened is open, wherever the menu is drawn (#693)', () => {
  const css = cssFor(['session-row', 'workbench-shell']);
  // The library's own pattern, as the composer's queued messages have it: the trigger says its menu is open
  assert.match(read('components/composer/style.css'), /> button:is\(\[aria-expanded="true"\], \[data-state="open"\]\) \{ opacity: 1; \}/);
  assert.match(css, /\.ch-session--nav > \.ch-session-more:is\(\[aria-expanded="true"\], \[data-state="open"\]\) \{ opacity: 1; \}/);
  assert.match(css, /\.ch-wb-group-actions:has\(:is\(\[aria-expanded="true"\], \[data-state="open"\]\)\) \{ opacity: 1; \}/);
  // Pressed while it is open: the icon button's own state
  assert.match(read('components/icon-button/style.css'), /\.ch-icon-btn\[aria-expanded="true"\]/);
});
