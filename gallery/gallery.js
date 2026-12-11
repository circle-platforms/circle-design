/* 展示站外壳的交互：主题、减少动效、搜索、示例舞台的工具。 */
(() => {
  const root = document.documentElement;
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };

  CH.ready(() => {
    /* Theme: follow the system, light or dark. The segmented control does its own glide. */
    const theme = document.querySelector('[data-g-theme]');
    if (theme) {
      const current = store.get('ch-theme') || 'system';
      for (const b of theme.querySelectorAll('[role="radio"]')) b.setAttribute('aria-checked', String(b.dataset.value === current));
      theme.addEventListener('ch-change', (e) => {
        const v = e.detail.value;
        if (v === 'system') { delete root.dataset.theme; store.set('ch-theme', null); }
        else { root.dataset.theme = v; store.set('ch-theme', v); }
      });
    }

    /* Reduced motion, as a page setting on top of the system's. */
    const motion = document.querySelector('[data-g-motion]');
    if (motion) {
      motion.setAttribute('aria-pressed', String(root.dataset.motion === 'reduce'));
      motion.addEventListener('click', () => {
        const on = motion.getAttribute('aria-pressed') !== 'true';
        motion.setAttribute('aria-pressed', String(on));
        if (on) { root.dataset.motion = 'reduce'; store.set('ch-motion', 'reduce'); } else { delete root.dataset.motion; store.set('ch-motion', null); }
        CH.announce(on ? '已减少动效' : '已恢复动效');
      });
    }

    /* Fonts: IBM Plex is the library's (system); the other candidates and the system's fonts ('os') stay for
       comparison, for the whole site; “整站用这个” on the font page chooses the same way. Kept in this browser only. */
    const fontSel = document.querySelector('[data-g-font]');
    const cjkSel = document.querySelector('[data-g-cjk]');
    const NAMES = { system: 'IBM Plex Sans 与 IBM Plex Mono（已定）', os: '系统字体（以前）', inter: 'Inter 与 JetBrains Mono', geist: 'Geist 与 Geist Mono', source: 'Source Sans 3 与 Source Code Pro' };
    const CJK = { system: 'IBM Plex Sans SC（已定）', os: '苹方 / 雅黑（以前）', noto: '思源黑体' };
    const setFont = (v) => {
      if (v === 'system' || !v) { delete root.dataset.font; store.set('ch-font', null); }
      else { window.G_LOADFONT?.(v); root.dataset.font = v; store.set('ch-font', v); }
      if (fontSel) fontSel.value = v || 'system';
    };
    const setCjk = (v) => {
      if (v !== 'noto' && v !== 'os') { v = 'system'; delete root.dataset.cjk; store.set('ch-cjk', null); }
      else { window.G_LOADFONT?.(v); root.dataset.cjk = v; store.set('ch-cjk', v); }
      if (cjkSel) cjkSel.value = v;
    };
    if (fontSel) { fontSel.value = root.dataset.font || 'system'; fontSel.addEventListener('change', () => { setFont(fontSel.value); CH.announce(`字体：${NAMES[fontSel.value]}`); }); }
    if (cjkSel) { cjkSel.value = root.dataset.cjk || 'system'; cjkSel.addEventListener('change', () => { setCjk(cjkSel.value); CH.announce(`中文字体：${CJK[cjkSel.value]}`); }); }
    document.addEventListener('click', (e) => {
      const c = e.target.closest('[data-g-cjk-apply]');
      if (c) { setCjk(c.dataset.gCjkApply); CH.announce(`中文字体：${CJK[c.dataset.gCjkApply] || CJK.system}`); return; }
      const b = e.target.closest('[data-g-font-apply]');
      if (!b) return;
      const [font, cjk] = b.dataset.gFontApply.split(' ');
      setFont(font);
      if (cjk) setCjk(cjk);
      CH.announce(`整站字体：${NAMES[font]}`);
    });

    /* Search: filters the navigation and, on the index, the cards. */
    const mac = /Mac|iPhone|iPad/.test(navigator.platform);
    for (const k of document.querySelectorAll('[data-g-mod]')) k.textContent = mac ? '⌘K' : 'Ctrl K';
    const search = document.querySelector('[data-g-search]');
    const filter = () => {
      const q = search.value.trim().toLowerCase();
      for (const a of document.querySelectorAll('.g-nav [data-search]')) a.toggleAttribute('data-g-hidden', !!q && !a.dataset.search.toLowerCase().includes(q));
      for (const g of document.querySelectorAll('.g-nav-group')) {
        const any = g.querySelector('[data-search]:not([data-g-hidden])');
        g.toggleAttribute('data-g-hidden', !!q && !any);
        if (q && any) g.open = true;
      }
      for (const c of document.querySelectorAll('.g-card[data-search]')) c.toggleAttribute('data-g-hidden', !!q && !c.dataset.search.toLowerCase().includes(q));
      for (const s of document.querySelectorAll('.g-group[id]')) { const cards = s.querySelectorAll('.g-card'); if (cards.length) s.toggleAttribute('data-g-hidden', !!q && !s.querySelector('.g-card:not([data-g-hidden])')); }
    };
    search?.addEventListener('input', filter);
    search?.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { search.value = ''; filter(); search.blur(); }
      if (e.key === 'Enter') { const first = document.querySelector('.g-nav-group [data-search]:not([data-g-hidden]), .g-nav-items [data-search]:not([data-g-hidden])'); if (first) location.href = first.href; }
    });
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !e.defaultPrevented) { e.preventDefault(); search?.focus(); search?.select(); }
    });

    /* Keep the navigation where it was between pages, and the current item in view. */
    const scroller = document.querySelector('.g-nav-scroll');
    if (scroller) {
      let saved = 0;
      try { saved = Number(sessionStorage.getItem('g-nav-scroll') || 0); } catch {}
      scroller.scrollTop = saved;
      const cur = scroller.querySelector('[aria-current]');
      if (cur) { const r = cur.getBoundingClientRect(), s = scroller.getBoundingClientRect(); if (r.top < s.top || r.bottom > s.bottom) cur.scrollIntoView({ block: 'center' }); }
      addEventListener('pagehide', () => { try { sessionStorage.setItem('g-nav-scroll', String(scroller.scrollTop)); } catch {} });
    }

    /* Stage tools: theme for this stage only, a 375 px width, replay. */
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-g-stage-theme]');
      if (t) {
        const demo = t.closest('.g-demo');
        const stage = demo.querySelector('.g-stage');
        const on = t.getAttribute('aria-pressed') !== 'true';
        for (const b of demo.querySelectorAll('[data-g-stage-theme]')) b.setAttribute('aria-pressed', 'false');
        t.setAttribute('aria-pressed', String(on));
        if (on) stage.dataset.theme = t.dataset.gStageTheme; else delete stage.dataset.theme;
        return;
      }
      const n = e.target.closest('[data-g-narrow]');
      if (n) {
        const on = n.getAttribute('aria-pressed') !== 'true';
        n.setAttribute('aria-pressed', String(on));
        n.closest('.g-demo').querySelector('.g-stage').classList.toggle('is-narrow', on);
        return;
      }
      const r = e.target.closest('[data-g-replay]');
      if (r) CH.replay(r.closest('.g-demo').querySelector('.g-stage-inner'));
    });

    /* Cards replay their motion when the pointer arrives. */
    for (const card of document.querySelectorAll('.g-card')) {
      card.addEventListener('pointerenter', () => { const pv = card.querySelector('.g-card-preview'); if (pv && CH.motionOK()) CH.replay(pv); });
    }
  });

  /* Page-to-page transitions follow the page's own reduced-motion switch too. */
  const skip = (e) => {
    const vt = e.viewTransition;
    if (!vt || root.dataset.motion !== 'reduce') return;
    for (const p of [vt.ready, vt.finished, vt.updateCallbackDone]) p?.catch?.(() => {});
    vt.skipTransition();
  };
  addEventListener('pageswap', skip);
  addEventListener('pagereveal', skip);
})();
