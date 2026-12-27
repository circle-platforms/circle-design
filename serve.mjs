// Local preview: every request renders from the files on disk, so edits show on reload.
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, indexPage, componentPage, foundationPage, showcasePage, circleCss, circleJs, demosCss, demosJs, iconsJs, catalog, loadCases } from './lib/render.mjs';
import { codeFontFaces, fontFaces, fontsInstalled, mathFontFiles } from './lib/fonts.mjs';

// The font files the gallery's style sheet names, by file name: only these, from the installed font packages.
const fonts = fontsInstalled() ? new Map([...fontFaces(), ...codeFontFaces(), ...mathFontFiles()].map((face) => [face.file, face.path])) : new Map();

await loadCases();

const port = Number(process.argv[2] || 8791);
const types = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', svg: 'image/svg+xml', json: 'application/json', woff2: 'font/woff2' };

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  let path = decodeURIComponent(url.pathname);
  if (path === '/') path = '/index.html';
  let body = null, type = 'html';
  try {
    if (path.startsWith('/fonts/') && fonts.has(path.slice(7))) { body = readFileSync(join(ROOT, fonts.get(path.slice(7)))); type = 'woff2'; }
    else if (path === '/assets/circle.css') { body = circleCss(); type = 'css'; }
    else if (path === '/assets/circle.js') { body = circleJs(); type = 'js'; }
    else if (path === '/assets/demos.css') { body = demosCss(); type = 'css'; }
    else if (path === '/assets/demos.js') { body = demosJs(); type = 'js'; }
    else if (path === '/assets/icons.js') { body = iconsJs(); type = 'js'; }
    else if (path === '/assets/showcase.css' || path === '/assets/showcase.js' || /^\/assets\/show-[a-z0-9-]+\.(js|css)$/.test(path)) { const f = join(ROOT, 'showcase', path.slice(8)); if (existsSync(f)) { body = readFileSync(f, 'utf8'); type = path.split('.').pop(); } }
    else if (path === '/assets/pages.css' || path === '/assets/pages.js') { const f = join(ROOT, 'pages', path.slice(8)); if (existsSync(f)) { body = readFileSync(f, 'utf8'); type = path.split('.').pop(); } }
    else if (path.startsWith('/assets/gallery.')) { const f = join(ROOT, 'gallery', path.slice(8)); if (existsSync(f)) { body = readFileSync(f, 'utf8'); type = path.split('.').pop(); } }
    else if (path === '/index.html') body = indexPage();
    else if (/^\/[a-z0-9-]+\.html$/.test(path)) {
      const id = path.slice(1, -5);
      body = catalog().foundations.some((f) => f.id === id) ? await foundationPage(id) : id.startsWith('show-') ? showcasePage(id) : componentPage(id);
    }
  } catch (err) {
    body = `<pre>${String(err.stack).replace(/</g, '&lt;')}</pre>`;
    res.writeHead(500, { 'content-type': types.html });
    return res.end(body);
  }
  if (body == null) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); return res.end('没有这个页面'); }
  res.writeHead(200, { 'content-type': types[type] || types.html, 'cache-control': 'no-store' });
  res.end(body);
}).listen(port, '127.0.0.1', () => console.log(`circle-ui on http://127.0.0.1:${port}`));
