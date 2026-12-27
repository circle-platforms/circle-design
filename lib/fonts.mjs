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
// The code faces a person can choose instead of IBM Plex Mono (owner, 2026-12-27: the workbench's settings), from the
// pinned @fontsource packages (SIL OFL 1.1), split by Unicode range as Google Fonts splits them. They have a sheet of
// their own, code-fonts.css: a product that offers no choice (the console) neither names nor serves them.
const CODE_FAMILIES = [
  { family: 'JetBrains Mono', dir: 'node_modules/@fontsource/jetbrains-mono' },
  { family: 'Geist Mono', dir: 'node_modules/@fontsource/geist-mono' },
  { family: 'Source Code Pro', dir: 'node_modules/@fontsource/source-code-pro' },
];
export const CODE_FONT_LICENSES = CODE_FAMILIES.map((f) => `${f.dir}/LICENSE`);
// Formulas are set in IBM Plex Math (owner, 2026-12-28), the family's own mathematical face, from the pinned @ibm package,
// and in the few script letters Temml brings. They have a sheet of their own too, math.css.
const MATH_FONT = 'node_modules/@ibm/plex-math/fonts/complete/woff2/IBMPlexMath-Regular.woff2';
const TEMML = 'node_modules/temml/dist';
export const MATH_LICENSE = 'node_modules/@ibm/plex-math/LICENSE.txt';
export const TEMML_FILES = { module: `${TEMML}/temml.mjs`, license: 'node_modules/temml/LICENSE' };
export const mathFontFiles = () => [MATH_FONT, `${TEMML}/Temml.woff2`].map((path) => ({ file: path.split('/').pop(), path }));
export const FONT_LICENSES = ['node_modules/@ibm/plex-sans/LICENSE.txt', 'node_modules/@ibm/plex-sans-sc/LICENSE.txt', 'node_modules/@ibm/plex-mono/LICENSE.txt'];

/** Whether the font packages are installed (the gallery runs without them, in the system's fonts). */
export function fontsInstalled() {
  return [...[...FAMILIES, ...CODE_FAMILIES].map((f) => f.dir), MATH_FONT, TEMML].every((path) => existsSync(join(ROOT, path)));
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

/** The faces of the code fonts to choose from, as fontFaces() gives the library's own. */
export function codeFontFaces() {
  const faces = [];
  for (const f of CODE_FAMILIES) {
    for (const weight of Object.values(WEIGHTS)) {
      const css = readFileSync(join(ROOT, f.dir, `${weight}.css`), 'utf8');
      for (const block of css.split('@font-face').slice(1)) {
        const file = /url\(\.\/files\/([^)]+\.woff2)\)/.exec(block)?.[1];
        const range = /unicode-range:\s*([^;}]+)/.exec(block)?.[1].trim();
        if (!file || !range) throw new Error(`unreadable @font-face in ${f.dir}/${weight}.css`);
        const path = join(f.dir, 'files', file);
        const bytes = readFileSync(join(ROOT, path));
        faces.push({ family: f.family, weight, file, path, range, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('base64') });
      }
    }
  }
  return faces;
}

/**
 * The sheet of the code fonts: their @font-face rules, and what data-code-font="…" (an id of tokens.json's
 * type.codeFonts) on the product's root element makes of --font-mono. Code reads as it is written: a font's ligatures
 * would draw != or => as one sign, which the editor (Monaco) does not do either.
 */
export function codeFontCss(codeFonts, url) {
  return [
    fontFaceCss(codeFontFaces(), url),
    ...codeFonts.map((font) => `[data-code-font="${font.id}"] { --font-mono: ${font.stack}; }`),
    '[data-code-font] :is(pre, code, kbd, .ch-mono, .xterm) { font-variant-ligatures: none; }',
  ].join('\n') + '\n';
}

/** The sheet of formulas: the faces, and Temml's own rules for the markup lib/tex.ts makes, with IBM Plex Math first. */
export function mathCss(url) {
  const [plex, script] = mathFontFiles();
  let css = readFileSync(join(ROOT, TEMML, 'Temml-Local.css'), 'utf8');
  for (const [from, to] of [["url('Temml.woff2')", `url("${url(script)}")`], ['font-family: "Cambria Math"', "font-family: 'IBM Plex Math', \"Cambria Math\""],
    // Temml writes this display on each formula too; here it holds where a page takes no style attributes.
    ['math.tml-display {\n  display: block;', 'math.tml-display {\n  display: block;\n  display: block math;']]) {
    if (!css.includes(from)) throw new Error(`Temml-Local.css no longer has ${from}`);
    css = css.replace(from, () => to);
  }
  return `@font-face { font-family: 'IBM Plex Math'; font-style: normal; font-weight: 400; font-display: swap; src: url("${url(plex)}") format("woff2"); }\n${css}`;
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
