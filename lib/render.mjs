// Renders the gallery: catalogue index, one page per component, the foundation pages.
// Components live in components/<id>/ as meta.json, demo.html, optional card.html, style.css, script.js.
import { fileURLToPath, pathToFileURL } from 'node:url';
import { codeFontCss, fontFaces, fontFaceCss, fontsInstalled, mathCss } from './fonts.mjs';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
import { join } from 'node:path';
import { iconSvg, iconInner, hasIcon } from './icons.mjs';
import { tokensCss, loadTokens } from './tokens.mjs';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (...p) => { const f = join(ROOT, ...p); return existsSync(f) ? readFileSync(f, 'utf8') : ''; };
/* A script with a syntax error would stop every other component's script in the bundle: leave it out and say so. */
export function syntaxError(code) { try { new vm.Script(`(function(){\n${code}\n})`); return null; } catch (e) { return e.message; } }
const guard = (id, code, tag) => {
  const err = syntaxError(code);
  if (err) return `console.error(${JSON.stringify(`[${tag}] ${id} left out: ${err}`)});`;
  return `/* ── ${id} ── */\ntry { (() => {\n${code}\n})(); } catch (err) { console.error('[${tag}] ${id}', err); }`;
};
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const PRODUCTS = { w: '工作台', c: '控制台' };

export function catalog() {
  const cat = JSON.parse(read('catalog.json'));
  const items = [];
  for (const g of cat.groups) for (const it of g.items) items.push({ ...it, group: g });
  return { ...cat, items };
}

export function loadComponent(id) {
  const dir = join(ROOT, 'components', id);
  if (!existsSync(join(dir, 'meta.json'))) return null;
  const c = { id, errors: [] };
  try { c.meta = JSON.parse(read('components', id, 'meta.json')); } catch (e) { c.meta = {}; c.errors.push(`meta.json: ${e.message}`); }
  c.demo = read('components', id, 'demo.html');
  c.card = read('components', id, 'card.html');
  c.css = read('components', id, 'style.css');
  c.skin = read('components', id, 'skin.css');
  c.js = read('components', id, 'script.js');
  c.demoCss = read('components', id, 'demo.css');
  c.demoJs = read('components', id, 'demo.js');
  return c;
}

export function builtIds() {
  const dir = join(ROOT, 'components');
  return existsSync(dir) ? readdirSync(dir).filter((d) => existsSync(join(dir, d, 'meta.json'))) : [];
}

/* ── Template expansion ─────────────────────────────────────────────────────
   {{i name}} {{i name 14}} {{i name 14 extra-class}}   Lucide icon, inline
   {{logo circle 22}} {{logo hub 22}}                     brand marks            */
const HUB_MARK = (size) => `<svg class="ch-hubmark" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle class="o" cx="32" cy="32" r="20"/><circle class="k" cx="32" cy="32" r="8"/><g class="sats"><circle class="s1" cx="32" cy="12" r="6.5"/><circle class="s2" cx="52" cy="32" r="6.5"/><circle class="s3" cx="32" cy="52" r="6.5"/><circle class="s4" cx="12" cy="32" r="6.5"/></g></svg>`;
const CIRCLE_MARK = (size) => `<span class="ch-logo" data-size="${size}" aria-hidden="true"></span>`;

/* Examples written with a component's markup functions (components/<id>/demos.ts, `export const cases`), rendered once
   when the server or the build starts and placed with {{case id/name}}: the page shows exactly what the function
   writes, and the tests use the same cases. Restart the server after editing them. */
const CASES = new Map();
export async function loadCases() {
  CASES.clear();
  const { toHtml } = await import('./markup.ts');
  for (const id of builtIds()) {
    const file = join(ROOT, 'components', id, 'demos.ts');
    if (!existsSync(file)) continue;
    const { cases } = await import(pathToFileURL(file).href);
    for (const [name, make] of Object.entries(cases)) CASES.set(`${id}/${name}`, toHtml(make()));
  }
  return CASES;
}
export const hasCase = (key) => CASES.has(key);

export function expand(html, used) {
  return html
    .replace(/\{\{case ([a-z0-9-]+\/[a-z0-9-]+)\}\}/g, (_, key) => CASES.get(key) ?? `<span class="g-missing" title="没有这个示例：${key}">?${key}</span>`)
    .replace(/\{\{i ([a-z0-9-]+)(?: (\d+))?(?: ([a-z0-9 _-]+))?\}\}/g, (_, name, size, cls) => { used?.add(name); return iconSvg(name, Number(size || 16), cls || ''); })
    .replace(/\{\{logo (circle|hub)(?: (\d+))?\}\}/g, (_, which, size) => (which === 'hub' ? HUB_MARK(Number(size || 22)) : CIRCLE_MARK(Number(size || 22))));
}

/* Icons a script asks for: a comment line  /* icons: check x copy *\/  */
export function scriptIcons(js) {
  const out = new Set();
  for (const m of js.matchAll(/\/\*\s*icons:([^*]*)\*\//g)) for (const n of m[1].trim().split(/\s+/)) if (n) out.add(n);
  return out;
}

/* ── Assets ──────────────────────────────────────────────────────────────── */
/* The gallery's own style sheet carries the fonts too, the code fonts to choose from and the one for formulas among them, from the installed packages, at ../fonts/ beside the
   assets (serve.mjs answers those paths; build.mjs copies the files). Without the packages the pages fall back to the
   system's fonts, as the font stacks say. */
export function circleCss() {
  const url = (face) => `../fonts/${face.file}`;
  if (!fontsInstalled()) return cssFor(orderedBuilt());
  return fontFaceCss(fontFaces(), url) + cssFor(orderedBuilt()) + codeFontCss(loadTokens(join(ROOT, 'tokens.json')).type.codeFonts, url) + mathCss(url);
}

/* A style sheet for some of the components: the tokens, the base and their styles, in catalogue order. A product
   that keeps its own rules for bare elements (the workbench) takes it with elements: false. */
export function cssFor(ids, { elements = true, foundation = true } = {}) {
  const wanted = new Set(ids);
  const parts = [];
  if (foundation) {
    parts.push(tokensCss(loadTokens(join(ROOT, 'tokens.json'))), read('foundation', 'vars.css'));
    if (elements) parts.push(read('foundation', 'elements.css'));
    parts.push(read('foundation', 'base.css'));
  }
  for (const id of orderedBuilt()) {
    if (!wanted.has(id)) continue;
    const c = loadComponent(id);
    if (c?.css) parts.push(`/* ── ${id} ── */\n${c.css}`);
  }
  return parts.join('\n');
}

/* The workbench's style sheet (dist/workbench.css). Its element defaults come first, in the reset layer, and the tokens,
   the base and its components follow in the design layer: the workbench declares `@layer reset, design;` before it
   imports the sheet, so a library part on one of those elements keeps its own look, and the workbench's own rules,
   unlayered, still win over both. Last come its components' skins (skin.css): how they draw a third-party widget the
   product puts inside them (Monaco's menus, xterm's screen). Those widgets' own rules are unlayered, so a skin is too,
   and wins by its selector, which starts from the component's class. The console's sheet has none of these. */
export function workbenchSheet(ids) {
  const wanted = new Set(ids);
  const skins = orderedBuilt().filter((id) => wanted.has(id)).map((id) => [id, read('components', id, 'skin.css')]).filter(([, css]) => css);
  const tail = skins.length ? `/* 第三方部件（Monaco、xterm）的样子：它们自己的样式不在层里，这几条也不在层里，放在最后，选择器都从组件库的类开始。 */\n${skins.map(([id, css]) => `/* ── ${id} ── */\n${css}`).join('\n')}` : '';
  return `/* Circle 组件库 · 工作台：元素默认样式在 reset 层；设定、共用小部件和组件样式在 design 层。 */\n@layer reset {\n${read('foundation', 'workbench-elements.css')}}\n@layer design {\n${cssFor(ids, { elements: false })}\n}\n${tail}`;
}

export function circleJs() {
  const parts = [read('foundation', 'base.js')];
  for (const id of orderedBuilt()) {
    const c = loadComponent(id);
    if (c?.js) parts.push(guard(id, c.js, 'CH'));
  }
  return parts.join('\n');
}

/* Gallery-only styles for laying out a component's examples (classes start with g-). */
export function demosCss() {
  const parts = [];
  for (const id of orderedBuilt()) {
    const c = loadComponent(id);
    if (c?.demoCss) parts.push(`/* ── ${id} ── */\n${c.demoCss}`);
  }
  return parts.join('\n');
}

/* Gallery-only behaviour for a component's examples: demo cycles, fake data, timers. */
export function demosJs() {
  const parts = [];
  for (const id of orderedBuilt()) {
    const c = loadComponent(id);
    if (c?.demoJs) parts.push(guard(id, c.demoJs, 'demo'));
  }
  return parts.join('\n');
}

function orderedBuilt() {
  const built = new Set(builtIds());
  const order = catalog().items.map((i) => i.id).filter((id) => built.has(id));
  for (const id of built) if (!order.includes(id)) order.push(id);
  return order;
}

/* ── Icons scripts ask for: one shared table, cached across pages ─────────── */
export function iconsJs() {
  const used = new Set([...GALLERY_ICONS, 'check', 'x', 'triangle-alert', 'loader-circle', 'circle-dashed', 'copy', 'search', 'skip-back', 'skip-forward', 'play', 'pause']);
  for (const id of builtIds()) { const c = loadComponent(id); for (const n of scriptIcons(c.js + c.demoJs)) used.add(n); }
  for (const f of catalog().showcase || []) for (const n of scriptIcons(read('showcase', `${f.id}.js`))) used.add(n);
  const table = {};
  for (const n of [...used].sort()) if (hasIcon(n)) table[n] = iconInner(n);
  return `window.__chIcons = ${JSON.stringify(table)};\n`;
}

/* ── Page shell ──────────────────────────────────────────────────────────── */
const GALLERY_ICONS = ['type', 'languages', 'search', 'sun', 'moon', 'monitor', 'rotate-ccw', 'smartphone', 'chevron-right', 'chevron-left', 'arrow-right', 'copy', 'check', 'command', 'sparkles', 'layers', 'menu', 'x', 'external-link', 'panel-left'];

function navHtml(current) {
  const cat = catalog();
  const built = new Set(builtIds());
  const item = (href, label, en, active, planned) =>
    `<a class="g-nav-item${planned ? ' is-planned' : ''}" href="${href}"${active ? ' aria-current="page"' : ''} data-search="${esc(label + ' ' + en)}"><span>${esc(label)}</span>${planned ? '<span class="g-nav-todo">待做</span>' : ''}</a>`;
  const groups = cat.groups.map((g) => {
    const open = g.items.some((it) => it.id === current);
    const n = g.items.filter((it) => built.has(it.id)).length;
    return `<details class="g-nav-group" data-group="${g.id}"${open ? ' open' : ''}><summary><span>${esc(g.name)}</span><span class="ch-time">${n}/${g.items.length}</span></summary><div class="g-nav-items">${g.items.map((it) => item(`${it.id}.html`, it.name, it.en, it.id === current, !built.has(it.id))).join('')}</div></details>`;
  }).join('');
  const found = cat.foundations.map((f) => item(`${f.id}.html`, f.name, f.en, f.id === current, false)).join('');
  return `<nav class="g-nav" aria-label="组件库">
  <a class="g-brand" href="index.html">{{logo circle 20}}<span class="g-word">circle</span><span class="g-sub">组件库</span></a>
  <label class="g-search"><span class="ch-visually-hidden">搜索组件</span>{{i search 14}}<input type="search" placeholder="搜索组件" autocomplete="off" data-g-search><kbd class="g-kbd" data-g-mod>⌘K</kbd></label>
  <div class="g-nav-scroll">
    <a class="g-nav-item g-nav-home" href="index.html"${current === 'index' ? ' aria-current="page"' : ''}><span>总览</span></a>
    <div class="g-nav-label">精选</div>
    <div class="g-nav-items">${(cat.showcase || []).map((f) => item(`${f.id}.html`, f.name, f.en, f.id === current, !existsSync(join(ROOT, 'showcase', `${f.id}.html`)))).join('')}</div>
    <div class="g-nav-label">基础</div>
    <div class="g-nav-items">${found}</div>
    <div class="g-nav-label">组件</div>
    ${groups}
  </div>
</nav>`;
}

function topbar(crumbs) {
  return `<header class="g-top">
  <nav class="g-crumbs" aria-label="位置">${crumbs.map((c, i) => (i < crumbs.length - 1 ? `<a href="${c[1]}">${esc(c[0])}</a><span aria-hidden="true">›</span>` : `<span aria-current="page">${esc(c[0])}</span>`)).join('')}</nav>
  <div class="g-top-tools">
    <div class="ch-seg ch-seg--sm" role="radiogroup" aria-label="主题" data-g-theme>
      <button type="button" role="radio" aria-checked="true" data-value="system" aria-label="跟随系统" interestfor="g-tip-system">{{i monitor 14}}</button>
      <button type="button" role="radio" aria-checked="false" data-value="light" aria-label="浅色" interestfor="g-tip-light">{{i sun 14}}</button>
      <button type="button" role="radio" aria-checked="false" data-value="dark" aria-label="深色" interestfor="g-tip-dark">{{i moon 14}}</button>
    </div>
    <div popover="hint" id="g-tip-system" class="ch-float g-hint">跟随系统</div>
    <div popover="hint" id="g-tip-light" class="ch-float g-hint">浅色</div>
    <div popover="hint" id="g-tip-dark" class="ch-float g-hint">深色</div>
    <label class="g-font" interestfor="g-tip-font">{{i type 14}}<select data-g-font aria-label="西文字体">
      <option value="system">IBM Plex</option><option value="os">系统字体（以前）</option><option value="inter">Inter · JetBrains Mono</option><option value="geist">Geist · Geist Mono</option><option value="source">Source Sans 3 · Code Pro</option>
    </select></label>
    <label class="g-font" interestfor="g-tip-cjk">{{i languages 14}}<select data-g-cjk aria-label="中文字体">
      <option value="system">IBM Plex SC</option><option value="os">苹方 / 雅黑（以前）</option><option value="noto">思源黑体</option>
    </select></label>
    <div popover="hint" id="g-tip-font" class="ch-float g-hint">西文与等宽字体：已定 IBM Plex，其余只为比较</div>
    <div popover="hint" id="g-tip-cjk" class="ch-float g-hint">中文字体：已定 IBM Plex Sans SC，其余只为比较</div>
    <button type="button" class="ch-btn ch-btn--ghost ch-btn--sm g-motion" aria-pressed="false" data-g-motion>{{i sparkles 14}}<span>减少动效</span></button>
  </div>
</header>`;
}

/* The fonts are IBM Plex (owner, 2026-12-09), served with the gallery. The other candidates stay for comparison,
   loaded only once chosen, from Google Fonts, but for their code faces, which the library ships (code-fonts.css); 'os' is the system's fonts the library used before. The choice is kept
   in this browser; html[data-font] and html[data-cjk] switch the stacks (gallery.css). */
const FONT_BOOT = `(()=>{const F=window.G_FONTS={os:[],inter:'Inter:wght@400;500;600',geist:'Geist:wght@400;500;600',source:'Source+Sans+3:wght@400;500;600',noto:'Noto+Sans+SC:wght@400;500;600'};const load=window.G_LOADFONT=(k)=>{if(!F[k]||document.getElementById('g-font-'+k+'-0'))return;[].concat(F[k]).forEach((u,i)=>{const l=document.createElement('link');l.id='g-font-'+k+'-'+i;l.rel='stylesheet';l.href=u.startsWith('https:')?u:'https://fonts.googleapis.com/css2?family='+u+'&display=swap';document.head.append(l);});};try{const r=document.documentElement,f=localStorage.getItem('ch-font'),c=localStorage.getItem('ch-cjk');if(f&&F[f]&&f!=='noto'){r.dataset.font=f;load(f);}if(c==='noto'||c==='os'){r.dataset.cjk=c;load(c);}}catch{}})();`;

function shell({ title, current, crumbs, body, bodyClass = '', extraIcons = [], extraHead = '' }) {
  const used = new Set([...GALLERY_ICONS, ...extraIcons]);
  const main = expand(`${navHtml(current)}<div class="g-main">${topbar(crumbs)}<main id="main" class="g-content ${bodyClass}">${body}</main></div>`, used);

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · Circle 组件库</title>
<meta name="claude:search" content="Circle 组件库：Circle 工作台与 circle-hub 控制台共用的一套界面组件、动效和完整的精选画面。每个组件都有可交互的示例、规则和键盘说明，可以切换深浅主题、重播动效。看起来像一个设计系统的文档站或组件目录。">
<script>(()=>{try{const t=localStorage.getItem('ch-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;if(localStorage.getItem('ch-motion')==='reduce')document.documentElement.dataset.motion='reduce';}catch{}})();</script>
<script>${FONT_BOOT}</script>
<link rel="stylesheet" href="assets/circle.css">
<link rel="stylesheet" href="assets/gallery.css">
<link rel="stylesheet" href="assets/demos.css">
<script src="assets/icons.js" defer></script>
<script src="assets/circle.js" defer></script>
<script src="assets/demos.js" defer></script>
<script src="assets/gallery.js" defer></script>
${extraHead}
</head>
<body>
<a class="g-skip" href="#main">跳到正文</a>
<div class="g-app">${main}</div>
</body>
</html>`;
}

/* ── Demo stages ─────────────────────────────────────────────────────────── */
const attrs = (s) => Object.fromEntries([...s.matchAll(/([a-z-]+)(?:="([^"]*)")?/g)].map((m) => [m[1], m[2] ?? '']));

export function demos(html) {
  return [...html.matchAll(/<demo\b([^>]*)>([\s\S]*?)<\/demo>/g)].map((m) => ({ ...attrs(m[1]), html: m[2].trim() }));
}

function stage(d, i, comp) {
  const layout = d.layout || 'row';
  const surface = d.surface || '1';
  const flags = [d.grid === 'none' ? 'no-grid' : '', d.pad === 'none' ? 'no-pad' : '', d.wide !== undefined ? 'is-wide' : ''].filter(Boolean).join(' ');
  const motion = (comp?.meta?.motion?.length ?? 0) > 0 || d.replay !== undefined;
  return `<section class="g-demo ${flags}" aria-labelledby="d${i}"${d.anchor ? ` id="${esc(d.anchor)}"` : ''}>
  <header class="g-demo-head">
    <div class="g-demo-title"><h2 id="d${i}">${esc(d.title || '示例')}</h2>${d.note ? `<p>${esc(d.note)}</p>` : ''}</div>
    <div class="g-demo-tools">
      <button type="button" class="ch-icon-btn ch-icon-btn--sm" aria-pressed="false" data-g-stage-theme="light" aria-label="在浅色下看" interestfor="g-st-l${i}">{{i sun 14}}</button>
      <div popover="hint" id="g-st-l${i}" class="ch-float g-hint">在浅色下看</div>
      <button type="button" class="ch-icon-btn ch-icon-btn--sm" aria-pressed="false" data-g-stage-theme="dark" aria-label="在深色下看" interestfor="g-st-d${i}">{{i moon 14}}</button>
      <div popover="hint" id="g-st-d${i}" class="ch-float g-hint">在深色下看</div>
      <button type="button" class="ch-icon-btn ch-icon-btn--sm" aria-pressed="false" data-g-narrow aria-label="窄屏 375 像素" interestfor="g-st-n${i}">{{i smartphone 14}}</button>
      <div popover="hint" id="g-st-n${i}" class="ch-float g-hint">窄屏 375 像素</div>
      ${motion ? `<button type="button" class="ch-icon-btn ch-icon-btn--sm" data-g-replay aria-label="重播动效" interestfor="g-st-r${i}">{{i rotate-ccw 14}}</button><div popover="hint" id="g-st-r${i}" class="ch-float g-hint">重播动效</div>` : ''}
    </div>
  </header>
  <div class="g-stage" data-layout="${layout}" data-surface="${surface}"${d.height ? ` data-vars="--stage-h:${d.height}px"` : ''}>
    <div class="g-stage-inner">${d.html}</div>
  </div>
</section>`;
}

/* ── Pages ───────────────────────────────────────────────────────────────── */
export function componentPage(id) {
  const cat = catalog();
  const entry = cat.items.find((i) => i.id === id);
  const c = loadComponent(id);
  if (!entry && !c) return null;
  const meta = c?.meta || {};
  const group = entry?.group;
  const name = meta.name || entry?.name || id;
  const en = meta.en || entry?.en || '';
  const products = (meta.products || entry?.products || '').split('').map((p) => PRODUCTS[p]).filter(Boolean);
  const list = cat.items;
  const idx = list.findIndex((i) => i.id === id);
  const prev = list[idx - 1], next = list[idx + 1];
  const MOTION = motionNames();
  let body;
  if (!c) {
    body = `<div class="g-planned"><p class="g-eyebrow">待做</p><p>${esc(entry.brief)}</p></div>`;
  } else {
    const ds = demos(c.demo);
    const classes = (meta.classes || []).map((k) => `<code>.${esc(k)}</code>`).join(' ');
    body = `
${c.errors.length ? `<p class="g-error">${c.errors.map(esc).join('<br>')}</p>` : ''}
<div class="g-demos">${ds.map((d, i) => stage(d, i, c)).join('')}</div>
<div class="g-doc">
  ${meta.rules?.length ? `<section class="g-doc-sec"><h2>规则</h2><ul>${meta.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></section>` : ''}
  ${meta.a11y?.length ? `<section class="g-doc-sec"><h2>键盘与读屏</h2><ul>${meta.a11y.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></section>` : ''}
  ${meta.states?.length ? `<section class="g-doc-sec"><h2>状态</h2><dl class="g-states">${meta.states.map((s) => `<dt>${esc(s[0])}</dt><dd>${esc(s[1])}</dd>`).join('')}</dl></section>` : ''}
  ${classes ? `<section class="g-doc-sec"><h2>类名</h2><p class="g-classes">${classes}</p></section>` : ''}
</div>`;
  }
  const head = `<header class="g-head">
  <div class="g-head-main">
    <h1 class="g-title">${esc(name)}<span class="g-en">${esc(en)}</span></h1>
    <p class="g-summary">${esc(meta.summary || entry?.brief || '')}</p>
  </div>
  <dl class="g-facts">
    <div><dt>用在</dt><dd>${products.map((p) => `<span class="g-tag">${p}</span>`).join(' ') || '—'}</dd></div>
    ${meta.motion?.length ? `<div><dt>动效</dt><dd>${meta.motion.map((m) => `<a href="motion.html#${m}">${esc(MOTION[m] || m)}</a>`).join('、')}</dd></div>` : ''}
  </dl>
</header>`;
  const pager = `<nav class="g-pager" aria-label="上一个与下一个">
  ${prev ? `<a href="${prev.id}.html" rel="prev"><small>上一个</small><span>{{i chevron-left 14}}${esc(prev.name)}</span></a>` : '<span></span>'}
  ${next ? `<a href="${next.id}.html" rel="next"><small>下一个</small><span>${esc(next.name)}{{i chevron-right 14}}</span></a>` : '<span></span>'}
</nav>`;
  return shell({
    title: name,
    current: id,
    crumbs: [['组件库', 'index.html'], [group?.name || '组件', `index.html#${group?.id || ''}`], [name]],
    body: head + body + pager,
  });
}

export function motionNames() {
  return { rise: '浮现', pop: '弹出', swap: '模糊切换', fade: '淡入替换', out: '退出', glide: '滑移', slide: '滑入', expand: '展开', reorder: '重排', page: '页面切换', press: '按下', count: '数字滚动', grow: '生长', line: '画线', flash: '高亮', blip: '跳变', draw: '描线', pulse: '脉冲', sheen: '扫光', caret: '光标', progress: '进度', sweep: '渐变扫过', beam: '流光', ring: '色环', orbit: '轨道', drape: '色绸', floor: '光底' };
}

export function indexPage() {
  const cat = catalog();
  const built = new Set(builtIds());
  const total = cat.items.length;
  const done = cat.items.filter((i) => built.has(i.id)).length;
  const groups = cat.groups.map((g) => `
<section class="g-group" id="${g.id}" aria-labelledby="h-${g.id}">
  <header class="g-group-head"><h2 id="h-${g.id}">${esc(g.name)}<span class="g-en">${esc(g.en)}</span></h2><span class="ch-time">${g.items.filter((i) => built.has(i.id)).length} / ${g.items.length}</span></header>
  <div class="g-cards">${g.items.map((it) => card(it, built.has(it.id))).join('')}</div>
</section>`).join('');
  const found = cat.foundations.map((f) => `<a class="g-found" href="${f.id}.html"><span>${esc(f.name)}</span><small>${esc(f.en)}</small></a>`).join('');
  const body = `
<header class="g-hero ch-drape" data-drape="circle" data-seed="13">
  <div class="ch-drape-scrim"></div>
  <div class="g-hero-inner">
    <p class="g-eyebrow">石墨 · Circle 工作台与 circle-hub 控制台共用</p>
    <h1 class="g-hero-title"><span class="ch-gtext ch-gtext--flow">Circle</span> 组件库</h1>
    <p class="g-hero-sub">给“智能体正在工作”的界面用的一套组件与动效：会话、工具调用、验证、分享、实时总览。每个都能点开看、能互动。</p>
    <dl class="g-hero-stats">
      <div><dt>组件</dt><dd><span data-roll="${done}" data-roll-format="raw">${done}</span><small> / ${total}</small></dd></div>
      <div><dt>精选画面</dt><dd><span data-roll="${(cat.showcase || []).length}" data-roll-format="raw">${(cat.showcase || []).length}</span></dd></div>
      <div><dt>动效</dt><dd><span data-roll="${Object.keys(motionNames()).length}" data-roll-format="raw">${Object.keys(motionNames()).length}</span></dd></div>
      <div><dt>分类</dt><dd><span data-roll="${cat.groups.length}" data-roll-format="raw">${cat.groups.length}</span></dd></div>
    </dl>
    <div class="g-hero-actions"><a class="ch-btn ch-btn--primary" href="${(cat.showcase || [])[0]?.id || 'motion'}.html">{{i play 14}}看精选画面</a><a class="ch-btn ch-btn--secondary g-hero-ghost" href="motion.html">{{i sparkles 14}}动效</a></div>
  </div>
</header>
<section class="g-group" aria-labelledby="h-show"><header class="g-group-head"><h2 id="h-show">精选<span class="g-en">Screens in motion</span></h2></header><div class="g-shows">${(cat.showcase || []).map((f) => {
    const shot = read('showcase', `${f.id}.html`).replace(/\sdata-(fit|scene)\b/g, '').replace(/\sid="[^"]*"/g, '').replace(/<a\b/g, '<span').replace(/<\/a>/g, '</span>');
    return `<a class="g-showcard" href="${f.id}.html"><div class="g-showcard-shot" inert>${shot || '<span class="g-card-todo">待做</span>'}</div><div class="g-showcard-text"><span class="g-eyebrow">${f.product === 'w' ? '工作台' : f.product === 'c' ? '控制台' : '工作台 · 控制台'}</span><strong>${esc(f.name)}</strong><p>${esc(f.summary)}</p></div></a>`;
  }).join('')}</div></section>
<section class="g-group" aria-labelledby="h-found"><header class="g-group-head"><h2 id="h-found">基础<span class="g-en">Foundations</span></h2></header><div class="g-founds">${found}</div></section>
${groups}`;
  return shell({ title: '总览', current: 'index', crumbs: [['组件库']], body, bodyClass: 'is-index', extraHead: '<link rel="stylesheet" href="assets/showcase.css">' });
}

function card(it, isBuilt) {
  const c = isBuilt ? loadComponent(it.id) : null;
  let preview = '';
  if (c) preview = (c.card || (demos(c.demo)[0]?.html ?? '')).replace(/<a\b/g, '<span').replace(/<\/a>/g, '</span>');
  const products = it.products.split('').map((p) => PRODUCTS[p]).join(' · ');
  const summary = c?.meta?.summary || it.brief || '';
  return `<a class="g-card${isBuilt ? '' : ' is-planned'}" href="${it.id}.html" data-search="${esc(it.name + ' ' + it.en)}">
  <div class="g-card-preview" inert>${preview || `<span class="g-card-todo">待做</span>`}</div>
  <div class="g-card-foot"><div class="g-card-line"><span class="g-card-name">${esc(it.name)}</span><span class="g-card-en">${esc(it.en)}</span><span class="g-card-where">${products}</span></div><p class="g-card-desc">${esc(summary)}</p></div>
</a>`;
}

/* Foundation pages are HTML fragments in pages/<id>.html; they may use <demo> stages and the {{…}} helpers,
   plus page-specific generators in pages.mjs. */
export async function foundationPage(id) {
  const cat = catalog();
  const f = cat.foundations.find((x) => x.id === id);
  if (!f) return null;
  let html = read('pages', `${id}.html`);
  const gen = await import(`${join(ROOT, 'lib', 'pages.mjs')}?v=${Date.now()}`).catch((e) => ({ error: e }));
  if (gen.error) html = `<p class="g-error">${esc(gen.error.message)}</p>` + html;
  else html = html.replace(/\{\{gen ([a-zA-Z-]+)\}\}/g, (_, name) => (gen[name] ? gen[name]() : `<p class="g-error">没有生成器 ${name}</p>`));
  const ds = demos(html);
  let i = 0;
  html = html.replace(/<demo\b[^>]*>[\s\S]*?<\/demo>/g, () => stage(ds[i], 100 + i++, { meta: { motion: ['x'] } }));
  const head = `<header class="g-head"><div class="g-head-main"><h1 class="g-title">${esc(f.name)}<span class="g-en">${esc(f.en)}</span></h1></div></header>`;
  const extraHead = '<link rel="stylesheet" href="assets/pages.css">\n<script src="assets/pages.js" defer></script>';
  return shell({ title: f.name, current: id, crumbs: [['组件库', 'index.html'], ['基础', 'index.html#h-found'], [f.name]], body: head + `<div class="g-foundation" data-page="${id}">${html}</div>`, extraHead, extraIcons: ['check', 'x', 'triangle-alert', 'loader-circle', 'circle-dashed', 'copy', 'search'] });
}


/* Showcase pages: showcase/<id>.html holds the window and its scene; showcase/<id>.js lists the steps. */
export function showcasePage(id) {
  const cat = catalog();
  const f = (cat.showcase || []).find((x) => x.id === id);
  if (!f) return null;
  const scene = read('showcase', `${id}.html`);
  const owners = new Map();
  for (const cid of builtIds()) for (const k of loadComponent(cid).meta?.classes || []) owners.set(k, cid);
  const used = new Set();
  const tokens = new Set();
  for (const m of scene.matchAll(/class="([^"]+)"/g)) for (const cls of m[1].split(/\s+/)) tokens.add(cls);
  for (const m of read('showcase', `${id}.js`).matchAll(/\bch-[a-z][a-z0-9-]*/g)) tokens.add(m[0]);
  for (const cls of tokens) for (const [block, cid] of owners) if (cls === block || cls.startsWith(block + '-') || cls.startsWith(block + '--')) used.add(cid);
  const names = Object.fromEntries(cat.items.map((i) => [i.id, i.name]));
  const usedLinks = [...used].filter((x) => names[x]).map((x) => `<a href="${x}.html">${esc(names[x])}</a>`).join('、');
  const head = `<header class="g-head"><div class="g-head-main"><h1 class="g-title">${esc(f.name)}<span class="g-en">${esc(f.en)}</span></h1><p class="g-summary">${esc(f.summary)}</p></div>
  <dl class="g-facts"><div><dt>用在</dt><dd>${f.product.split('').map((p) => `<span class="g-tag">${PRODUCTS[p]}</span>`).join(' ')}</dd></div></dl></header>`;
  const body = scene ? `<section class="g-show" data-show>
  <div class="g-show-main">
    <div class="g-show-frame-wrap">${scene}</div>
    <div class="g-scene-bar">
      <button type="button" class="ch-icon-btn" data-scene-prev aria-label="上一步">{{i skip-back 16}}</button>
      <button type="button" class="ch-btn ch-btn--secondary ch-btn--sm" data-scene-play aria-pressed="false"><svg data-icon-play class="ch-i" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">${iconInner('play')}</svg><svg data-icon-pause class="ch-i" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" hidden>${iconInner('pause')}</svg><span>播放</span></button>
      <button type="button" class="ch-icon-btn" data-scene-next aria-label="下一步">{{i skip-forward 16}}</button>
      <button type="button" class="ch-icon-btn" data-scene-replay aria-label="从头播放">{{i rotate-ccw 16}}</button>
      <div class="g-scene-meter" data-scene-meter></div>
      <span class="ch-time" data-scene-count></span>
    </div>
    ${usedLinks ? `<p class="g-note">用到的组件：${usedLinks}</p>` : ''}
  </div>
  <aside class="g-show-side"><h2>步骤 · 点一步跳过去</h2><ol class="g-steps" data-scene-steps></ol></aside>
</section>` : `<div class="g-planned"><p class="g-eyebrow">待做</p><p>${esc(f.summary)}</p></div>`;
  const ownCss = existsSync(join(ROOT, 'showcase', `${id}.css`)) ? `\n<link rel="stylesheet" href="assets/${id}.css">` : '';
  const extraHead = `<link rel="stylesheet" href="assets/showcase.css">${ownCss}\n<script type="application/json" id="g-motion-names">${JSON.stringify(motionNames())}</script>\n<script src="assets/showcase.js" defer></script>${existsSync(join(ROOT, 'showcase', `${id}.js`)) ? `\n<script src="assets/${id}.js" defer></script>` : ''}`;
  const extraIcons = [...scriptIcons(read('showcase', `${id}.js`)), 'skip-back', 'skip-forward', 'play', 'pause'];
  return shell({ title: f.name, current: id, crumbs: [['组件库', 'index.html'], ['精选', 'index.html#h-show'], [f.name]], body: head + body, extraHead, bodyClass: 'is-show', extraIcons });
}
