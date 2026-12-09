/* Times: formatted by distance, the full timestamp on hover; durations; live elapsed time. */

/* Hover hint for elements the browser's interestfor does not cover (spans, time). Same delays as interest. */
CH.hoverHint ??= (trigger, hint) => {
  let timer;
  const open = () => { clearTimeout(timer); if (!hint.matches(':popover-open')) CH.showPopover(hint, trigger); };
  const close = () => { clearTimeout(timer); timer = setTimeout(() => { if (!hint.matches(':hover') && document.activeElement !== trigger && hint.matches(':popover-open')) hint.hidePopover(); }, 140); };
  trigger.addEventListener('pointerenter', () => { clearTimeout(timer); timer = setTimeout(open, 450); });
  trigger.addEventListener('pointerleave', close);
  hint.addEventListener('pointerleave', close);
  trigger.addEventListener('focus', () => { if (trigger.matches(':focus-visible')) open(); });
  trigger.addEventListener('blur', close);
  trigger.addEventListener('keydown', (e) => { if (e.key === 'Escape' && hint.matches(':popover-open')) hint.hidePopover(); });
  if (!hint.hasAttribute('role')) hint.setAttribute('role', 'tooltip');
};

(() => {
  /* Durations as the console writes them (ui.ts duration): 400 毫秒 · 12.8 秒 · 2 分 13 秒 · 1 小时 5 分 · 2 天 3 小时. */
  CH.duration = (ms) => {
    if (!Number.isFinite(ms) || ms < 0) return '未知';
    if (ms < 1000) return `${Math.round(ms)} 毫秒`;
    const s = ms / 1000;
    if (s < 60) return `${s.toFixed(1)} 秒`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m} 分 ${Math.round(s % 60)} 秒`;
    const h = Math.floor(m / 60);
    if (h < 48) return `${h} 小时 ${m % 60} 分`;
    return `${Math.floor(h / 24)} 天 ${h % 24} 小时`;
  };
  /* The workbench's busy clock (formatBusyElapsed): 12.4s · 3m 5s · 1h 2m. */
  CH.busyClock = (seconds) => {
    const v = Math.max(0, seconds);
    if (v < 60) return `${v.toFixed(1)}s`;
    const m = Math.floor(v / 60);
    if (m < 60) return `${m}m ${Math.floor(v) % 60}s`;
    return `${Math.floor(m / 60)}h ${m % 60}m`;
  };
  /* The workbench's message times (model/time.ts shownTime): 14:05 today, 12月10日 14:05 before, the year when it is not this one. */
  CH.wbTime = (d, now = new Date()) => {
    d = new Date(d);
    const hm = d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    if (d.toDateString() === now.toDateString()) return hm;
    const day = d.toLocaleDateString('zh-CN', { day: 'numeric', month: 'short', ...(d.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) });
    return `${day} ${hm}`;
  };
  /* The zone the console names after a full time (format.ts hoverTime): 2026-12-08 10:24:37（UTC+08:00）. */
  const zone = (d) => { const m = -d.getTimezoneOffset(), a = Math.abs(m), p = (n) => String(n).padStart(2, '0'); return `UTC${m < 0 ? '-' : '+'}${p(Math.floor(a / 60))}:${p(a % 60)}`; };
  const hints = new WeakMap();

  CH.renderTime = (el) => {
    if (el.hasAttribute('data-ms')) { el.textContent = CH.duration(Number(el.dataset.ms)); return; }
    if (el.hasAttribute('data-since')) {
      const ms = Math.max(0, Date.now() - new Date(el.dataset.since));
      el.textContent = `${el.dataset.prefix || ''}${el.dataset.clock === 'busy' ? CH.busyClock(ms / 1000) : CH.duration(ms)}${el.dataset.suffix || ''}`;
      return;
    }
    if (!el.hasAttribute('datetime')) return;
    const d = new Date(el.getAttribute('datetime'));
    if (Number.isNaN(d.getTime())) return;
    const wb = el.dataset.product === 'w';
    if (el.hasAttribute('data-auto')) el.textContent = wb ? CH.wbTime(d) : CH.fmt.time(d);
    if (el.hasAttribute('data-plain')) return;
    const full = wb ? d.toLocaleString('zh-CN') : `${CH.fmt.full(d)}（${zone(d)}）`;
    if (el.textContent.trim() === full) return;
    let hint = hints.get(el);
    if (!hint) {
      hint = document.createElement('span');
      hint.id = CH.uid('when');
      hint.setAttribute('popover', 'hint');
      hint.className = 'ch-tooltip';
      el.after(hint);
      hints.set(el, hint);
      if (el.matches('a, button')) { el.setAttribute('interestfor', hint.id); CH.wireHints(el.parentElement); }
      else { el.tabIndex = 0; el.setAttribute('aria-describedby', hint.id); CH.hoverHint(el, hint); }
    }
    hint.textContent = full;
  };

  CH.init('.ch-when', CH.renderTime);

  /* "今天" turns into "昨天" past midnight; elapsed times tick; the busy clock shows tenths, so it ticks faster. */
  setInterval(() => { for (const el of document.querySelectorAll('.ch-when[data-auto]')) CH.renderTime(el); }, 60000);
  setInterval(() => { for (const el of document.querySelectorAll('.ch-when[data-since]:not([data-clock="busy"])')) CH.renderTime(el); }, 1000);
  setInterval(() => { for (const el of document.querySelectorAll('.ch-when[data-since][data-clock="busy"]')) CH.renderTime(el); }, 160);
})();
