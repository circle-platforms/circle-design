// dist/conformance.json: what a product's page must be made of (#12). test/browser/audit.test.ts checks pages with it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conformance } from '../lib/conformance.mjs';

const data = conformance();

test('each component\'s classes written out: its blocks, its sheets\' own classes, and the ones its code writes or looks for', () => {
  const workbench = new Set(data.products.workbench.classes);
  assert.ok(workbench.has('ch-btn') && workbench.has('ch-btn--primary') && workbench.has('ch-agents-title'));
  // Written only by the JSON view's script, looked for only by the switch's
  assert.ok(data.classes.includes('ch-json-tree'));
  assert.ok(data.classes.includes('ch-switch-label'));
  // Whole names only: not the start of a name made at run time (`ch-badge--${tone}`)
  assert.ok(data.classes.every((name) => /^ch-[a-z0-9]+(?:-+[a-z0-9]+)*$/.test(name)), data.classes.filter((name) => !/^ch-[a-z0-9]+(?:-+[a-z0-9]+)*$/.test(name)).join(' '));
  assert.ok(!data.classes.includes('ch-badge-') && !data.classes.includes('ch-badge--'));
  // A class is its owner's, whichever sheet names it: the console takes no agent tree
  assert.deepEqual(data.products.console.classes.filter((name) => name.startsWith('ch-agents')), []);
  // The shared and the foundation's classes are listed once, as shared
  assert.ok(data.shared.includes('ch-i') && data.shared.includes('ch-nowrap'));
  assert.ok(!data.classes.includes('ch-i'));
});

test('colour tokens: light and dark pairs, a token named in braces replaced by its value in the same theme', () => {
  for (const pair of data.tokens.colors) {
    assert.equal(typeof pair.light, 'string');
    assert.equal(typeof pair.dark, 'string');
    assert.doesNotMatch(pair.light + pair.dark, /[{}]/);
  }
  // text-tertiary, and chart-axis, which is {text-tertiary} in both themes
  assert.equal(data.tokens.colors.filter((pair) => pair.light === '#5f6670' && pair.dark === '#8f96a0').length, 2);
  // area-knowledge: {brand-blue} dark, its own value light
  assert.ok(data.tokens.colors.some((pair) => pair.light === '#0a6fd1' && pair.dark === '#0894ff'));
});

test('an intended clip names the library\'s own classes', () => {
  const known = new Set([...data.classes, ...data.shared]);
  assert.ok(data.intendedClips.length > 0);
  for (const selector of data.intendedClips)
    for (const [, name] of selector.matchAll(/\.([a-z][a-z0-9-]*)/g)) assert.ok(known.has(name) || /^(is|has)-/.test(name), `${selector}: ${name}`);
});
