// The fonts the package ships: IBM Plex Sans, Sans SC and Mono in 400, 500 and 600, as IBM splits them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fontFaces, fontFaceCss, faceRule, fontsInstalled } from '../lib/fonts.mjs';

const ROOT = join(import.meta.dirname, '..');

test('every face of the three families and three weights, its bytes matching the hash the index gives', { skip: !fontsInstalled() && 'npm ci first' }, () => {
  const faces = fontFaces();
  const families = new Map<string, Set<number>>();
  for (const face of faces) {
    if (!families.has(face.family)) families.set(face.family, new Set());
    families.get(face.family)!.add(face.weight);
    assert.equal(createHash('sha256').update(readFileSync(join(ROOT, face.path))).digest('base64'), face.sha256, face.file);
    assert.match(face.file, /^[A-Za-z0-9-]+\.woff2$/, 'a plain file name, served by name');
    assert.match(face.range, /^U\+[0-9A-F]/i);
  }
  assert.deepEqual([...families.keys()], ['IBM Plex Sans', 'IBM Plex Sans SC', 'IBM Plex Mono']);
  for (const weights of families.values()) assert.deepEqual([...weights], [400, 500, 600]);
  assert.equal(new Set(faces.map((face: { file: string }) => face.file)).size, faces.length, 'no file twice');
});

test('Chinese is drawn at 92%, Latin and code at their own size; text shows at once in the fallback', { skip: !fontsInstalled() && 'npm ci first' }, () => {
  const faces = fontFaces();
  const sc = faces.find((face: { family: string }) => face.family === 'IBM Plex Sans SC');
  const sans = faces.find((face: { family: string }) => face.family === 'IBM Plex Sans');
  assert.match(faceRule(sc, 'a.woff2'), /font-display: swap; size-adjust: 92%; src: url\("a\.woff2"\) format\("woff2"\)/);
  assert.doesNotMatch(faceRule(sans, 'b.woff2'), /size-adjust/);
  const css = fontFaceCss(faces, (face: { file: string }) => `fonts/${face.file}`);
  assert.equal(css.match(/@font-face/g)!.length, faces.length);
});

test('the font stacks name IBM Plex first and keep the system fonts behind them', () => {
  const { families } = JSON.parse(readFileSync(join(ROOT, 'tokens.json'), 'utf8')).type;
  assert.match(families.sans, /^'IBM Plex Sans', 'IBM Plex Sans SC', -apple-system,.*'Circle CJK'/);
  assert.match(families.mono, /^'IBM Plex Mono', 'IBM Plex Sans SC', ui-monospace,.*monospace$/);
});
