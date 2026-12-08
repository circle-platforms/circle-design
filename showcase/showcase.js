/* 精选页的编排器：把一个画面的变化排成步骤，自动播放、暂停、单步、重播；旁边的步骤表标出每一步用的动效。 */
(() => {
  const G = (window.G = window.G || {});
  G.scene = (root, steps, { loop = true, rest = 2600 } = {}) => {
    const stage = root.querySelector('[data-scene]');
    const initial = stage.innerHTML;
    const list = root.querySelector('[data-scene-steps]');
    const playBtn = root.querySelector('[data-scene-play]');
    const meter = root.querySelector('[data-scene-meter]');
    const count = root.querySelector('[data-scene-count]');
    let i = -1, timer = 0, playing = false, wasPlaying = false, started = false;

    G.motionNames ??= JSON.parse(document.getElementById('g-motion-names')?.textContent || '{}');
    list.innerHTML = steps.map((s, n) => `<li><button type="button" data-step="${n}"><span class="g-step-n">${n + 1}</span><span class="g-step-text">${s.label}</span><span class="g-step-ms">${(s.motion || []).map((m) => `<span class="g-step-m">${G.motionNames[m] || m}</span>`).join('')}</span></button></li>`).join('');
    const $ = (sel) => stage.querySelector(sel);
    const $$ = (sel) => [...stage.querySelectorAll(sel)];
    let pending = [];
    /* A pointer that walks to what the step acts on, and presses it. */
    const cursor = () => {
      let c = stage.querySelector(':scope > .g-cursor');
      if (!c) {
        c = document.createElement('span');
        c.className = 'g-cursor';
        c.setAttribute('aria-hidden', 'true');
        c.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 3.5l13.5 8.2-6.1 1.3 3.6 6.4-2.6 1.4-3.6-6.4L5.6 18.5z"/></svg>';
        stage.append(c);
      }
      return c;
    };
    const where = (target) => {
      const el = typeof target === 'string' ? $(target) : target;
      if (!el) return null;
      const z = parseFloat(getComputedStyle(stage.closest('.g-window')).zoom) || 1;
      const sr = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
      return { x: (r.left - sr.left) / z + Math.min(r.width / z * 0.55, 60), y: (r.top - sr.top) / z + r.height / z * 0.55 };
    };
    const ctx = {
      stage, $, $$,
      later: (ms, fn) => { const t = setTimeout(fn, ms); pending.push(t); },
      point(target) { const p = where(target); if (!p) return; const c = cursor(); c.classList.add('is-shown'); c.style.setProperty('--x', `${p.x}px`); c.style.setProperty('--y', `${p.y}px`); },
      press() { const c = cursor(); c.classList.remove('is-press'); void c.offsetWidth; c.classList.add('is-press'); },
      hideCursor() { cursor().classList.remove('is-shown'); },
    };

    const render = () => {
      for (const b of list.querySelectorAll('[data-step]')) {
        const n = Number(b.dataset.step);
        b.parentElement.classList.toggle('is-done', n < i);
        b.parentElement.classList.toggle('is-now', n === i);
      }
      count.textContent = `${Math.max(0, i + 1)} / ${steps.length}`;
      meter.style.setProperty('--p', `${((i + 1) / steps.length) * 100}%`);
      playBtn.setAttribute('aria-pressed', String(playing));
      playBtn.querySelector('span').textContent = playing ? '暂停' : '播放';
      playBtn.querySelector('[data-icon-play]').toggleAttribute('hidden', playing);
      playBtn.querySelector('[data-icon-pause]').toggleAttribute('hidden', !playing);
    };
    const clearAll = () => { clearTimeout(timer); for (const t of pending) clearTimeout(t); pending = []; };
    const reset = () => {
      clearAll();
      stage.innerHTML = initial;
      CH.scan(stage);
      i = -1;
      render();
    };
    const run = (n) => {
      i = n;
      const s = steps[n];
      try { s.run(ctx); } catch (err) { console.error('[scene]', n, err); }
      render();
      const li = list.children[n];
      if (li && playing) li.scrollIntoView({ block: 'nearest' });
    };
    const schedule = () => {
      clearTimeout(timer);
      if (!playing) return;
      if (i + 1 >= steps.length) {
        if (!loop) { playing = false; render(); return; }
        timer = setTimeout(() => { reset(); schedule(); }, rest);
        return;
      }
      const wait = i < 0 ? 700 : steps[i].hold ?? 1400;
      timer = setTimeout(() => { run(i + 1); schedule(); }, wait);
    };
    /* Jump to step n: replay everything before it at once, then play n with its motion. */
    const jump = (n) => {
      reset();
      /* Fast-forward with motion off, so every step lands at once (swaps, rolls and statuses included). */
      const html = document.documentElement;
      const had = html.dataset.motion;
      html.dataset.motion = 'reduce';
      stage.classList.add('g-scene-ff');
      for (let k = 0; k < n; k++) { try { steps[k].run(ctx); } catch (err) { console.error(err); } for (const t of pending) clearTimeout(t); pending = []; steps[k].settle?.(ctx); }
      void stage.offsetWidth;
      stage.classList.remove('g-scene-ff');
      if (had === undefined) delete html.dataset.motion; else html.dataset.motion = had;
      run(n);
      schedule();
    };
    const play = () => { playing = true; started = true; render(); schedule(); };
    const pause = () => { playing = false; clearTimeout(timer); render(); };

    playBtn.addEventListener('click', () => (playing ? pause() : play()));
    root.querySelector('[data-scene-replay]').addEventListener('click', () => { reset(); play(); });
    root.querySelector('[data-scene-next]').addEventListener('click', () => { pause(); if (i + 1 < steps.length) run(i + 1); });
    root.querySelector('[data-scene-prev]').addEventListener('click', () => { pause(); if (i > 0) { const was = i - 1; jump(was); pause(); } else reset(); });
    list.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      const b = e.target.closest('[data-step]');
      if (b) { const keep = playing; jump(Number(b.dataset.step)); if (!keep) pause(); }
    });
    new IntersectionObserver((es) => {
      const v = es[0].isIntersecting;
      if (v && !started) play();
      else if (!v && playing) { wasPlaying = true; pause(); }
      else if (v && wasPlaying) { wasPlaying = false; play(); }
    }, { threshold: 0.35 }).observe(stage);
    document.addEventListener('visibilitychange', () => { if (document.hidden && playing) { wasPlaying = true; pause(); } else if (!document.hidden && wasPlaying) { wasPlaying = false; play(); } });
    /* Some embedded browsers never report intersections: start by geometry too, on load and on scroll. */
    const inSight = () => { const r = stage.getBoundingClientRect(); const seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); return seen > Math.min(r.height, innerHeight) * 0.35; };
    const kick = () => { if (!started && inSight()) play(); };
    setTimeout(kick, 900);
    addEventListener('scroll', kick, { passive: true });
    render();
  };

  /* Scenes are drawn at a fixed design size and scaled to the column, so they look the same at every width. */
  G.fit = (frame) => {
    const w = Number(frame.dataset.w || 1120);
    const resize = () => { const avail = frame.parentElement.clientWidth; frame.style.setProperty('zoom', String(Math.min(1, avail / w))); };
    new ResizeObserver(resize).observe(frame.parentElement);
    resize();
  };
  CH.ready(() => { for (const f of document.querySelectorAll('[data-fit]')) G.fit(f); });
})();
