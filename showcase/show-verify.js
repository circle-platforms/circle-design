/* icons: */
/* 验证一次运行：请求得到回应、各要求项逐行判定（模型判断的闪星）、任务结果原地换成已交付，再切到条目页签。 */
CH.ready(() => {
  const root = document.querySelector('[data-show]');
  if (!root) return;

  const again = (el, cls) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const setBadge = (el, tone, text) => {
    if (!el) return;
    el.className = `ch-badge ch-badge--${tone}`;
    el.innerHTML = `<span class="ch-dot ch-dot--${tone} ch-m-blip"></span><span class="ch-m-fade">${text}</span>`;
  };
  /* New content comes up into focus in place (the window is zoomed to fit, so nothing here measures boxes). */
  const swapIn = (box, html) => { if (!box) return; box.innerHTML = html; CH.scan(box); for (const k of box.children) again(k, 'ch-m-swap'); };
  const OWE_DONE = '<p class="ch-card-note">没有等待回应中的请求。</p>';
  const judge = (c, row) => {
    const cell = row.querySelector('[data-v-out]');
    if (!cell || cell.dataset.done) return;
    cell.dataset.done = '1';
    cell.innerHTML = `<span class="ch-m-swap">${cell.dataset.vOut}</span>`;
    if (row.hasAttribute('data-v-judged') && CH.motionOK() && typeof CH.twinkle === 'function') CH.twinkle(cell, { count: 4 });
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
    { label: '客户端回应了两条请求：逐条收起，换成“没有等待回应中的请求。”，页签上的数字滚到 0', motion: ['out', 'swap', 'count'], hold: 1900,
      run: (c) => {
        c.$$('[data-v-ask]').forEach((li, i) => c.later(i * 160, () => li.classList.add('g-vr-out')));
        c.later(520, () => {
          const t = c.$('[data-v-owe-title]');
          if (t) { t.textContent = '还需处理'; again(t, 'ch-m-swap'); }
          const box = c.$('[data-v-owe]');
          swapIn(box, OWE_DONE);
        });
        const n = c.$('[data-v-asks]');
        if (n) CH.roll(n, 0);
      },
      settle: (c) => {
        const t = c.$('[data-v-owe-title]');
        if (t) t.textContent = '还需处理';
        const box = c.$('[data-v-owe]');
        if (box) box.innerHTML = OWE_DONE;
      } },
    { label: 'Hub 逐条判定：各要求项的结果一行一行换上，由模型判断的几项闪一下星', motion: ['swap', 'twinkle'], hold: 2600,
      run: (c) => {
        c.hideCursor();
        c.$$('[data-v-req]').forEach((row, i) => c.later(i * 230, () => judge(c, row)));
      },
      settle: (c) => c.$$('[data-v-req]').forEach((row) => judge(c, row)) },
    { label: '主角登场：任务结果原地换成“已交付”，圆点跳变，回执一句浮现', motion: ['blip', 'swap', 'rise'], hold: 2400,
      run: (c) => {
        setBadge(c.$('[data-v-state]'), 'pass', '已交付');
        const p = c.$('[data-v-headline]');
        if (p) { p.className = 'g-vr-headline ch-m-rise'; p.innerHTML = '<strong>回执：已受理；结果分类：已交付 17，已拒收 0，派发结果未确认 0，未完成 0；无结论 0</strong>'; }
      } },
    { label: '指针点“条目 17”：选中块滑过去', motion: ['press', 'glide'], hold: 800,
      run: (c) => {
        c.point('[data-v-tab="items"]');
        c.later(650, () => { c.press(); toItems(c); });
      },
      settle: (c) => toItems(c) },
    { label: '条目页签换上：17 个条目都已交付，逐行浮现', motion: ['swap', 'rise'], hold: 2000,
      run: (c) => { c.hideCursor(); items(c); } },
    { label: '指针移到 TC-004：这一条满足全部 7 项要求，整行高亮一次', motion: ['flash'], hold: 2000,
      run: (c) => {
        c.point('[data-v-pick] .ch-card-row-title');
        c.later(600, () => again(c.$('[data-v-pick]'), 'ch-m-flash'));
      } },
  ]);
});
