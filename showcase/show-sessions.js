/* icons: */
/* 会话总览（提议）：四块只写名称和数字；点“错误”只留出错的会话，“查看全部会话”恢复；一个会话来了新结果滑到最上面；
   点进会话看事件，再点一个事件，详情栏写结果、检查项结果、来源、调用记录和被拒绝的调用。 */
CH.ready(() => {
  const root = document.querySelector('[data-show]');
  if (!root) return;

  const again = (el, cls) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const swapText = (el, text) => { if (!el) return; el.textContent = text; again(el, 'ch-m-swap'); };
  const COUNTS = { all: 24, running: 3, done: 19, error: 2 };
  const WORD = { all: '', running: '进行中的', done: '已完成的', error: '出错的' };
  /* The address bar sits outside the stage: it is found from the scene root, and step 1 sets it back for every replay. */
  const urlEl = root.querySelector('[data-ss-url]');
  const setUrl = (c, path, now) => {
    if (!urlEl) return;
    if (now) urlEl.textContent = `hub.example.com${path}`; else swapText(urlEl, `hub.example.com${path}`);
  };

  /* Rows glide from where they were to where they are now. */
  const reorder = (list, change) => {
    const before = new Map([...list.children].map((k) => [k, k.getBoundingClientRect().top]));
    change();
    if (!CH.motionOK()) return;
    const z = parseFloat(getComputedStyle(list.closest('.g-window')).zoom) || 1;
    for (const k of list.children) {
      const b = before.get(k);
      if (b === undefined) continue;
      const dy = (b - k.getBoundingClientRect().top) / z;
      if (Math.abs(dy) > 0.5) k.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: CH.dur('dur-slow') * 1.5, easing: 'cubic-bezier(.65, 0, .25, 1)' });
    }
  };

  /* Show the sessions of one state (or all): the box moves to that tile, the other rows fold away, the title, the
     address and the “查看全部会话” link follow. `now` lands it at once (jumping to a later step). */
  const filter = (c, key, now) => {
    for (const t of c.$$('[data-ss-state]')) t.toggleAttribute('aria-current', t.dataset.ssState === key);
    c.$(`[data-ss-state="${key}"]`)?.setAttribute('aria-current', 'true');
    for (const r of c.$$('[data-ss-s]')) {
      const keep = key === 'all' || r.dataset.ssS === key;
      if (keep && r.hidden) { r.hidden = false; r.classList.remove('is-leaving'); if (!now) again(r, 'ch-m-rise'); }
      else if (!keep && !r.hidden) {
        if (now || !CH.motionOK()) r.hidden = true;
        else { r.classList.add('is-leaving'); c.later(200, () => { r.hidden = true; r.classList.remove('is-leaving'); }); }
      }
    }
    const n = c.$(`[data-ss-n="${key}"]`)?.dataset.ssV || String(COUNTS[key]);
    const text = `近 7 天 · ${n} 个${WORD[key]}会话`;
    if (now) c.$('[data-ss-caption]').textContent = text; else swapText(c.$('[data-ss-caption]'), text);
    c.$('[data-ss-all]').hidden = key === 'all';
    c.$('[data-ss-more]').hidden = key !== 'all';
    setUrl(c, key === 'all' ? '/console/overview' : `/console/sessions?state=${key}`, now);
  };
  const settleRows = (c) => { for (const r of c.$$('[data-ss-s]')) r.classList.remove('is-leaving'); };

  const openSession = (c) => {
    c.$('[data-ss-view="overview"]').hidden = true;
    const view = c.$('[data-ss-view="session"]');
    view.hidden = false;
    again(view, 'ch-m-swap');
    setUrl(c, '/console/sessions/2f81c0');
  };
  const openEvent = (c) => {
    c.$('[data-ss-app]').removeAttribute('data-without-inspector');
    const side = c.$('[data-ss-side]');
    side.hidden = false;
    again(side, 'is-entering');
    for (const r of c.$$('[data-ss-event]')) r.classList.toggle('g-ss-picked', r.dataset.ssEvent === '3');
    setUrl(c, '/console/sessions/2f81c0?event=3');
  };

  G.scene(root, [
    { label: '四块只写名称和数字：会话 24 个，进行中 3、已完成 19、错误 2，三个加起来正好 24', motion: ['count'], hold: 2000,
      run: (c) => { setUrl(c, '/console/overview', true); for (const [key, n] of Object.entries(COUNTS)) { const el = c.$(`[data-ss-n="${key}"]`); if (el) { el.textContent = '0'; CH.roll(el, n); } } } },
    { label: '指针点“错误”：选中框移过去，列表只留 2 个出错的会话，标题换成“近 7 天 · 2 个出错的会话”，地址带上状态，可以收藏和转发', motion: ['press', 'glide', 'out', 'swap'], hold: 2400,
      run: (c) => { c.point('[data-ss-state="error"] .ch-tile-label'); c.later(650, () => { c.press(); filter(c, 'error'); }); },
      settle: (c) => { filter(c, 'error', true); settleRows(c); } },
    { label: '点“查看全部会话”：其余会话浮回来，选中框回到“会话”', motion: ['press', 'rise', 'glide'], hold: 1900,
      run: (c) => { c.point('[data-ss-all] a'); c.later(650, () => { c.press(); filter(c, 'all'); }); },
      settle: (c) => filter(c, 'all', true) },
    { label: '王五在 Circle 里回应了两项请求，结果交了上来：那一行原地换成“已完成”，滑到最上面并高亮一次；进行中滚到 2，已完成滚到 20', motion: ['swap', 'reorder', 'flash', 'count'], hold: 2600,
      run: (c) => {
        c.hideCursor();
        const row = c.$('[data-ss-row="check"]');
        const list = c.$('[data-ss-rows]');
        if (!row || !list) return;
        row.dataset.ssS = 'done';
        const result = row.querySelector('.ch-session-result');
        result.innerHTML = '<span class="ch-badge ch-badge--pass"><span class="ch-dot ch-dot--pass ch-m-blip"></span>已完成</span><span class="ch-session-why ch-m-fade">已交付</span>';
        swapText(row.querySelector('.ch-session-when'), '今天 15:57');
        reorder(list, () => list.querySelector('.ch-session-cols').after(row));
        again(row, 'is-new');
        const running = c.$('[data-ss-n="running"]'); running.dataset.ssV = '2'; CH.roll(running, 2);
        const done = c.$('[data-ss-n="done"]'); done.dataset.ssV = '20'; CH.roll(done, 20);
        swapText(c.$('[data-ss-at]'), '今天 15:57');
      } },
    { label: '点进李四那个出错的会话：页面换成会话详情，三次运行是三个事件，页头写谁、用的客户端和结果；标题怎么来的写在下面', motion: ['press', 'swap'], hold: 2400,
      run: (c) => { c.point('[data-ss-row="script"] .ch-session-title'); c.later(650, () => { c.press(); openSession(c); }); },
      settle: (c) => openSession(c) },
    { label: '点第 3 个事件：右侧详情栏写出结果、检查项结果、读了哪些来源、调用记录和被拒绝的调用', motion: ['press', 'swap'], hold: 2600,
      run: (c) => { c.point('[data-ss-event="3"] .ch-card-row-title'); c.later(650, () => { c.press(); openEvent(c); }); },
      settle: (c) => openEvent(c) },
    { label: '被拒绝的调用原样写错误码、说明和修正办法；要重来只能回到客户端，页面只写在哪里做，不放按钮', motion: ['flash'], hold: 3400,
      run: (c) => {
        const refusal = c.$('[data-ss-side] .ch-refusals');
        c.point('[data-ss-side] .ch-refusals-code');
        c.later(500, () => { again(refusal, 'ch-m-flash'); again(c.$('.g-ss-where'), 'ch-m-flash'); c.hideCursor(); });
      },
      settle: (c) => c.hideCursor() },
  ]);
});
