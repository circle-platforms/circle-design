/* icons: */
/* 一次运行的页面：两条请求得到回应、验收要求一行行换上各条目的结果（模型判断的写“满足（未确认）”并闪星）、
   任务结果原地换成“已交付”并写出未决项，再切到条目页签。 */
CH.ready(() => {
  const root = document.querySelector('[data-show]');
  if (!root) return;

  const again = (el, cls) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  /* New content comes up into focus in place (the window is zoomed to fit, so nothing here measures boxes). */
  const swapIn = (box, html) => { if (!box) return; box.innerHTML = html; CH.scan(box); for (const k of box.children) again(k, 'ch-m-swap'); };
  const OWE_DONE = '<p class="ch-run-note">没有等待回应中的请求。</p>';
  const RESULT = '<span class="ch-badge ch-badge--warn"><span class="ch-dot ch-dot--warn" aria-hidden="true"></span>已交付</span><span class="ch-badge ch-badge--pending"><span class="ch-dot ch-dot--pending" aria-hidden="true"></span>34 项未决</span>';
  const HEADLINE = '<strong>回执：已受理；结果分类：已交付 17，已拒收 0，派发结果未确认 0，未完成 0；无结论 0</strong>';
  const answered = (c) => {
    const t = c.$('[data-v-owe-title]');
    if (t && t.textContent !== '还需处理') t.textContent = '还需处理';
    const box = c.$('[data-v-owe]');
    if (box && !box.querySelector('.ch-run-note')) box.innerHTML = OWE_DONE;
  };
  const judge = (row) => {
    const cell = row.querySelector('[data-v-out]');
    if (!cell || cell.dataset.done) return;
    cell.dataset.done = '1';
    cell.innerHTML = `<span class="ch-m-swap">${cell.dataset.vOut}</span>`;
  };
  /* The result card refreshes in place; run-header's own script brings the new label and headline in. */
  const result = (c) => {
    const state = c.$('[data-v-state]');
    if (state && !state.querySelector('.ch-badge--warn')) state.innerHTML = RESULT;
    const p = c.$('[data-v-headline]');
    if (p && !p.classList.contains('ch-run-headline')) {
      const next = document.createElement('p');
      next.className = 'ch-run-headline';
      next.dataset.vHeadline = '';
      next.innerHTML = HEADLINE;
      p.replaceWith(next);
    }
  };
  const items = (c) => {
    const tpl = c.$('[data-v-items-tpl]');
    const body = c.$('[data-v-body]');
    if (!tpl || !body || body.querySelector('[data-v-item]')) return;
    swapIn(body, tpl.innerHTML);
    c.$$('[data-v-item]').forEach((r, i) => { r.classList.add('ch-m-rise'); r.style.setProperty('--i', String(i + 2)); });
  };
  const toItems = (c) => {
    for (const a of c.$$('[data-v-tab]')) a.removeAttribute('aria-current');
    c.$('[data-v-tab="items"]')?.setAttribute('aria-current', 'page');
  };

  G.scene(root, [
    { label: '指针移到“还需处理”：还有 2 条请求等待回应中', motion: [], hold: 1100,
      run: (c) => c.point('[data-v-owe-title]') },
    { label: '接收人在客户端里回应了两条请求：逐条收起，换成“没有等待回应中的请求。”，页签上的请求数滚到 0', motion: ['out', 'swap', 'count'], hold: 1900,
      run: (c) => {
        c.$$('[data-v-ask]').forEach((li, i) => c.later(i * 160, () => li.classList.add('g-vr-out')));
        c.later(520, () => answered(c));
        const n = c.$('[data-v-asks]');
        if (n) CH.roll(n, 0);
      },
      settle: (c) => answered(c) },
    { label: 'Hub 核对提交：验收要求一行行换上“各条目的结果”，模型判断的两项写“满足（未确认）”', motion: ['swap'], hold: 2600,
      run: (c) => {
        c.hideCursor();
        c.$$('[data-v-req]').forEach((row, i) => c.later(i * 230, () => judge(row)));
      },
      settle: (c) => c.$$('[data-v-req]').forEach((row) => judge(row)) },
    { label: '主角登场：任务结果原地换成“已交付”，圆点跳变，旁边弹出“34 项未决”（模型判断的要求项还未确认），结论一句浮现', motion: ['swap', 'blip', 'pop', 'rise'], hold: 2600,
      run: (c) => result(c) },
    { label: '指针点“条目 17”：选中块滑过去', motion: ['press', 'glide'], hold: 800,
      run: (c) => {
        c.point('[data-v-tab="items"]');
        c.later(650, () => { c.press(); toItems(c); });
      },
      settle: (c) => toItems(c) },
    { label: '条目页签换上：结果分类一句、“已交付的结果（已交付，17）”，条目逐行浮现，每种检查方式一格', motion: ['swap', 'rise', 'grow'], hold: 2000,
      run: (c) => { c.hideCursor(); items(c); } },
    { label: '指针移到“刷新令牌过期后要求重新登录”：引用校验通过，整行高亮一次', motion: ['flash'], hold: 2000,
      run: (c) => {
        c.point('[data-v-pick] .ch-item-name');
        c.later(600, () => again(c.$('[data-v-pick]'), 'ch-m-flash'));
      } },
  ]);
});
