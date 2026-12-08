/* icons: check x loader-circle */
/* 分享到公共空间：选中一条知识 → 详情栏换上它 → 点“分享到公共空间…”出现预检 → 自动检查逐项通过 → 确认 → 消息提示、公共空间的数字滚动、分享一节多出合并记录。 */
CH.ready(() => {
  const root = document.querySelector('[data-show]');
  if (!root) return;

  const again = (el, cls) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  /* New content comes up into focus in place (the window is zoomed to fit, so nothing here measures boxes). */
  const swapIn = (box, html) => { if (!box) return; box.innerHTML = html; CH.scan(box); for (const k of box.children) again(k, 'ch-m-swap'); };
  const tpl = (c, name) => c.$(`[${name}]`)?.innerHTML || '';
  const aside = (c) => c.$('.ch-app-side');
  const scrollTo = (c, top) => { const a = aside(c); if (a) a.scrollTo({ top, behavior: CH.motionOK() ? 'smooth' : 'instant' }); };
  const badge = (tone, text) => `<span class="ch-badge ch-badge--${tone}"><span class="ch-dot ch-dot--${tone} ch-m-blip"></span><span class="ch-m-fade">${text}</span></span>`;
  const select = (c) => {
    for (const r of c.$$('[data-sh-table] tbody tr')) r.classList.toggle('is-selected', r.dataset.row === '0');
    const side = c.$('[data-sh-side]');
    if (side && side.dataset.entry !== '0') { side.dataset.entry = '0'; swapIn(side, tpl(c, 'data-sh-detail')); }
  };
  const openPre = (c, instant) => {
    if (c.$('[data-sh-pre]')) return;
    c.$('[data-sh-side] .ch-inspector-foot')?.insertAdjacentHTML('beforebegin', tpl(c, 'data-sh-pre-tpl'));
    const pre = c.$('[data-sh-pre]');
    const a = aside(c);
    if (pre && a) {
      const top = Math.max(0, pre.offsetTop - 24);
      if (instant) a.scrollTop = top; else scrollTo(c, top);
    }
  };
  const check = (c, i, ok) => {
    const cell = c.$(`[data-sh-check="${i}"] [data-sh-state]`);
    if (!cell) return;
    cell.innerHTML = ok ? badge('pass', '通过') : `<span class="g-sh-spin" aria-label="检查中">${CH.icon('loader-circle', 14, 'ch-spinning')}</span>`;
  };
  const allowed = (c) => { const b = c.$('[data-sh-confirm]'); if (b && b.getAttribute('aria-disabled') === 'true') { b.setAttribute('aria-disabled', 'false'); again(b, 'ch-m-pop'); } };
  const toast = () => `<div class="g-scene-toasts" data-sh-toasts><div class="ch-toast ch-m-pop" data-tone="pass">${CH.icon('check', 16, 'ch-toast-icon ch-m-draw')}<div class="ch-toast-body"><p class="ch-toast-text">已分享到公共空间 · 1 条</p><p class="ch-toast-hint">我的原条目保留不变</p></div><button type="button" class="ch-icon-btn ch-icon-btn--sm ch-toast-close" aria-label="关闭通知">${CH.icon('x', 14)}</button></div></div>`;
  const merge = (c) => {
    if (c.$('[data-sh-merged]')) return;
    c.$('[data-sh-pre]')?.remove();
    const share = [...c.$$('[data-sh-side] .ch-section')].find((s) => s.querySelector('.ch-section-label')?.textContent === '分享');
    share?.insertAdjacentHTML('beforeend', tpl(c, 'data-sh-merged-tpl'));
    return share;
  };

  G.scene(root, [
    { label: '指针移到“刷新令牌过期后返回 401，并要求重新登录”', motion: [], hold: 900,
      run: (c) => c.point('[data-row="0"] .ch-table-title') },
    { label: '选中它：选中的底色移过来，详情栏换上它的内容（来源、分享）', motion: ['press', 'swap'], hold: 1900,
      run: (c) => { c.press(); select(c); } },
    { label: '点“分享到公共空间…”：详情栏里出现“分享到公共空间预检”，并滚到它', motion: ['press', 'rise', 'slide'], hold: 1500,
      run: (c) => {
        c.point('[data-sh-side] [data-share]');
        c.later(650, () => { c.press(); openPre(c, false); c.later(300, () => c.hideCursor()); });
      },
      settle: (c) => { openPre(c, true); c.hideCursor(); } },
    { label: '自动检查逐项运行：先转圈，再换成“通过”；全部通过，“确认分享到公共空间”才能点', motion: ['progress', 'blip', 'pop'], hold: 2400,
      run: (c) => {
        for (let i = 0; i < 5; i++) {
          c.later(i * 380, () => check(c, i, false));
          c.later(i * 380 + 300, () => check(c, i, true));
        }
        c.later(5 * 380 + 120, () => allowed(c));
      },
      settle: (c) => { for (let i = 0; i < 5; i++) check(c, i, true); allowed(c); } },
    { label: '确认：预检收起，右下角弹出“已分享到公共空间 · 1 条”，导航里公共空间的数字滚到新值', motion: ['press', 'out', 'pop', 'count'], hold: 2000,
      run: (c) => {
        c.point('[data-sh-confirm]');
        c.later(650, () => {
          c.press();
          c.$('[data-sh-pre]')?.classList.add('g-sh-out');
          c.stage.insertAdjacentHTML('beforeend', toast());
          const team = c.$('[data-sh-team]');
          if (team) CH.roll(team, 1199);
          c.later(220, () => c.hideCursor());
        });
      },
      settle: (c) => {
        c.$('[data-sh-pre]')?.classList.add('g-sh-out');
        if (!c.$('[data-sh-toasts]')) c.stage.insertAdjacentHTML('beforeend', toast());
        const team = c.$('[data-sh-team]');
        if (team) CH.roll(team, 1199);
        c.hideCursor();
      } },
    { label: '“分享”一节多出一行：已合并 · 公共空间 · 接口规范 › 认证；我的原条目仍是仅自己可见', motion: ['rise'], hold: 2000,
      run: (c) => {
        const share = merge(c);
        if (share) scrollTo(c, Math.max(0, share.offsetTop - 120));
      } },
    { label: '消息提示到时间自己收起', motion: ['out'], hold: 1500,
      run: (c) => {
        const t = c.$('[data-sh-toasts] .ch-toast');
        t?.classList.add('g-sh-out');
        c.later(220, () => c.$('[data-sh-toasts]')?.remove());
      },
      settle: (c) => c.$('[data-sh-toasts]')?.remove() },
  ]);
});
