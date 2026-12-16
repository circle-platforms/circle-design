// Checks every component against the library's rules. node lint.mjs [id ...]
import { catalog, builtIds, loadComponent, demos, scriptIcons, syntaxError, loadCases, hasCase } from './lib/render.mjs';
import { hasIcon } from './lib/icons.mjs';
import { readFileSync, existsSync } from 'node:fs';

// The components each product takes (products/*.json): rules that hold only where a product loads the styles.
const productList = (p) => new Set(JSON.parse(readFileSync(new URL(`./products/${p}.json`, import.meta.url), 'utf8')).components);
const forConsole = productList('console');

const cat = catalog();
await loadCases();
const known = new Map(cat.items.map((i) => [i.id, i]));
const only = process.argv.slice(2);
const ids = only.length ? only : builtIds();
const SHARED = new Set(['ch-gradtext', 'ch-m-rise', 'ch-m-pop', 'ch-m-swap', 'ch-m-emph', 'ch-m-grow-y', 'ch-m-grow-x', 'ch-m-drawline', 'ch-m-fade', 'ch-m-flash', 'ch-m-stagger', 'ch-m-sheen', 'ch-m-pulse', 'ch-m-blip', 'ch-m-draw', 'ch-i', 'ch-meta', 'ch-mono', 'ch-num', 'ch-time', 'ch-visually-hidden', 'ch-dot', 'ch-dot--pass', 'ch-dot--fail', 'ch-dot--warn', 'ch-dot--info', 'ch-dot--pending', 'ch-float', 'ch-logo', 'ch-hubmark', 'ch-spinning', 'ch-replaying', 'area-knowledge', 'area-workflow', 'area-task', 'area-alert']);
const MOTION = new Set(['rise', 'pop', 'swap', 'fade', 'out', 'glide', 'slide', 'expand', 'reorder', 'page', 'press', 'count', 'grow', 'line', 'flash', 'blip', 'draw', 'pulse', 'sheen', 'caret', 'progress', 'sweep', 'beam', 'ring', 'orbit', 'drape', 'floor']);
const BANNED = [['共享给我的', '与我共享'], ['出处', '来源'], ['依据', '来源'], ['可见范围', '分享'], ['授权', '分享'], ['提交共享', '分享到团队'], ['添加条目', '新建'], ['已核验', '已验证'], ['未核验', '待验证'], ['修订引文', '更新了来源'], ['目录', '文件夹'], ['种类', '类型'], ['继承自上级', '同文件夹设置'], ['暂无数据', '说清楚这里会出现什么'], ['等待你', '等待处理'], ['你的', '我的 / 不写主语'], ['请稍候', '等待××中 / 正在××'], ['加载中...', '正在××']];

// A component's skin (skin.css) is how it draws a third-party widget a product puts inside it, whose own rules are
// unlayered: the workbench's sheet ends with the skins, outside its layers, so they can win. Each selector starts from
// one of the component's own classes; the only other classes a skin may name are the widgets' own, listed here one by
// one with what they are. A name not listed is an error, and style.css never takes these.
const THIRD_PARTY = new Map([
  ['shadow-root-host', "Monaco: the element whose shadow root holds the editor's context menu"],
  ['suggest-widget', "Monaco: the editor's suggest list"],
  ['xterm', 'xterm: the terminal'],
  ['xterm-helper-textarea', 'xterm: the textarea that takes the keyboard'],
  ['xterm-viewport', 'xterm: the scrolling viewport behind the rows'],
]);

const owner = new Map();
const report = [];
for (const id of builtIds()) for (const k of loadComponent(id).meta?.classes || []) {
  if (owner.has(k) && owner.get(k) !== id) report.push([id, 'error', `类名 ${k} 已归 ${owner.get(k)}`]);
  owner.set(k, id);
}
const ownerOf = (cls) => {
  if (SHARED.has(cls)) return '*';
  for (const [block, id] of owner) if (cls === block || cls.startsWith(block + '-') || cls.startsWith(block + '--')) return id;
  return null;
};

// Another component's class may be composed with, never redrawn (CONVENTIONS.md, 类名). A rule redraws it when the class is
// in the element the rule styles (its selector's last compound, outside :not() and :has()) and the rule sets more than
// where that element sits in its parent: a class in the context (".ch-card:has(…) .ch-figure-…", ".ch-icon-btn > .ch-count"
// written by count) or only placed (".ch-setting > .ch-switch { flex: 1 }") is composition.
const PLACEMENT = /^(?:flex|flex-grow|flex-shrink|flex-basis|order|align-self|justify-self|place-self|grid-area|grid-column(?:-start|-end)?|grid-row(?:-start|-end)?|margin(?:-[a-z-]+)?|position|inset(?:-[a-z-]+)?|top|right|bottom|left|min-width|max-width)$/;
function styleRules(css) {
  const rules = [];
  const walk = (text) => {
    let i = 0;
    while (i < text.length) {
      const open = text.indexOf('{', i);
      if (open < 0) break;
      const prelude = text.slice(i, open).trim();
      let depth = 1, j = open + 1;
      for (; j < text.length && depth; j++) depth += text[j] === '{' ? 1 : text[j] === '}' ? -1 : 0;
      const body = text.slice(open + 1, j - 1);
      if (/^@(?:media|container|supports|layer|scope)\b/.test(prelude)) walk(body);
      else if (!prelude.startsWith('@')) rules.push([prelude, body]);
      i = j;
    }
  };
  walk(css);
  return rules;
}
const topLevel = (text, sep) => {
  const parts = [];
  let depth = 0, from = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    else if (!depth && sep.test(ch)) { parts.push(text.slice(from, i)); from = i + 1; }
  }
  parts.push(text.slice(from));
  return parts;
};
function restyled(css, id) {
  const found = new Map();
  for (const [prelude, body] of styleRules(css)) {
    const props = body.split(';').map((d) => d.split(':')[0].trim().toLowerCase()).filter(Boolean);
    if (props.every((prop) => PLACEMENT.test(prop))) continue;
    for (const selector of topLevel(prelude, /,/)) {
      const subject = topLevel(selector.trim(), /[\s>+~]/).filter((x) => x.trim()).pop() ?? '';
      const drawn = subject.replace(/:(?:not|has)\((?:[^()]|\([^()]*\))*\)/g, '').replace(/\[[^\]]*\]/g, '');
      for (const [, cls] of drawn.matchAll(/\.(-?[a-z][a-z0-9_-]*)/g)) {
        if (/^(is|has)-/.test(cls)) continue;
        const o = ownerOf(cls);
        if (o !== null && o !== id && o !== '*') found.set(cls, o);
      }
    }
  }
  return found;
}

// The foundation's own classes (the element rules' ch-running-text, ch-nowrap…) never take a component's name: a product
// that loads both would get the component's look where it asked for the foundation's rule (0.18.1's ch-flow was the
// workflow card's block). The running text's spacing names two of the list row's forms on purpose, to space them too.
// A class inside :not() is one a rule leaves alone, never one it draws: the workbench's element defaults leave the
// library's own fields to their own focus ring that way.
const FOUNDATION_REFERS = new Set(['ch-list--lines', 'ch-list--plain']);
for (const f of ['base.css', 'elements.css', 'vars.css', 'workbench-elements.css']) {
  const css = readFileSync(new URL(`./foundation/${f}`, import.meta.url), 'utf8').replace(/url\([^)]*\)/g, 'url()').replace(/\/\*[\s\S]*?\*\//g, '').replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '');
  for (const cls of new Set([...css.matchAll(/\.(-?[a-z][a-z0-9_-]*)/g)].map((x) => x[1]))) {
    if (FOUNDATION_REFERS.has(cls)) continue;
    const o = ownerOf(cls);
    if (o && o !== '*') report.push(['foundation', 'error', `foundation/${f} 定义的类 .${cls} 是组件 ${o} 的名字（改名）`]);
  }
}

for (const id of ids) {
  const c = loadComponent(id);
  const add = (level, msg) => report.push([id, level, msg]);
  if (!c) { add('error', '没有 meta.json'); continue; }
  for (const e of c.errors) add('error', e);
  const m = c.meta;
  if (!known.has(id)) add('error', '不在 catalog.json 里');
  for (const f of ['name', 'en', 'group', 'products', 'summary', 'classes', 'rules']) if (!m[f] || (Array.isArray(m[f]) && !m[f].length)) add('error', `meta.${f} 缺失`);
  if (known.has(id) && m.group !== known.get(id).group.id) add('error', `meta.group 应为 ${known.get(id).group.id}`);
  for (const mo of m.motion || []) if (!MOTION.has(mo)) add('error', `未知动效 ${mo}`);
  if (!demos(c.demo).length) add('error', 'demo.html 没有 <demo> 段');

  // Every class a stylesheet defines belongs to this component or to the shared base.
  const cssNoUrls = c.css.replace(/url\([^)]*\)/g, 'url()').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const cls of new Set([...cssNoUrls.matchAll(/\.(-?[a-z][a-z0-9_-]*)/g)].map((x) => x[1]))) {
    if (/^(is|has)-/.test(cls)) continue;
    if (ownerOf(cls) === null) add('error', `style.css 定义了未登记的类 .${cls}（写进 meta.classes 或改名）`);
  }
  for (const [cls, o] of restyled(cssNoUrls, id)) add('warn', `style.css 改了别的组件的类 .${cls}（${o}）`);
  const demoSelectors = c.demoCss.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{[^{}]*\}/g, ',').split(',').map((x) => x.trim()).filter((x) => x && !x.startsWith('@') && !/^(from|to|\d+%)$/.test(x));
  for (const sel of new Set(demoSelectors)) if (/\.[a-z]/.test(sel) && !/\.g-/.test(sel)) add('error', `demo.css 的选择器要落在 g- 类上：${sel}`);
  const skin = c.skin.replace(/\/\*[\s\S]*?\*\//g, '');
  if (/@/.test(skin)) add('error', 'skin.css 只写规则，不写 @media 这类块');
  for (const sel of new Set(skin.replace(/\{[^{}]*\}/g, ',').split(',').map((x) => x.trim()).filter(Boolean))) {
    const first = sel.split(/\s*[\s>+~]\s*/)[0];
    if (![...first.matchAll(/\.(-?[a-z][a-z0-9_-]*)/g)].some((x) => ownerOf(x[1]) === id)) add('error', `skin.css 的选择器要从本组件的类开始：${sel}`);
    for (const [, cls] of sel.matchAll(/\.(-?[a-z][a-z0-9_-]*)/g)) if (ownerOf(cls) !== id && !THIRD_PARTY.has(cls)) add('error', `skin.css 用了 .${cls}：只能是本组件的类，或 lint.mjs 的第三方名单里的类`);
  }

  for (const [f, code] of [['script.js', c.js], ['demo.js', c.demoJs]]) { const e = code && syntaxError(code); if (e) add('error', `${f} 语法错误：${e}`); }
  if (demos(c.demo).some((d) => d.html.includes('<demo')) || (c.demo.match(/<demo\b/g) || []).length !== (c.demo.match(/<\/demo>/g) || []).length) add('error', 'demo 段不能嵌套，开闭要成对');

  // Tokens, not literals, in the skin as in the style sheet.
  const css = (c.css + '\n' + c.skin).replace(/\/\*[\s\S]*?\*\//g, '');
  for (const lit of css.match(/#[0-9a-fA-F]{3,8}\b|\brgba?\([^)]*\)|\bhsla?\([^)]*\)/g) || []) add('warn', `写死的颜色 ${lit}（用设定名）`);
  for (const d of css.match(/(?:transition|animation)[^;{}]*?\b(?!0m?s\b)\d+(?:\.\d+)?m?s\b/g) || []) add('warn', `写死的时长：${d.trim().slice(0, 80)}（用 --dur-*）`);
  if (/font-weight:\s*(700|800|900|bold)|\b(700|800|900)\s+\d+px/.test(css)) add('error', '字重超过 600');
  if (/@media\s*\(prefers-reduced-motion/.test(css)) add('warn', '组件里不必判断减少动效：时长变量会自动归零');
  // Type follows the base size (--type-base): every pixel size in a font declaration moves with --type-shift. One size
  // is fixed, and only here: a field's 16 px in a window as narrow as a phone's or on a touch screen, where a phone's
  // browser zooms the page in on a field whose text is smaller, whatever the base size.
  const zoomSafe = css.replace(/@media[^{]*\((?:max-width:\s*760px|pointer:\s*coarse)\)[^{]*\{(?:[^{}]|\{[^{}]*\})*\}/g, (block) => block.replace(/font-size:\s*16px/g, ''));
  for (const d of zoomSafe.match(/\bfont(?:-size)?:[^;{}]*/g) || []) {
    const bare = d.replace(/calc\([^)]*var\(--type-shift\)\)/g, '');
    if (/\b[\d.]+px\b/.test(bare)) add('error', `写死的字号：${d.trim().slice(0, 70)}（写成 calc(13px + var(--type-shift)) 或用 --t-*）`);
  }
  // The console's Content-Security-Policy allows images from its own origin only (img-src 'self').
  if (forConsole.has(id) && /url\(\s*["']?data:/.test(c.css)) add('error', 'style.css 里有 data: 图片：控制台用这个组件，它的内容安全策略会挡住');
  // Markup functions take every word from the caller: no wording in markup.ts.
  const markupFile = new URL(`./components/${id}/markup.ts`, import.meta.url);
  if (existsSync(markupFile)) {
    const code = readFileSync(markupFile, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    if (/[一-鿿]/.test(code)) add('error', 'markup.ts 里写了中文：标记函数的文字都由调用方传入');
  }

  // Markup: no style attributes, icons exist, wording.
  const html = c.demo + c.card;
  if (/\sstyle="/.test(html)) add('error', 'HTML 里有 style 属性（控制台的内容安全策略会拒绝；用类或 data-vars）');
  for (const [, name] of html.matchAll(/\{\{i ([a-z0-9-]+)/g)) if (!hasIcon(name)) add('error', `没有这个图标：${name}`);
  for (const [, key] of html.matchAll(/\{\{case ([a-z0-9-]+\/[a-z0-9-]+)\}\}/g)) if (!hasCase(key)) add('error', `没有这个示例：${key}（components/${key.split('/')[0]}/demos.ts）`);
  for (const name of scriptIcons(c.js + c.demoJs)) if (!hasIcon(name)) add('error', `脚本声明的图标不存在：${name}`);
  for (const name of new Set([...(c.js + c.demoJs).matchAll(/CH\.icon\('([a-z0-9-]+)'/g)].map((x) => x[1]))) if (!scriptIcons(c.js + c.demoJs).has(name)) add('error', `脚本用了 CH.icon('${name}') 但没在 /* icons: */ 里声明`);
  const text = html.replace(/<[^>]+>/g, ' ') + JSON.stringify(m);
  // 依据等级 is the Hub's name for a claim's grade of evidence (the console's 性质与依据等级), a field's name, not a word for a source.
  const worded = text.replaceAll('依据等级', '');
  for (const [bad, good] of BANNED) if (worded.includes(bad)) add('warn', `用词“${bad}”→“${good}”`);
  // A Chinese date takes no spaces (“12月7日”, “2026年12月”): its numbers are not words. Which date format a page uses is the
  // wording page's question, recorded in pages/changes.html, not this check's.
  const DATE = /\d{4}年|\d{1,2}月(?:\d{1,2}日)?|\d{1,2}日/g;
  if (/[一-鿿][A-Za-z0-9]|[A-Za-z0-9][一-鿿]/.test(html.replace(/<[^>]+>|\{\{[^}]+\}\}|&[a-z]+;/g, ' ').replace(/[A-Za-z0-9]+\.[A-Za-z]+/g, '').replace(DATE, ' '))) {
    const sample = html.replace(/<[^>]+>|\{\{[^}]+\}\}/g, ' ').replace(DATE, ' ').match(/.{0,6}(?:[一-鿿][A-Za-z0-9]|[A-Za-z0-9][一-鿿]).{0,6}/);
    add('warn', `中文与英文或数字之间少空格：“${sample?.[0]?.trim()}”`);
  }
  if (!c.card) add('info', '没有 card.html，目录里用第一个示例');
}

const order = { error: 0, warn: 1, info: 2 };
report.sort((a, b) => order[a[1]] - order[b[1]] || a[0].localeCompare(b[0]));
for (const [id, level, msg] of report) console.log(`${level === 'error' ? '✖' : level === 'warn' ? '!' : '·'} ${id.padEnd(18)} ${msg}`);
const errors = report.filter((r) => r[1] === 'error').length;
console.log(`\n${ids.length} 个组件 · ${errors} 个错误 · ${report.filter((r) => r[1] === 'warn').length} 个提醒`);
process.exit(errors ? 1 : 0);
