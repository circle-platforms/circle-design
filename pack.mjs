// Builds the package the products install: the markup functions as JavaScript with type declarations, each product's
// style sheet (as a .css file, and for the console also as a JavaScript string, because the console does not read its style
// sheet from disk), and the icons as named exports. Then npm pack writes the tarball to dist-pack/.
// Run with npm run package. TypeScript is needed only here: CH_TSC=/path/to/typescript/bin/tsc, or one in node_modules. The gallery needs nothing.
import { execFileSync } from 'node:child_process';
import { rmSync, mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, builtIds, cssFor, workbenchSheet } from './lib/render.mjs';
import { conformance } from './lib/conformance.mjs';
import { fontFaces, fontFaceCss, faceRule, fontsInstalled, codeFontFaces, codeFontCss, mathCss, mathFontFiles, FONT_LICENSES, CODE_FONT_LICENSES, MATH_LICENSE, TEMML_FILES } from './lib/fonts.mjs';
import { loadTokens } from './lib/tokens.mjs';

const dist = join(ROOT, 'dist');
const tsc = process.env.CH_TSC || join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc');
if (!existsSync(tsc)) { console.error(`TypeScript not found at ${tsc}. Set CH_TSC.`); process.exit(2); }

rmSync(dist, { recursive: true, force: true });
execFileSync(process.execPath, [tsc, '-p', 'tsconfig.pack.json'], { cwd: ROOT, stdio: 'inherit' });
// TypeScript rewrites relative .ts imports in the JavaScript it writes, not in the declarations: do those here.
for (const f of readdirSync(dist, { recursive: true })) {
  if (!String(f).endsWith('.d.ts')) continue;
  const file = join(dist, String(f));
  writeFileSync(file, readFileSync(file, 'utf8').replace(/(from\s+['"]\.{1,2}\/[^'"]+)\.ts(['"])/g, '$1.js$2'));
}

// Which components each product takes: products/<product>.json, a list that grows as a product takes more.
const built = new Set(builtIds());
const list = (product) => {
  const ids = JSON.parse(readFileSync(join(ROOT, 'products', `${product}.json`), 'utf8')).components;
  const unknown = ids.filter((id) => !built.has(id));
  if (unknown.length) { console.error(`products/${product}.json names components that do not exist: ${unknown.join(' ')}`); process.exit(1); }
  return ids;
};
const consoleIds = list('console'), workbenchIds = list('workbench'), pageIds = list('page');
// The console's style sheet: the foundation with the element rules (the console's pages have no others), then the
// components it takes. Its earlier styles (foundation/console-legacy.css) are gone, every component in the library's form.
// The workbench's: its element defaults in the reset layer, the foundation and its components in the design layer, then
// its components' skins for Monaco and xterm, unlayered (workbenchSheet in lib/render.mjs).
const consoleCss = cssFor(consoleIds);
const workbenchCss = workbenchSheet(workbenchIds);
writeFileSync(join(dist, 'console.css'), consoleCss);
writeFileSync(join(dist, 'workbench.css'), workbenchCss);
writeFileSync(join(dist, 'console-css.js'), `export const css = ${JSON.stringify(consoleCss)};\nexport default css;\n`);
writeFileSync(join(dist, 'console-css.d.ts'), 'export declare const css: string;\nexport default css;\n');
// A page that stands alone (a certificate warning, an exported file, a sign-in callback) writes its styles into itself:
// the tokens, the base and the few components such a page takes.
const pageCss = cssFor(pageIds);
writeFileSync(join(dist, 'page.css'), pageCss);
writeFileSync(join(dist, 'page-css.js'), `export const css = ${JSON.stringify(pageCss)};\nexport default css;\n`);
writeFileSync(join(dist, 'page-css.d.ts'), 'export declare const css: string;\nexport default css;\n');

// Icons: one named export per Lucide icon, PascalCase as lucide-react names them, so a bundler keeps only those used.
// Lucide keeps some old names beside the new ones (arrow-down-01 beside arrow-down-0-1, the same drawing), and both make
// the same export name: the first name in order keeps it and the alias is left out, or the module declares it twice.
const icons = JSON.parse(readFileSync(join(ROOT, 'vendor', 'lucide', 'icons.json'), 'utf8'));
const pascal = (name) => name.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());
const exported = new Set();
const names = Object.keys(icons).sort().filter((name) => !exported.has(pascal(name)) && exported.add(pascal(name)));
writeFileSync(join(dist, 'icons.js'), names.map((n) => `export const ${pascal(n)} = { name: ${JSON.stringify(n)}, inner: ${JSON.stringify(icons[n])} };`).join('\n') + '\n');
writeFileSync(join(dist, 'icons.d.ts'), `export interface Icon { readonly name: string; readonly inner: string }\n${names.map((n) => `export declare const ${pascal(n)}: Icon;`).join('\n')}\n`);

// What a product's page must be made of, for lib/audit.ts to check it with (#12).
writeFileSync(join(dist, 'conformance.json'), JSON.stringify(conformance(), null, 1) + '\n');

writeFileSync(join(dist, 'LUCIDE-LICENSE'), readFileSync(join(ROOT, 'vendor', 'lucide', 'LICENSE'), 'utf8'));

// Fonts: IBM Plex Sans, Sans SC and Mono (SIL OFL 1.1), split by Unicode range. dist/fonts/ holds the files; fonts.css
// names them relative to itself (the workbench bundles it); fonts-index.js lists every face with its range and its
// bytes' SHA-256, so the console serves each file at a path made from that hash and checks the bytes it reads.
if (!fontsInstalled()) { console.error('The font packages are missing: npm ci.'); process.exit(2); }
const faces = fontFaces();
mkdirSync(join(dist, 'fonts'), { recursive: true });
const codeFaces = codeFontFaces();
for (const face of [...faces, ...codeFaces, ...mathFontFiles()]) copyFileSync(join(ROOT, face.path), join(dist, 'fonts', face.file));
writeFileSync(join(dist, 'fonts', 'OFL.txt'), [...FONT_LICENSES, ...CODE_FONT_LICENSES, MATH_LICENSE].map((p) => readFileSync(join(ROOT, p), 'utf8')).join('\n\n'));
writeFileSync(join(dist, 'fonts.css'), `/* IBM Plex Sans, IBM Plex Sans SC, IBM Plex Mono. SIL Open Font License 1.1 (fonts/OFL.txt). */\n${fontFaceCss(faces, (face) => `fonts/${face.file}`)}`);
// The code fonts a person can choose from, for a product that offers the choice (the workbench).
writeFileSync(join(dist, 'code-fonts.css'), `/* JetBrains Mono, Geist Mono, Source Code Pro. SIL Open Font License 1.1 (fonts/OFL.txt). */\n${codeFontCss(loadTokens(join(ROOT, 'tokens.json')).type.codeFonts, (face) => `fonts/${face.file}`)}`);
// Formulas: their sheet, and Temml beside lib/tex.js, which reads the TeX, so that a product installs nothing more.
writeFileSync(join(dist, 'math.css'), `/* IBM Plex Math (SIL Open Font License 1.1, fonts/OFL.txt) and the rules of Temml (MIT, TEMML-LICENSE). */\n${mathCss((face) => `fonts/${face.file}`)}`);
copyFileSync(join(ROOT, TEMML_FILES.module), join(dist, 'lib', 'temml.mjs'));
copyFileSync(join(ROOT, TEMML_FILES.license), join(dist, 'TEMML-LICENSE'));
const texModule = readFileSync(join(dist, 'lib', 'tex.js'), 'utf8');
if (!texModule.includes("from 'temml'")) { console.error('dist/lib/tex.js no longer imports temml.'); process.exit(1); }
writeFileSync(join(dist, 'lib', 'tex.js'), texModule.replace("from 'temml'", "from './temml.mjs'"));
const index = faces.map(({ path, ...face }) => face);
writeFileSync(join(dist, 'fonts-index.js'), `export const faces = ${JSON.stringify(index)};\nexport ${faceRule}\nexport function fontFaceCss(url) {\n  return faces.map((face) => faceRule(face, url(face))).join('\\n');\n}\n`);
writeFileSync(join(dist, 'fonts-index.d.ts'), `/** One font file: its family and weight, the size adjustment its characters take (if any), the Unicode range it covers, its name under fonts/, its size and its bytes' SHA-256 (base64). */
export interface FontFile { readonly family: string; readonly weight: number; readonly sizeAdjust?: string; readonly file: string; readonly range: string; readonly bytes: number; readonly sha256: string }
export declare const faces: readonly FontFile[];
/** The @font-face rule for one file, found at src. */
export declare function faceRule(face: FontFile, src: string): string;
/** The @font-face rules for every file, each found at url(face). */
export declare function fontFaceCss(url: (face: FontFile) => string): string;
`);

// Every module in the package must load as it is written: a name declared twice, an import that does not resolve or a
// syntax error stops the package here, not in a product that imports it.
for (const file of readdirSync(dist, { recursive: true }).map(String).filter((f) => f.endsWith('.js')).sort()) {
  try { await import(pathToFileURL(join(dist, file)).href); } catch (error) { console.error(`dist/${file} does not load: ${error.message}`); process.exit(1); }
}

// Only this version's tarball stays in dist-pack/, so nothing can pick up an older one by mistake.
const out = join(ROOT, 'dist-pack');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const tgz = execFileSync('npm', ['pack', '--pack-destination', out, '--silent'], { cwd: ROOT, encoding: 'utf8' }).trim().split('\n').pop();
const kb = (s) => `${Math.round(Buffer.byteLength(s) / 1024)} KB`;
console.log(`console.css ${kb(consoleCss)} (${consoleIds.length} components) · workbench.css ${kb(workbenchCss)} (${workbenchIds.length} components) · icons ${names.length} · fonts ${faces.length} files, ${(faces.reduce((s, f) => s + f.bytes, 0) / 1e6).toFixed(1)} MB · code fonts ${codeFaces.length} files, ${(codeFaces.reduce((s, f) => s + f.bytes, 0) / 1e6).toFixed(1)} MB`);
console.log(join(out, tgz));
