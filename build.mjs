// Static build into site/: one flat folder of pages plus assets/, links all relative.
import { mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, indexPage, componentPage, foundationPage, showcasePage, circleCss, circleJs, demosCss, demosJs, iconsJs, catalog, loadCases } from './lib/render.mjs';
import { codeFontFaces, fontFaces, fontsInstalled, mathFontFiles } from './lib/fonts.mjs';

await loadCases();
import { existsSync } from 'node:fs';

const out = join(ROOT, 'site');
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'assets'), { recursive: true });
const write = (p, s) => writeFileSync(join(out, p), s);

write('assets/circle.css', circleCss());
// The fonts the style sheet names (../fonts/ beside the assets), when the font packages are installed.
if (fontsInstalled()) { mkdirSync(join(out, 'fonts'), { recursive: true }); for (const face of [...fontFaces(), ...codeFontFaces(), ...mathFontFiles()]) writeFileSync(join(out, 'fonts', face.file), readFileSync(join(ROOT, face.path))); }
write('assets/circle.js', circleJs());
write('assets/demos.css', demosCss());
write('assets/demos.js', demosJs());
write('assets/icons.js', iconsJs());
write('assets/gallery.css', readFileSync(join(ROOT, 'gallery', 'gallery.css'), 'utf8'));
write('assets/gallery.js', readFileSync(join(ROOT, 'gallery', 'gallery.js'), 'utf8'));
write('assets/pages.css', readFileSync(join(ROOT, 'pages', 'pages.css'), 'utf8'));
write('assets/pages.js', readFileSync(join(ROOT, 'pages', 'pages.js'), 'utf8'));
write('index.html', indexPage());
const cat = catalog();
for (const f of cat.foundations) write(`${f.id}.html`, await foundationPage(f.id));
for (const it of cat.items) write(`${it.id}.html`, componentPage(it.id));
write('assets/showcase.css', readFileSync(join(ROOT, 'showcase', 'showcase.css'), 'utf8'));
write('assets/showcase.js', readFileSync(join(ROOT, 'showcase', 'showcase.js'), 'utf8'));
for (const s of cat.showcase || []) {
  write(`${s.id}.html`, showcasePage(s.id));
  const js = join(ROOT, 'showcase', `${s.id}.js`);
  if (existsSync(js)) write(`assets/${s.id}.js`, readFileSync(js, 'utf8'));
  const css = join(ROOT, 'showcase', `${s.id}.css`);
  if (existsSync(css)) write(`assets/${s.id}.css`, readFileSync(css, 'utf8'));
}
console.log(`built ${2 + cat.foundations.length + cat.items.length} files into ${out}`);
