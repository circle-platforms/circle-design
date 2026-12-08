/* Circle 组件库 · 运行时：所有组件共用的小工具。没有框架，组件脚本只依赖这里。 */
(() => {
  const CH = (window.CH = window.CH || {});
  const doc = document;
  const root = doc.documentElement;

  CH.ready = (fn) => (doc.readyState === 'loading' ? doc.addEventListener('DOMContentLoaded', fn, { once: true }) : fn());

  /* Icons used by scripts are embedded by the page as JSON, name → inner SVG. */
  let icons;
  CH.icon = (name, size = 16, cls = '') => {
    icons ??= window.__chIcons || JSON.parse(doc.getElementById('ch-icons')?.textContent || '{}');
    const inner = icons[name];
    if (!inner) { console.warn('[CH] missing icon', name); return ''; }
    return `<svg class="ch-i${cls ? ' ' + cls : ''}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${inner}</svg>`;
  };

  /* Motion is allowed unless the system or the page asks for less. */
  const reduceQuery = matchMedia('(prefers-reduced-motion: reduce)');
  CH.motionOK = () => root.dataset.motion === 'full' || (root.dataset.motion !== 'reduce' && !reduceQuery.matches);

  /* One polite live region per page; text changes are announced once. */
  CH.announce = (text) => {
    if (typeof doc.ariaNotify === 'function') { doc.ariaNotify(text); return; }
    let el = doc.getElementById('ch-live');
    if (!el) {
      el = doc.createElement('div');
      el.id = 'ch-live';
      el.className = 'ch-visually-hidden';
      el.setAttribute('role', 'status');
      doc.body.append(el);
    }
    el.textContent = '';
    requestAnimationFrame(() => { el.textContent = text; });
  };

  /* Markup never carries style attributes (the console's CSP refuses them). Per-element values travel in
     data-vars="--v:40%;--n:3" and land here through the CSSOM. */
  CH.vars = (scope = doc) => {
    for (const el of scope.querySelectorAll('[data-vars]')) {
      for (const pair of el.dataset.vars.split(';')) {
        const i = pair.indexOf(':');
        if (i > 0) el.style.setProperty(pair.slice(0, i).trim(), pair.slice(i + 1).trim());
      }
    }
  };

  /* Components register an initialiser per selector; scan() runs it once for every new match. */
  const inits = [];
  const done = new WeakMap();
  /* Initialisers run together once every script in the current batch has registered (a microtask after it),
     so one component can rely on another that loads later in the bundle. */
  let queued = false;
  CH.init = (selector, fn) => {
    inits.push([selector, fn]);
    if (doc.readyState === 'loading' || queued) return;
    queued = true;
    queueMicrotask(() => { queued = false; CH.scan(); });
  };
  CH.scan = (scope = doc) => {
    CH.vars(scope);
    for (const [selector, fn] of inits) {
      const list = [...scope.querySelectorAll(selector)];
      if (scope !== doc && scope.matches?.(selector)) list.unshift(scope);
      for (const el of list) {
        let set = done.get(el);
        if (!set) done.set(el, (set = new Set()));
        if (set.has(fn)) continue;
        set.add(fn);
        try { fn(el); } catch (err) { console.error('[CH] init failed', selector, err); }
      }
    }
  };
  CH.ready(() => CH.scan());

  /* Replay every CSS animation inside an element, pseudo-elements included, and let scripted demos reset. */
  CH.replay = (el) => {
    el.classList.add('ch-replaying');
    void el.offsetWidth;
    el.classList.remove('ch-replaying');
    el.dispatchEvent(new CustomEvent('ch:replay', { bubbles: true }));
    /* Scripted demos may listen on any element inside: each one hears it once, without bubbling. */
    for (const n of el.querySelectorAll('*')) n.dispatchEvent(new CustomEvent('ch:replay', { bubbles: false }));
    for (const n of el.querySelectorAll('[data-count-to]')) CH.countUp(n, Number(n.dataset.countTo), { from: Number(n.dataset.countFrom || 0), format: n.dataset.countFormat || 'num' });
  };

  let uid = 0;
  CH.uid = (prefix = 'ch') => `${prefix}-${(++uid).toString(36)}`;

  /* Numbers and times, written the way the design system asks. */
  const nf = new Intl.NumberFormat('zh-CN');
  const pad = (n) => String(n).padStart(2, '0');
  CH.fmt = {
    num: (n) => nf.format(n),
    bytes: (b) => (b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : b < 1073741824 ? `${(b / 1048576).toFixed(1)} MB` : `${(b / 1073741824).toFixed(1)} GB`),
    time(d, now = new Date()) {
      d = new Date(d);
      const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
      const diff = Math.round((day(now) - day(d)) / 86400000);
      const hm = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
      if (diff === 0) return `今天 ${hm}`;
      if (diff === 1) return '昨天';
      if (d.getFullYear() === now.getFullYear()) return `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    },
    full: (d) => { d = new Date(d); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; },
    dur(ms) {
      const s = Math.round(ms / 1000);
      if (s < 60) return `${s} 秒`;
      const m = Math.floor(s / 60);
      if (m < 60) return s % 60 ? `${m} 分 ${s % 60} 秒` : `${m} 分`;
      const h = Math.floor(m / 60);
      return m % 60 ? `${h} 小时 ${m % 60} 分` : `${h} 小时`;
    },
  };

  /* Read a duration token in milliseconds (0 under reduced motion). */
  CH.dur = (name, el = root) => {
    const v = getComputedStyle(el).getPropertyValue(`--${name}`).trim();
    return v.endsWith('ms') ? parseFloat(v) : v.endsWith('s') ? parseFloat(v) * 1000 : 0;
  };

  /* Run fn once, the first time el comes into view. */
  CH.inView = (el, fn, { threshold = 0.25 } = {}) => {
    if (!('IntersectionObserver' in window)) { fn(el); return; }
    let done = false;
    const once = () => { if (!done) { done = true; io.disconnect(); fn(el); } };
    const io = new IntersectionObserver((entries) => { for (const e of entries) if (e.isIntersecting) once(); }, { threshold });
    io.observe(el);
    /* A page that is not drawing at all (a background tab) never reports intersections: run anyway. */
    let drew = false;
    requestAnimationFrame(() => { drew = true; });
    setTimeout(() => { if (!drew) once(); }, 700);
  };

  /* Count a number up to its value: ease-out, tabular figures, formatted with the page's own format.
     data-count-to="1284" data-count-from="0" data-count-format="num|bytes|pct|raw" starts it when first seen. */
  const formats = { num: (n) => CH.fmt.num(Math.round(n)), raw: (n) => String(Math.round(n)), pct: (n) => `${Math.round(n)}%`, dec: (n) => n.toFixed(1), bytes: (n) => CH.fmt.bytes(n) };
  CH.countUp = (el, to, { from = 0, duration, format = 'num' } = {}) => {
    const fmt = typeof format === 'function' ? format : formats[format] || formats.num;
    const ms = duration ?? CH.dur('dur-count', el);
    cancelAnimationFrame(el._chCount);
    if (!ms || !CH.motionOK()) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 4);
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      el.textContent = fmt(from + (to - from) * ease(t));
      if (t < 1) el._chCount = requestAnimationFrame(tick);
    };
    el._chCount = requestAnimationFrame(tick);
    clearTimeout(el._chCountEnd);
    el._chCountEnd = setTimeout(() => { cancelAnimationFrame(el._chCount); el.textContent = fmt(to); }, ms + 60);
  };
  CH.init('[data-count-to]', (el) => {
    const to = Number(el.dataset.countTo);
    const opts = { from: Number(el.dataset.countFrom || 0), format: el.dataset.countFormat || 'num' };
    el.textContent = (formats[opts.format] || formats.num)(CH.motionOK() ? opts.from : to);
    CH.inView(el, () => CH.countUp(el, to, opts));
    el.addEventListener('ch:replay', () => CH.countUp(el, to, opts));
  });
  /* Gradient text sweeps once when first seen. */
  CH.init('.ch-gradtext.is-sweep', (el) => CH.inView(el, () => el.classList.add('is-seen')));

  /* Anchored placement. CSS anchor positioning does it where supported (the popover's invoker or source is its
     implicit anchor); CH.place is the fallback, and the only way to open at a point (context menus). */
  CH.anchorSupported = CSS.supports('position-area: block-end');
  CH.place = (anchor, floating, { placement = 'bottom-start', gap = 6 } = {}) => {
    const a = anchor instanceof Element ? anchor.getBoundingClientRect() : { left: anchor.x, right: anchor.x, top: anchor.y, bottom: anchor.y, width: 0, height: 0 };
    const f = floating.getBoundingClientRect();
    const vw = innerWidth, vh = innerHeight, m = 8;
    let [side, align = 'center'] = placement.split('-');
    const fits = { bottom: a.bottom + gap + f.height <= vh - m, top: a.top - gap - f.height >= m, right: a.right + gap + f.width <= vw - m, left: a.left - gap - f.width >= m };
    const flip = { bottom: 'top', top: 'bottom', left: 'right', right: 'left' };
    if (!fits[side] && fits[flip[side]]) side = flip[side];
    let x, y;
    if (side === 'bottom' || side === 'top') {
      y = side === 'bottom' ? a.bottom + gap : a.top - gap - f.height;
      x = align === 'start' ? a.left : align === 'end' ? a.right - f.width : a.left + a.width / 2 - f.width / 2;
    } else {
      x = side === 'right' ? a.right + gap : a.left - gap - f.width;
      y = align === 'start' ? a.top : align === 'end' ? a.bottom - f.height : a.top + a.height / 2 - f.height / 2;
    }
    x = Math.max(m, Math.min(x, vw - m - f.width));
    y = Math.max(m, Math.min(y, vh - m - f.height));
    floating.style.setProperty('position', 'fixed');
    floating.style.setProperty('inset', 'auto');
    floating.style.setProperty('left', `${Math.round(x)}px`);
    floating.style.setProperty('top', `${Math.round(y)}px`);
    floating.dataset.side = side;
    return side;
  };

  /* Invoker commands (commandfor / command) where the browser lacks them: the built-in popover and dialog
     commands, and custom --commands delivered as a "command" event on the target. */
  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    doc.addEventListener('click', (e) => {
      const btn = e.target.closest?.('button[commandfor]');
      if (!btn || btn.disabled) return;
      const target = doc.getElementById(btn.getAttribute('commandfor'));
      const command = btn.getAttribute('command');
      if (!target || !command) return;
      if (command.startsWith('--')) {
        const ev = new Event('command', { cancelable: true });
        ev.command = command;
        ev.source = btn;
        target.dispatchEvent(ev);
        return;
      }
      const open = target.matches?.(':popover-open');
      switch (command) {
        case 'toggle-popover': open ? target.hidePopover() : showFrom(target, btn); break;
        case 'show-popover': if (!open) showFrom(target, btn); break;
        case 'hide-popover': if (open) target.hidePopover(); break;
        case 'show-modal': if (!target.open) target.showModal(); break;
        case 'close': target.close(btn.value); break;
        case 'request-close': target.requestClose ? target.requestClose(btn.value) : target.close(btn.value); break;
      }
    });
  }
  function showFrom(pop, source) {
    try { pop.showPopover({ source }); } catch { pop.showPopover(); }
    if (!CH.anchorSupported) CH.place(source, pop, { placement: pop.dataset.placement || 'bottom-start' });
  }
  CH.showPopover = showFrom;

  /* Tooltips: popover="hint" opened by interest (hover, focus). Where interestfor is native the browser does it;
     otherwise this does, with the same delays. ARIA follows the guide: a hint that repeats the trigger's name adds
     nothing, a hint on a nameless trigger names it, any other hint describes it. */
  const nameOf = (el) => (el.getAttribute('aria-label') || el.textContent || el.getAttribute('title') || '').replace(/\s+/g, ' ').trim();
  CH.wireHints = (scope = doc) => {
    for (const trigger of scope.querySelectorAll('[interestfor]')) {
      const hint = doc.getElementById(trigger.getAttribute('interestfor'));
      if (!hint || hint.getAttribute('popover') !== 'hint' || trigger.dataset.hintWired) continue;
      trigger.dataset.hintWired = '';
      const text = hint.textContent.replace(/\s+/g, ' ').trim();
      const name = nameOf(trigger);
      if (text === name) continue;
      if (!hint.hasAttribute('role')) hint.setAttribute('role', 'tooltip');
      const opensIt = trigger.getAttribute('popovertarget') === hint.id || trigger.getAttribute('commandfor') === hint.id;
      if (!name) { if (!trigger.hasAttribute('aria-labelledby')) trigger.setAttribute('aria-labelledby', hint.id); }
      else if (opensIt) { if (!trigger.hasAttribute('aria-expanded')) { trigger.setAttribute('aria-expanded', String(hint.matches(':popover-open'))); ownedExpanded.add(trigger); } }
      else if (!trigger.hasAttribute('aria-describedby')) trigger.setAttribute('aria-describedby', hint.id);
    }
  };
  /* Toggletips: keep aria-expanded in step with the hint, whoever opened or closed it. toggle does not bubble. */
  const ownedExpanded = new Set();
  doc.addEventListener('toggle', (e) => {
    if (e.target.getAttribute?.('popover') !== 'hint') return;
    for (const t of ownedExpanded) if (t.getAttribute('interestfor') === e.target.id) t.setAttribute('aria-expanded', String(e.newState === 'open'));
  }, true);
  CH.ready(() => CH.wireHints());

  /* Native interestfor only covers links and buttons; anything else (a time, a span with tabindex) is handled here
     in every browser, and everything is handled here where the browser has no interestfor at all. */
  const nativeInterest = 'interestForElement' in HTMLButtonElement.prototype;
  const ours = (t) => t && (!nativeInterest || !t.matches('a[href], button, area'));
  {
    const SHOW = 450, HIDE = 180;
    let timer, current, currentTrigger;
    const hide = () => { if (current?.matches(':popover-open')) current.hidePopover(); current = currentTrigger = null; };
    const show = (trigger) => {
      const hint = doc.getElementById(trigger.getAttribute('interestfor'));
      if (!hint) return;
      if (current && current !== hint) hide();
      current = hint; currentTrigger = trigger;
      if (!hint.matches(':popover-open')) showFrom(hint, trigger);
    };
    const enter = (e) => {
      const found = e.target.closest?.('[interestfor]');
      const trigger = ours(found) ? found : null;
      const inHint = current && e.target.closest?.('[popover="hint"]') === current;
      clearTimeout(timer);
      if (inHint) return;
      if (!trigger) { if (current) timer = setTimeout(hide, HIDE); return; }
      if (trigger === currentTrigger) return;
      timer = setTimeout(() => show(trigger), current ? 0 : SHOW);
    };
    doc.addEventListener('pointerover', enter);
    doc.addEventListener('focusin', (e) => { const f = e.target.closest?.('[interestfor]'); const t = ours(f) ? f : null; clearTimeout(timer); if (t && e.target.matches(':focus-visible')) show(t); else if (current) hide(); });
    doc.addEventListener('focusout', (e) => { if (e.target.closest?.('[interestfor]') === currentTrigger) timer = setTimeout(hide, HIDE); });
    doc.addEventListener('keydown', (e) => { if (e.key === 'Escape' && current) { hide(); } });
    doc.addEventListener('pointerdown', (e) => { if (current && !e.target.closest?.('[popover="hint"]')) hide(); });
  }
})();
