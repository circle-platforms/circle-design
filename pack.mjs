// Builds the package the products install: the markup functions as JavaScript with type declarations, each product's
// style sheet (as a .css file, and for the console also as a JavaScript string, because the console reads no files at
// run time), and the icons as named exports. Then npm pack writes the tarball to dist-pack/.
// Run with npm run package. TypeScript is needed only here: CH_TSC=/path/to/typescript/bin/tsc, or one in node_modules. The gallery needs nothing.
import { execFileSync } from 'node:child_process';
import { rmSync, mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, builtIds, cssFor } from './lib/render.mjs';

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
const consoleIds = list('console'), workbenchIds = list('workbench');
// The console's style sheet: its earlier styles, moved here as they were (foundation/console-legacy.css), then the
// components it has taken over in the library's own form. Their foundation arrives with the first of them, without
// the element rules: the legacy sheet still has its own.
const legacy = readFileSync(join(ROOT, 'foundation', 'console-legacy.css'), 'utf8');
const consoleCss = consoleIds.length ? `${legacy}\n${cssFor(consoleIds, { elements: false })}` : legacy;
const workbenchCss = `/* Circle 组件库 · 工作台：设定、共用小部件和组件样式，全部在 design 层里。不含全局元素规则。 */\n@layer design {\n${cssFor(workbenchIds, { elements: false })}\n}\n`;
writeFileSync(join(dist, 'console.css'), consoleCss);
writeFileSync(join(dist, 'workbench.css'), workbenchCss);
writeFileSync(join(dist, 'console-css.js'), `export const css = ${JSON.stringify(consoleCss)};\nexport default css;\n`);
writeFileSync(join(dist, 'console-css.d.ts'), 'export declare const css: string;\nexport default css;\n');

// Icons: one named export per Lucide icon, PascalCase as lucide-react names them, so a bundler keeps only those used.
const icons = JSON.parse(readFileSync(join(ROOT, 'vendor', 'lucide', 'icons.json'), 'utf8'));
const pascal = (name) => name.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());
const names = Object.keys(icons).sort();
writeFileSync(join(dist, 'icons.js'), names.map((n) => `export const ${pascal(n)} = { name: ${JSON.stringify(n)}, inner: ${JSON.stringify(icons[n])} };`).join('\n') + '\n');
writeFileSync(join(dist, 'icons.d.ts'), `export interface Icon { readonly name: string; readonly inner: string }\n${names.map((n) => `export declare const ${pascal(n)}: Icon;`).join('\n')}\n`);

writeFileSync(join(dist, 'LUCIDE-LICENSE'), readFileSync(join(ROOT, 'vendor', 'lucide', 'LICENSE'), 'utf8'));

// Only this version's tarball stays in dist-pack/, so nothing can pick up an older one by mistake.
const out = join(ROOT, 'dist-pack');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const tgz = execFileSync('npm', ['pack', '--pack-destination', out, '--silent'], { cwd: ROOT, encoding: 'utf8' }).trim().split('\n').pop();
const kb = (s) => `${Math.round(Buffer.byteLength(s) / 1024)} KB`;
console.log(`console.css ${kb(consoleCss)} (${consoleIds.length} components) · workbench.css ${kb(workbenchCss)} (${workbenchIds.length} components) · icons ${names.length}`);
console.log(join(out, tgz));
