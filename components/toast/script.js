/* icons: circle-check circle-x triangle-alert loader-circle x */
/* CH.toast({ text, hint, tone, action: { label, onClick }, timeout }) → { el, close, update }
   tone: neutral (default) · pass · fail · warn · info. Successful and neutral toasts leave after 3 s (6 s when they carry
   an action); failures, warnings and work in progress stay until closed or updated. A thin bar shows the time left and
   stops while the pointer or focus is on the toasts. Toasts wait while a modal dialog is open.
   CH.toastLayout(container) places a stack (.ch-toasts.is-stacked): newest in front at the top, older ones smaller and lower. */
(() => {
  const ICON = { pass: 'circle-check', fail: 'circle-x', warn: 'triangle-alert', info: 'loader-circle' };
  const PEEK = 10, SHRINK = 0.05, VISIBLE = 3, GAP = 8;
  let region;
  const pending = [];

  const measure = (t) => { t.classList.add('is-measuring'); const h = t.offsetHeight; t.classList.remove('is-measuring'); return h; };

  CH.toastLayout = (box) => {
    if (!box) return;
    const list = [...box.querySelectorAll(':scope > .ch-toast:not(.is-leaving)')].reverse();
    if (!list.length) return;
    for (const t of list) if (!t._chH || t._chDirty) { t._chH = measure(t); t._chDirty = false; }
    const frontH = list[0]._chH;
    let acc = 0;
    list.forEach((t, i) => {
      const set = (k, v) => t.style.setProperty(k, v);
      t.classList.toggle('is-front', i === 0);
      set('--h-open', `${t._chH}px`);
      set('--h-closed', `${i === 0 ? t._chH : frontH}px`);
      set('--y-open', `${acc}px`);
      set('--y-closed', `${i * PEEK}px`);
      set('--s-closed', String(1 - i * SHRINK));
      set('--o-closed', i < VISIBLE ? '1' : '0');
      // From the toasts' level up: a stack written in the page takes these beside the tooltips and popovers
      t.style.setProperty('z-index', `calc(var(--z-toast) + ${list.length - 1 - i})`);
      acc += t._chH + GAP;
    });
    box.style.setProperty('--stack-open', `${acc - GAP}px`);
    box.style.setProperty('--stack-closed', `${frontH + PEEK * (Math.min(list.length, VISIBLE) - 1)}px`);
  };

  const ensureRegion = () => {
    if (region?.isConnected) return region;
    region = document.createElement('section');
    region.className = 'ch-toasts is-stacked';
    region.setAttribute('popover', 'manual');
    region.setAttribute('aria-label', '通知');
    document.body.append(region);
    return region;
  };

  const defaultTimeout = (o) => (o.tone === 'fail' || o.tone === 'warn' || o.tone === 'info' ? 0 : o.action ? 6000 : 3000);

  const swapIn = (node) => { node?.classList.remove('ch-m-swap'); void node?.offsetWidth; node?.classList.add('ch-m-swap'); };

  const render = (t, o, updating) => {
    const timeout = o.timeout ?? defaultTimeout(o);
    t.dataset.tone = o.tone || 'neutral';
    const icon = ICON[o.tone] ? CH.icon(ICON[o.tone], 16, `ch-toast-icon${o.tone === 'info' ? ' ch-spinning' : ''}`) : '';
    t.innerHTML = `${icon}<div class="ch-toast-body"><p class="ch-toast-text"></p>${o.hint ? '<p class="ch-toast-hint"></p>' : ''}</div>`
      + `${o.action ? '<button type="button" class="ch-btn ch-btn--ghost ch-btn--xs ch-toast-action"></button>' : ''}`
      + `<button type="button" class="ch-icon-btn ch-icon-btn--sm ch-toast-close" aria-label="关闭通知">${CH.icon('x', 14)}</button>`
      + `${timeout > 0 ? '<span class="ch-toast-timer" aria-hidden="true"></span>' : ''}`;
    t.querySelector('.ch-toast-text').textContent = o.text;
    if (o.hint) t.querySelector('.ch-toast-hint').textContent = o.hint;
    if (o.action) t.querySelector('.ch-toast-action').textContent = o.action.label;
    const timer = t.querySelector('.ch-toast-timer');
    if (timer) {
      t.style.setProperty('--toast-timeout', `${timeout}ms`);
      if (!CH.motionOK()) timer.classList.add('is-still');
    }
    if (updating) { swapIn(t.querySelector('.ch-toast-body')); swapIn(t.querySelector('.ch-toast-icon')); }
    t._chDirty = true;
    CH.announce([o.text, o.hint].filter(Boolean).join('。') + (o.action ? '。有可用操作' : ''));
  };

  const show = (handle) => {
    const r = ensureRegion();
    r.append(handle.el);
    if (!r.matches(':popover-open')) r.showPopover();
    render(handle.el, handle.opts, false);
    CH.toastLayout(r);
  };

  CH.toast = (opts) => {
    const el = document.createElement('div');
    el.className = 'ch-toast';
    const opener = document.activeElement;
    const handle = { el, opts: { ...opts } };

    handle.close = () => {
      if (!el.isConnected) { const i = pending.indexOf(handle); if (i >= 0) pending.splice(i, 1); return; }
      if (el.classList.contains('is-leaving')) return;
      const box = el.parentElement;
      const hadFocus = el.contains(document.activeElement);
      el.classList.add('is-leaving');
      CH.toastLayout(box);
      if (hadFocus) {
        const next = box.querySelector('.ch-toast.is-front .ch-toast-close');
        (next || (opener?.isConnected ? opener : null))?.focus({ preventScroll: true });
      }
      const remove = () => {
        el.remove();
        if (box === region && !region.querySelector('.ch-toast') && region.matches(':popover-open')) region.hidePopover();
      };
      const wait = CH.dur('dur-base') * 0.67;
      if (wait > 0) setTimeout(remove, wait + 30); else remove();
    };

    handle.update = (next) => {
      Object.assign(handle.opts, next);
      if (!('timeout' in next)) delete handle.opts.timeout;
      if (el.isConnected) { render(el, handle.opts, true); CH.toastLayout(el.parentElement); }
    };

    el.addEventListener('click', (e) => {
      if (e.target.closest('.ch-toast-close')) handle.close();
      else if (e.target.closest('.ch-toast-action')) {
        const keep = handle.opts.action?.onClick?.(handle);
        if (keep !== false) handle.close();
      }
    });
    el.addEventListener('animationend', (e) => { if (e.animationName === 'ch-toast-timer') handle.close(); });

    const modal = document.querySelector('dialog:modal');
    if (modal) {
      pending.push(handle);
      modal.addEventListener('close', () => { const i = pending.indexOf(handle); if (i >= 0) { pending.splice(i, 1); show(handle); } }, { once: true });
    } else show(handle);
    return handle;
  };

  /* Stacks written in the page (previews) are placed the same way. */
  CH.init('.ch-toasts.is-stacked', (box) => { CH.toastLayout(box); });
  let pendingResize;
  addEventListener('resize', () => {
    cancelAnimationFrame(pendingResize);
    pendingResize = requestAnimationFrame(() => {
      for (const box of document.querySelectorAll('.ch-toasts.is-stacked')) {
        for (const t of box.querySelectorAll('.ch-toast')) t._chDirty = true;
        CH.toastLayout(box);
      }
    });
  });
})();
