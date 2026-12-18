// Loads every page headless at several widths and both themes; reports script errors, missing icons, overflow, and
// what lib/audit.ts finds on the page (#12): the library's pages are the first to keep the rules products are held to.
// node check.mjs [id ...]
import { catalog, builtIds } from './lib/render.mjs';
import { auditPage, finishAnimations } from './lib/audit.ts';
import { conformance } from './lib/conformance.mjs';

// Playwright is optional: the installed package, or a path in CH_PLAYWRIGHT; CH_CHROMIUM picks a browser binary.
const { chromium } = await import(process.env.CH_PLAYWRIGHT || 'playwright').catch(() => {
  console.error('需要 Playwright：npm i -D playwright（或把 CH_PLAYWRIGHT 设为它的 index.mjs 路径）');
  process.exit(2);
});
const BASE = process.env.CH_BASE || 'http://127.0.0.1:8791';
const cat = catalog();
const rules = conformance();
// What lib/audit.ts finds on the library's own pages that is known, and why. A known finding fails nothing; one that no
// longer appears fails the run, so the list only shrinks. The showcase scenes are composed pictures, not layouts.
const KNOWN = [
  { page: 'code-block', rule: 'cut-off', at: 'figure.ch-code > pre.ch-code-body', why: 'is-clipped shows the first lines on purpose, above the button that shows the rest' },
  { page: 'context-menu', rule: 'text-overflow', at: 'button.g-context-menu-tab-main', why: "the example's tab row is narrower than its tabs at 375px" },
  { page: 'split-pane', rule: 'cut-off', at: 'div.g-split-row.g-split-frame', why: "the example's fixed frame is wider than a 375px window" },
  { page: 'show-hub', rule: 'overlap', at: 'a.ch-card-row', why: "the scene's note sits over the card's last row" },
  { page: 'show-hub', rule: 'cut-off', at: 'main.ch-app-pane', why: 'the scene crops the window it shows at 960px' },
  { page: 'show-cmdk', rule: 'overlap', at: 'a.ch-card-row', why: "the scene's note sits over the card's last row" },
  { page: 'show-cmdk', rule: 'cut-off', at: 'main.ch-app-pane', why: 'the scene crops the window it shows at 960px' },
  { page: 'show-sessions', rule: 'overlap', at: 'a.ch-session.ch-session--hub', why: "the scene's player bar sits over the list's last row" },
];
const knownSeen = new Set();
const only = process.argv.slice(2);
const built = new Set(builtIds());
const pages = only.length ? only : ['index', ...(cat.showcase || []).map((f) => f.id), ...cat.foundations.map((f) => f.id), ...cat.items.map((i) => i.id).filter((id) => built.has(id))];
const combos = [[1280, 'dark'], [1280, 'light'], [960, 'dark'], [375, 'dark']];

const browser = await chromium.launch(process.env.CH_CHROMIUM ? { executablePath: process.env.CH_CHROMIUM } : {});
const problems = [];
const queue = pages.flatMap((p) => combos.map((c) => [p, ...c]));
let done = 0;

async function run([id, width, theme]) {
  const ctx = await browser.newContext({ viewport: { width, height: 860 }, colorScheme: theme });
  // CH_TYPE_BASE=17px checks the pages at another base text size, as the workbench's text-size setting sets it.
  await ctx.addInitScript(([t, base]) => { try { localStorage.setItem('ch-theme', t); } catch {} if (!base) return; const set = () => { const el = document.documentElement; if (el) el.style.setProperty('--type-base', base); return el; }; if (!set()) new MutationObserver((_, o) => { if (set()) o.disconnect(); }).observe(document, { childList: true }); }, [theme, process.env.CH_TYPE_BASE || '']);
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(String(e.message || e)));
  try {
    await page.goto(`${BASE}/${id}.html`, { waitUntil: 'load', timeout: 20000 });
    await page.waitForTimeout(350);
    const r = await page.evaluate(() => {
      const out = { pageOverflow: document.documentElement.scrollWidth - innerWidth, missing: document.querySelectorAll('.g-missing').length, stages: [] };
      const clipped = (el, stop) => { for (let n = el.parentElement; n && n !== stop; n = n.parentElement) { const cs = getComputedStyle(n); if (/(auto|scroll|hidden|clip)/.test(cs.overflowX)) return true; } return false; };
      for (const inner of document.querySelectorAll('.g-stage-inner, .g-card-preview')) {
        const box = inner.getBoundingClientRect();
        for (const el of inner.querySelectorAll('*')) {
          if (el.closest('[popover], dialog')) continue;
          const b = el.getBoundingClientRect();
          if (!b.width || !b.height) continue;
          if ((b.right > box.right + 1 || b.left < box.left - 1) && !clipped(el, inner)) {
            const where = inner.classList.contains('g-card-preview') ? 'card' : (inner.closest('.g-demo')?.querySelector('h2')?.textContent || 'demo');
            out.stages.push(`${where}: ${(el.className?.baseVal ?? el.className) || el.tagName} +${Math.round(Math.max(b.right - box.right, box.left - b.left))}px`);
            break;
          }
        }
      }
      return out;
    });
    // The gallery's own frame and examples are drawn with g-* classes (CONVENTIONS.md: demo.css)
    await page.evaluate(finishAnimations);
    // The catalogue's cards show a cropped preview of each component on purpose
    const audit = await page.evaluate(auditPage, { conformance: rules, allow: ['g-*', 'no-*'], ignore: ['.g-card-preview'] });
    const tag = `${id} @${width} ${theme}`;
    if (errs.length) problems.push([tag, `脚本错误：${[...new Set(errs)].slice(0, 3).join(' | ')}`]);
    if (r.pageOverflow > 1) problems.push([tag, `页面横向溢出 ${r.pageOverflow}px`]);
    if (r.missing) problems.push([tag, `缺图标 ${r.missing} 个`]);
    for (const s of [...new Set(r.stages)].slice(0, 4)) problems.push([tag, `溢出 ${s}`]);
    const fresh = audit.violations.filter((v) => {
      const known = KNOWN.find((k) => k.page === id && k.rule === v.rule && v.selector.includes(k.at));
      if (known) knownSeen.add(known);
      return !known;
    });
    for (const v of fresh.slice(0, 6)) problems.push([tag, `${v.rule} ${v.selector}：${v.detail}${v.count > 1 ? ` ×${v.count}` : ''}`]);
    if (fresh.length > 6) problems.push([tag, `另有 ${fresh.length - 6} 处`]);
  } catch (e) {
    problems.push([`${id} @${width} ${theme}`, `打不开：${e.message.split('\n')[0]}`]);
  } finally {
    await ctx.close();
    done++;
  }
}

const workers = Array.from({ length: 6 }, async () => { while (queue.length) await run(queue.shift()); });
await Promise.all(workers);
await browser.close();

if (!only.length) for (const k of KNOWN) if (!knownSeen.has(k)) problems.push([k.page, `已知的 ${k.rule} ${k.at} 不再出现：从 check.mjs 的 KNOWN 里删掉`]);
problems.sort((a, b) => a[0].localeCompare(b[0]));
for (const [where, what] of problems) console.log(`${where.padEnd(34)} ${what}`);
console.log(`\n${pages.length} 页 × ${combos.length} 种组合 · ${problems.length} 处问题 · 已知 ${knownSeen.size} 处（KNOWN）`);
process.exitCode = problems.length ? 1 : 0;
