// The library's fonts: IBM Plex Sans for Latin text, IBM Plex Sans SC for Chinese, IBM Plex Mono for code (owner,
// 2026-12-09), in the weights the styles use (400, 500, 600). Each comes split by Unicode range, as IBM publishes it, so a
// page loads only the parts of the alphabet it shows. The files are read from the pinned @ibm packages (development
// dependencies; SIL Open Font License 1.1).
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

const WEIGHTS = { Regular: 400, Medium: 500, SemiBold: 600 };
const FAMILIES = [
  { family: 'IBM Plex Sans', dir: 'node_modules/@ibm/plex-sans/fonts/split/woff2', stem: 'IBMPlexSans' },
  // Chinese fills its whole square: at one size Plex Sans SC's characters stand 1.28 times the height of Plex Sans's
  // capitals. At 92% they stand 1.18 times, as the system's Chinese font at 92% did beside the system's Latin one
  // (1.17), the size at which Chinese and Latin read alike (the rule 'Circle CJK' follows, foundation/vars.css).
  { family: 'IBM Plex Sans SC', dir: 'node_modules/@ibm/plex-sans-sc/fonts/split/woff2/hinted', stem: 'IBMPlexSansSC', sizeAdjust: '92%' },
  { family: 'IBM Plex Mono', dir: 'node_modules/@ibm/plex-mono/fonts/split/woff2', stem: 'IBMPlexMono' },
];
export const FONT_LICENSES = ['node_modules/@ibm/plex-sans/LICENSE.txt', 'node_modules/@ibm/plex-sans-sc/LICENSE.txt', 'node_modules/@ibm/plex-mono/LICENSE.txt'];

/** Whether the font packages are installed (the gallery runs without them, in the system's fonts). */
export function fontsInstalled() {
  return FAMILIES.every((f) => existsSync(join(ROOT, f.dir)));
}

/**
 * Every face: family, weight, the Unicode range it covers, the file's name and its bytes' SHA-256 (base64, for an
 * integrity attribute or a content-addressed path). Read from IBM's own split style sheets, so the ranges are theirs.
 */
export function fontFaces() {
  const faces = [];
  for (const f of FAMILIES) {
    for (const [style, weight] of Object.entries(WEIGHTS)) {
      const css = readFileSync(join(ROOT, f.dir, `${f.stem}-${style}.css`), 'utf8');
      for (const block of css.split('@font-face').slice(1)) {
        const file = /url\("([^"]+\.woff2)"\)/.exec(block)?.[1];
        const range = /unicode-range:\s*([^;}]+)/.exec(block)?.[1].trim();
        if (!file || !range) throw new Error(`unreadable @font-face in ${f.stem}-${style}.css`);
        const bytes = readFileSync(join(ROOT, f.dir, file));
        faces.push({ family: f.family, weight, ...(f.sizeAdjust ? { sizeAdjust: f.sizeAdjust } : {}), file, path: join(f.dir, file), range, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('base64') });
      }
    }
  }
  return faces;
}

/** One face's @font-face rule, its file at src. font-display: swap shows the text at once in the fallback. The package's
 *  fonts-index.js carries this function as it is, so the products write the same rules with their own addresses. */
export function faceRule(face, src) {
  return `@font-face { font-family: '${face.family}'; font-style: normal; font-weight: ${face.weight}; font-display: swap;${face.sizeAdjust ? ` size-adjust: ${face.sizeAdjust};` : ''} src: url("${src}") format("woff2"); unicode-range: ${face.range}; }`;
}

/** @font-face rules for the faces, each file at url(face). */
export function fontFaceCss(faces, url) {
  return faces.map((face) => faceRule(face, url(face))).join('\n');
}
