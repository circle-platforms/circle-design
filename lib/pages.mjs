// Generators for the foundation pages: swatches with contrast, the type scale, spacing, icons in use, easing curves.
import { fileURLToPath } from 'node:url';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { iconSvg, hasIcon } from './icons.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const T = JSON.parse(readFileSync(join(ROOT, 'tokens.json'), 'utf8'));
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const byName = Object.fromEntries(T.color.tokens.map((t) => [t.name, t]));

/* ── colour maths ── */
function resolve(name, theme, depth = 0) {
  const v = byName[name]?.value?.[theme];
  if (!v || depth > 4) return null;
  const m = String(v).match(/^\{([a-z0-9-]+)\}$/);
  return m ? resolve(m[1], theme, depth + 1) : v;
}
function rgba(str) {
  if (!str) return null;
  let m = str.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (m) { let h = m[1]; if (h.length === 3) h = [...h].map((c) => c + c).join(''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1]; }
  m = str.match(/rgba?\(([^)]+)\)/);
  if (m) { const p = m[1].split(',').map((x) => parseFloat(x)); return [p[0], p[1], p[2], p[3] ?? 1]; }
  return null;
}
const over = (fg, bg) => [0, 1, 2].map((i) => fg[i] * fg[3] + bg[i] * (1 - fg[3])).concat(1);
const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
export function contrast(a, b) { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }
const ratio = (fgName, bgName, theme) => {
  const bg = rgba(resolve(bgName, theme)); let fg = rgba(resolve(fgName, theme));
  if (!bg || !fg) return null;
  if (fg[3] < 1) fg = over(fg, bg);
  return contrast(fg, bg);
};
const fmtRatio = (r, min) => (r == null ? '' : `<span class="g-ratio${r < min ? ' is-low' : ''}">${r.toFixed(1)}:1</span>`);

/* ── swatches ── */
const GROUPS = {
  surfaces: ['surface-0', 'surface-1', 'surface-2', 'surface-3', 'surface-sunken', 'surface-hover', 'surface-pressed'],
  lines: ['line-hairline', 'line-control', 'focus-ring', 'scrim'],
  text: ['text-primary', 'text-secondary', 'text-tertiary', 'text-link', 'text-inverse', 'inverse-surface'],
  areas: ['area-knowledge', 'area-workflow', 'area-task', 'area-alert', 'area-neutral'],
  brand: ['brand-blue', 'brand-violet', 'brand-red', 'brand-orange'],
  charts: ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-grid', 'chart-axis'],
};

function swatchRow(name, kind) {
  const t = byName[name];
  const show = (th) => esc(String(t.value[th]).replace(/^\{(.+)\}$/, '= $1'));
  let extra = '';
  if (kind === 'text') {
    const min = name === 'text-inverse' || name === 'inverse-surface' ? 0 : 4.5;
    if (name === 'text-inverse') extra = `<dd class="g-sw-ratio">在主按钮上 ${fmtRatio(ratio('text-inverse', 'inverse-surface', 'light'), 4.5)} · ${fmtRatio(ratio('text-inverse', 'inverse-surface', 'dark'), 4.5)}</dd>`;
    else if (name !== 'inverse-surface') extra = `<dd class="g-sw-ratio">浅 ${['surface-1', 'surface-2', 'surface-0'].map((s) => fmtRatio(ratio(name, s, 'light'), min)).join(' ')} · 深 ${['surface-1', 'surface-2', 'surface-0'].map((s) => fmtRatio(ratio(name, s, 'dark'), min)).join(' ')}</dd>`;
  }
  if (kind === 'lines' && name === 'line-control') extra = `<dd class="g-sw-ratio">对底色 浅 ${fmtRatio(ratio(name, 'surface-1', 'light'), 3)} · 深 ${fmtRatio(ratio(name, 'surface-1', 'dark'), 3)}</dd>`;
  if (kind === 'areas' || kind === 'charts') { if (name !== 'chart-grid' && name !== 'chart-axis' && name !== 'area-neutral') extra = `<dd class="g-sw-ratio">对主区 浅 ${fmtRatio(ratio(name, 'surface-1', 'light'), kind === 'areas' ? 4.5 : 3)} · 深 ${fmtRatio(ratio(name, 'surface-1', 'dark'), kind === 'areas' ? 4.5 : 3)}</dd>`; }
  return `<div class="g-sw" data-kind="${kind}">
  <div class="g-sw-chips"><span class="g-sw-chip" data-theme="light" data-vars="--c:var(--${name})"></span><span class="g-sw-chip" data-theme="dark" data-vars="--c:var(--${name})"></span></div>
  <dl><dt><code>${name}</code></dt><dd class="g-sw-val">浅 ${show('light')} · 深 ${show('dark')}</dd><dd>${esc(t.usage)}</dd>${extra}</dl>
</div>`;
}

export function swatches() {
  const titles = { surfaces: '底色分层', lines: '线、焦点与遮罩', text: '文字', areas: '区域色', brand: '品牌色（只作图形）', charts: '图表色' };
  return Object.entries(GROUPS).map(([k, list]) => `<section class="g-swgroup"><h2>${titles[k]}</h2><div class="g-swlist">${list.map((n) => swatchRow(n, k)).join('')}</div></section>`).join('');
}

export function statusTable() {
  const rows = [['pass', '通过', '已验证、已通过、已合并、已发布', 'check'], ['fail', '失败', '未通过、已拒收、已撤回、失败', 'x'], ['warn', '注意', '被取代、即将超额、等待回应', 'triangle-alert'], ['info', '进行中', '运行中、等待判定中', 'loader-circle']];
  const ladder = (tone, th) => `浅 ${fmtRatio(ratio(`status-${tone}-text`, 'surface-1', th === 'l' ? 'light' : 'dark'), 4.5)}`;
  return `<div class="g-status">${rows.map(([t, n, eg, ic]) => `<div class="g-status-row">
  <span class="g-status-name">${n}</span>
  <span class="g-status-parts"><span class="ch-dot ch-dot--${t}"></span><span class="g-status-text g-status-text--${t}">文字</span><span class="ch-badge ch-badge--${t}">${iconSvg(ic, 12, t === 'info' ? 'ch-spinning' : '')}${eg.split('、')[0]}</span></span>
  <span class="g-note">${esc(eg)}</span>
  <span class="g-sw-ratio">文字对主区 ${fmtRatio(ratio(`status-${t}-text`, 'surface-1', 'light'), 4.5)} · ${fmtRatio(ratio(`status-${t}-text`, 'surface-1', 'dark'), 4.5)}</span>
</div>`).join('')}
<div class="g-status-row"><span class="g-status-name">待定</span><span class="g-status-parts"><span class="ch-dot ch-dot--pending"></span><span class="ch-badge ch-badge--pending">${iconSvg('circle-dashed', 12)}待验证</span></span><span class="g-note">待验证、未检查、未知</span><span></span></div></div>`;
}

/* ── type ── */
export function typeScale() {
  const rows = [];
  for (const g of T.type.groups) for (const s of g.styles) rows.push(`<div class="g-type-row">
  <div class="g-type-meta"><code>${s.name}</code><span class="ch-time">${s.fontSize} / ${s.lineHeight} · ${s.fontWeight}${s.letterSpacing ? ' · ' + s.letterSpacing : ''}</span></div>
  <div class="g-type-sample g-t-${s.name}">${esc(s.sample)}</div>
  <div class="g-note">${esc(s.usage)}</div>
</div>`);
  return `<div class="g-type">${rows.join('')}</div>`;
}

/* ── spacing, radius, sizes ── */
export function spacing() {
  return `<div class="g-space">${T.spacing.tokens.map((s) => `<div class="g-space-row"><code>${s.name}</code><span class="ch-time">${s.value}</span><span class="g-space-bar" data-vars="--w:${s.value}"></span><span class="g-note">${esc(s.usage)}</span></div>`).join('')}</div>`;
}
export function radius() {
  return `<div class="g-radius">${T.radius.tokens.map((s) => `<div class="g-radius-cell"><span class="g-radius-box" data-vars="--r:${s.value}"></span><code>${s.name}</code><span class="ch-time">${s.value}</span><span class="g-note">${esc(s.usage)}</span></div>`).join('')}</div>`;
}
export function sizes() {
  const list = [['control-height', '34px', '按钮、输入框'], ['control-height-sm', '30px', '筛选标签、小号按钮'], ['control-height-xs', '26px', '行内操作（新增）'], ['row-height', '44px', '表格行的最小高度']];
  return `<div class="g-sizes">${list.map(([n, v, u]) => `<div class="g-size"><span class="g-size-bar" data-vars="--h:${v}"><span class="ch-time">${v}</span></span><code>${n}</code><span class="g-note">${u}</span></div>`).join('')}</div>`;
}

/* ── icons in use ── */
export function iconsInUse() {
  const dir = join(ROOT, 'components');
  const uses = new Map();
  for (const id of existsSync(dir) ? readdirSync(dir) : []) {
    for (const f of ['demo.html', 'card.html', 'script.js', 'demo.js']) {
      const p = join(dir, id, f);
      if (!existsSync(p)) continue;
      const s = readFileSync(p, 'utf8');
      for (const m of s.matchAll(/\{\{i ([a-z0-9-]+)/g)) (uses.get(m[1]) || uses.set(m[1], new Set()).get(m[1])).add(id);
      for (const m of s.matchAll(/\/\*\s*icons:([^*]*)\*\//g)) for (const n of m[1].trim().split(/\s+/)) if (n) (uses.get(n) || uses.set(n, new Set()).get(n)).add(id);
    }
  }
  const names = [...uses.keys()].filter(hasIcon).sort();
  return `<p class="g-note g-icons-count">组件里用到 ${names.length} 个图标，全部来自 Lucide。</p><div class="g-icons">${names.map((n) => `<div class="g-icon" data-search="${n}" title="${[...uses.get(n)].join('、')}">${iconSvg(n, 16)}<code>${n}</code></div>`).join('')}</div>`;
}

/* ── easing curves ── */
export function easing() {
  const curves = [['ease-standard', [0.2, 0.8, 0.2, 1], '状态之间：颜色、选中块滑移、面板滑入'], ['ease-enter', [0.16, 1, 0.3, 1], '出现：浮现、展开'], ['ease-exit', [0.4, 0, 1, 1], '离开：收起、退出'], ['ease-pop', [0.3, 1.35, 0.55, 1], '弹出：菜单、提示、对话框，略微越过再回来']];
  const W = 120, H = 90, P = 12;
  const svg = ([x1, y1, x2, y2]) => {
    const X = (v) => P + v * (W - 2 * P), Y = (v) => H - P - v * (H - 2 * P - 12);
    return `<svg class="g-ease" viewBox="0 0 ${W} ${H}" aria-hidden="true"><line class="g-ease-axis" x1="${P}" y1="${H - P}" x2="${W - P}" y2="${H - P}"/><line class="g-ease-axis" x1="${P}" y1="${Y(1)}" x2="${W - P}" y2="${Y(1)}"/><line class="g-ease-handle" x1="${X(0)}" y1="${Y(0)}" x2="${X(x1)}" y2="${Y(y1)}"/><line class="g-ease-handle" x1="${X(1)}" y1="${Y(1)}" x2="${X(x2)}" y2="${Y(y2)}"/><path class="g-ease-curve" d="M${X(0)} ${Y(0)} C${X(x1)} ${Y(y1)} ${X(x2)} ${Y(y2)} ${X(1)} ${Y(1)}"/><circle class="g-ease-dot" cx="${X(0)}" cy="${Y(0)}" r="3"/></svg>`;
  };
  return `<div class="g-eases">${curves.map(([n, c, u]) => `<div class="g-ease-card" data-ease="${n}">${svg(c)}<div><code>--${n}</code><span class="ch-time">cubic-bezier(${c.join(', ')})</span><span class="g-note">${u}</span></div></div>`).join('')}</div>`;
}

export function durations() {
  const list = [['dur-fast', '120ms', '悬停、按下、选中的颜色'], ['dur-base', '180ms', '对话框与提示出现、筛选结果切换、输入区外框变色'], ['dur-slow', '240ms', '面板滑入、选中块滑到新位置、展开收起'], ['dur-flash', '1200ms', '变化的行从高亮色淡回（减少动态效果时也保留）'], ['dur-sheen', '1800ms', '扫光一趟'], ['dur-pulse', '2000ms', '实时圆点的一圈'], ['dur-spin', '800ms', '转圈一周'], ['dur-ring', '3600ms', 'Circle 输入区的色环转一圈'], ['dur-mark', '4000ms', '标志待机、工作中的一轮表情']];
  return `<div class="g-durs">${list.map(([n, v, u]) => `<div class="g-dur"><code>--${n}</code><span class="ch-time">${v}</span><span class="g-dur-track"><span class="g-dur-fill" data-vars="--d:${v}"></span></span><span class="g-note">${u}</span></div>`).join('')}</div>`;
}
