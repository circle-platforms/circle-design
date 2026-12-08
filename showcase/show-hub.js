/* icons: */
/* Hub 实时总览：请求得到回应、结果交上来、状态原地换新、这一行按先后滑下去、新任务浮进来、图表长高，最后换成 30 天。 */
CH.ready(() => {
  const root = document.querySelector('[data-show]');
  if (!root) return;

  const again = (el, cls) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const swapText = (el, text) => { if (!el) return; el.textContent = text; again(el, 'ch-m-swap'); };
  const roll = (el, n) => { if (el) CH.roll(el, n); };
  const setBadge = (el, tone, text) => {
    if (!el) return;
    el.className = `ch-badge ch-badge--${tone}`;
    el.innerHTML = `<span class="ch-dot ch-dot--${tone} ch-m-blip"></span><span class="ch-m-fade">${text}</span>`;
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
  const spec = (x, values) => ({ type: 'bar', table: false, height: 120, unit: '次', x, series: [{ name: '运行', values }] });
  const WEEK = ['12/2', '12/3', '12/4', '12/5', '12/6', '12/7', '12/8'];
  const MONTH = Array.from({ length: 30 }, (_, i) => { const d = new Date(2026, 10, 9 + i); return `${d.getMonth() + 1}/${d.getDate()}`; });
  const MONTH_V = [12, 18, 9, 4, 0, 16, 21, 19, 14, 6, 2, 17, 23, 20, 15, 11, 3, 1, 19, 25, 18, 13, 8, 2, 14, 22, 9, 3, 0, 44];
  const fig = (c) => c.$('[data-h-chart]');
  const chart = (c, x, v) => { const f = fig(c); if (f && CH.chart?.update) CH.chart.update(f, spec(x, v)); };
  const parts = (c, values) => c.$$('[data-h-parts] .ch-parts-seg').forEach((s, i) => s.style.setProperty('--v', values[i]));
  const n = (c, key) => c.$(`[data-h-n="${key}"]`);
  const newRow = `<a class="ch-card-row is-new" href="#" data-h-row="new"><span class="ch-card-row-main"><span class="ch-card-row-title">用例补全</span><span class="ch-card-row-meta">孙七 · 今天 15:58</span></span><span class="ch-card-row-end"><span class="ch-badge ch-badge--info"><span class="ch-dot ch-dot--info"></span>等待提交中</span></span></a>`;

  G.scene(root, [
    { label: '“需要处理”的第一行：生成用例还在等待提交中，有 2 项请求等待回应中', motion: [], hold: 1200,
      run: (c) => c.point('[data-h-row="lead"] .ch-card-row-title') },
    { label: '客户端回应了请求：行尾那句淡出，“等待回应中的请求”滚到 0，圆点变成空心', motion: ['out', 'count'], hold: 1700,
      run: (c) => {
        const owe = c.$('[data-h-owe]');
        owe?.classList.add('g-hub-out');
        c.later(220, () => owe?.remove());
        roll(n(c, 'asked'), 0);
        const tile = n(c, 'asked')?.closest('.ch-tile');
        const dot = tile?.querySelector('.ch-tile-label .ch-dot');
        if (dot) { dot.className = 'ch-dot ch-dot--pending ch-m-blip'; }
        const note = c.$('[data-h-asked-note]');
        note?.classList.add('g-hub-out');
        c.later(220, () => note?.remove());
      },
      settle: (c) => { c.$('[data-h-owe]')?.remove(); c.$('[data-h-asked-note]')?.remove(); } },
    { label: '结果交到 Hub：状态原地换成“已交付”，圆点跳变，整行高亮一次', motion: ['swap', 'blip', 'flash'], hold: 2000,
      run: (c) => {
        const row = c.$('[data-h-row="lead"]');
        setBadge(c.$('[data-h-badge]'), 'pass', '已交付');
        row?.querySelector('.ch-card-row-end')?.insertAdjacentHTML('beforeend', '<span class="ch-m-fade">17 / 17 个条目已交付</span>');
        again(row, 'ch-m-flash');
        roll(c.$('[data-h-awaiting]'), 1);
      } },
    { label: '数字跟着变：已交付条目滚到 103 / 109，运行次数加一，截至时间换新', motion: ['count', 'swap'], hold: 1700,
      run: (c) => {
        roll(n(c, 'delivered'), 103);
        roll(c.$('[data-h-items]'), 109);
        roll(c.$('[data-h-runs]'), 87);
        swapText(c.$('[data-h-at]'), '今天 15:57');
      } },
    { label: '这一行不再需要处理：按先后滑到已交付的任务前面，其余上移', motion: ['reorder'], hold: 1800,
      run: (c) => {
        c.hideCursor();
        const list = c.$('[data-h-rows]');
        const lead = c.$('[data-h-row="lead"]');
        const review = c.$('[data-h-row="review"]');
        if (list && lead && review) reorder(list, () => list.insertBefore(lead, review));
      } },
    { label: '新任务开始：一行浮进它该在的位置并高亮一次，最后一行收起，任务数加一', motion: ['rise', 'flash', 'out', 'count'], hold: 2000,
      run: (c) => {
        const list = c.$('[data-h-rows]');
        if (!list) return;
        const last = c.$('[data-h-row="last"]');
        reorder(list, () => list.children[0].insertAdjacentHTML('afterend', newRow));
        last?.classList.add('g-hub-out');
        c.later(240, () => last?.remove());
        roll(n(c, 'tasks'), 13);
        roll(c.$('[data-h-awaiting]'), 2);
      },
      settle: (c) => c.$('[data-h-row="last"]')?.remove() },
    { label: '每日运行今天这一柱长高，检查项结果的通过段变长', motion: ['grow', 'count'], hold: 1800,
      run: (c) => {
        chart(c, WEEK, [14, 22, 9, 3, 0, 31, 44]);
        parts(c, [431, 23, 9]);
        roll(c.$('[data-h-check="pass"]'), 431);
        roll(c.$('[data-h-check="total"]'), 463);
      } },
    { label: '指针点“30 天”：选中块滑过去', motion: ['press', 'glide'], hold: 900,
      run: (c) => {
        c.point('[data-days="30"]');
        c.later(650, () => {
          c.press();
          for (const a of c.$$('[data-h-period] > a')) a.toggleAttribute('aria-current', a.dataset.days === '30');
          c.$('[data-days="30"]')?.setAttribute('aria-current', 'page');
        });
      },
      settle: (c) => { for (const a of c.$$('[data-h-period] > a')) a.removeAttribute('aria-current'); c.$('[data-days="30"]')?.setAttribute('aria-current', 'page'); } },
    { label: '换成最近 30 天：说明一句模糊交叉换新，四个数字滚到新值，柱子换成 30 根', motion: ['swap', 'count', 'grow'], hold: 3000,
      run: (c) => {
        c.hideCursor();
        for (const s of c.$$('[data-h-scope]')) swapText(s, '最近 30 天');
        roll(c.$('[data-h-runs]'), 112);
        roll(n(c, 'tasks'), 38);
        roll(n(c, 'delivered'), 352);
        roll(c.$('[data-h-items]'), 371);
        roll(n(c, 'pending'), 7);
        chart(c, MONTH, MONTH_V);
        parts(c, [1604, 71, 25]);
        roll(c.$('[data-h-check="pass"]'), 1604);
        roll(c.$('[data-h-check="fail"]'), 71);
        roll(c.$('[data-h-check="unknown"]'), 25);
        roll(c.$('[data-h-check="total"]'), 1700);
      } },
  ]);
});
