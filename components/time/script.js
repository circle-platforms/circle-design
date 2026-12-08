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
  /* 0.4 秒 · 8.6 秒 · 42 秒 · 2 分 13 秒 · 1 小时 5 分 */
  CH.duration = (ms) => (ms < 10000 ? `${(ms / 1000).toFixed(1)} 秒` : ms < 60000 ? `${Math.round(ms / 1000)} 秒` : CH.fmt.dur(ms));
  const hints = new WeakMap();

  CH.renderTime = (el) => {
    if (el.hasAttribute('data-ms')) { el.textContent = CH.duration(Number(el.dataset.ms)); return; }
    if (el.hasAttribute('data-since')) { el.textContent = `${el.dataset.prefix || ''}${CH.fmt.dur(Math.max(0, Date.now() - new Date(el.dataset.since)))}`; return; }
    if (!el.hasAttribute('datetime')) return;
    const d = new Date(el.getAttribute('datetime'));
    if (Number.isNaN(d.getTime())) return;
    if (el.hasAttribute('data-auto')) el.textContent = CH.fmt.time(d);
    if (el.hasAttribute('data-plain')) return;
    const full = CH.fmt.full(d);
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

  /* "今天" turns into "昨天" past midnight; elapsed times tick every second. */
  setInterval(() => { for (const el of document.querySelectorAll('.ch-when[data-auto]')) CH.renderTime(el); }, 60000);
  setInterval(() => { for (const el of document.querySelectorAll('.ch-when[data-since]')) CH.renderTime(el); }, 1000);
})();
