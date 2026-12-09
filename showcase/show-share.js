/* icons: check x */
/* 分享到公共空间：选中一条已验证的知识 → 详情栏换上它，往下是版本记录 → 点“分享到公共空间…”出现预检 → 五项自动检查逐项通过 → 确认 → 页面换成“分享到公共空间记录”，新记录“已合并”浮上来，消息提示，公共空间的数字滚到新值。 */
CH.ready(() => {
  const root = document.querySelector('[data-show]');
  if (!root) return;
  const url = root.querySelector('[data-sh-url]');
  const setUrl = (path) => { if (url) url.textContent = `hub.example.com${path}`; };

  const again = (el, cls) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  /* New content comes up into focus in place (the window is zoomed to fit, so nothing here measures boxes). */
  const swapIn = (box, html) => { if (!box) return; box.innerHTML = html; CH.scan(box); for (const k of box.children) again(k, 'ch-m-swap'); };
  const tpl = (c, name) => c.$(`[${name}]`)?.innerHTML || '';
  const aside = (c) => c.$('.ch-app-side');
  const scrollTo = (c, top, instant) => { const a = aside(c); if (a) a.scrollTo({ top, behavior: instant || !CH.motionOK() ? 'instant' : 'smooth' }); };
  const select = (c) => {
    for (const r of c.$$('[data-sh-table] tbody tr')) r.classList.toggle('is-selected', r.dataset.row === '0');
    const side = c.$('[data-sh-side]');
    if (side && side.dataset.entry !== '0') { side.dataset.entry = '0'; swapIn(side, tpl(c, 'data-sh-detail')); }
  };
  const showVersions = (c, instant) => { const v = c.$('[data-sh-side] [data-sh-versions]'); if (v) scrollTo(c, Math.max(0, v.offsetTop - 160), instant); };
  const openPre = (c, instant) => {
    if (c.$('[data-sh-pre]')) return;
    c.$('[data-sh-side] .ch-inspector-foot')?.insertAdjacentHTML('beforebegin', tpl(c, 'data-sh-pre-tpl'));
    CH.scan(c.$('[data-sh-pre]'));
    const pre = c.$('[data-sh-pre]');
    if (pre) scrollTo(c, Math.max(0, pre.offsetTop - 24), instant);
  };
  /* One check: the brand comet and a sheen while it runs, then the disc pops and the tick draws itself. */
  const check = (c, i, done) => {
    const li = c.$(`[data-sh-check="${i}"]`);
    if (!li) return;
    const mark = li.querySelector('.ch-share-check-mark');
    const name = li.querySelector('.ch-share-check-text > span');
    li.dataset.state = done ? 'pass' : 'running';
    li.querySelector('.ch-share-check-state').textContent = done ? '通过' : '正在检查';
    name.classList.toggle('ch-m-sheen', !done);
    if (done) {
      mark.innerHTML = `<span class="ch-m-draw" data-vars="--len:24">${CH.icon('check', 12)}</span>`;
      CH.vars(li);
      again(mark, 'is-in');
    } else mark.innerHTML = '<span class="ch-share-spin" aria-hidden="true"></span>';
  };
  const allowed = (c) => { const b = c.$('[data-sh-confirm]'); if (b && b.getAttribute('aria-disabled') === 'true') { b.setAttribute('aria-disabled', 'false'); again(b, 'ch-m-pop'); } };
  const toast = () => `<div class="g-scene-toasts" data-sh-toasts><div class="ch-toast ch-m-pop" data-tone="pass">${CH.icon('check', 16, 'ch-toast-icon ch-m-draw')}<div class="ch-toast-body"><p class="ch-toast-text">已分享到公共空间 · 1 条</p></div><button type="button" class="ch-icon-btn ch-icon-btn--sm ch-toast-close" aria-label="关闭通知">${CH.icon('x', 14)}</button></div></div>`;
  /* After confirming, the console opens the record of shares: the details pane closes and the page is swapped in. */
  const records = (c) => {
    if (c.$('[data-sh-records]')) return;
    c.$('[data-sh-app]')?.setAttribute('data-without-inspector', '');
    swapIn(c.$('[data-sh-pane]'), tpl(c, 'data-sh-records-tpl'));
    setUrl('/console/knowledge/submissions');
  };
  const confirmShare = (c) => {
    records(c);
    if (!c.$('[data-sh-toasts]')) c.stage.insertAdjacentHTML('beforeend', toast());
    const team = c.$('[data-sh-team]');
    if (team) CH.roll(team, 1199);
  };

  G.scene(root, [
    { label: '指针移到“刷新令牌过期后返回 401，并要求重新登录”：本人的已验证条目才能勾选、才能分享到公共空间', motion: [], hold: 1200,
      run: (c) => { setUrl('/console/knowledge/space'); c.point('[data-row="0"] .ch-table-title'); } },
    { label: '选中它：选中的底色移过来，详情栏换上它的内容（来源、分享、版本记录、写入来源）', motion: ['press', 'swap'], hold: 2000,
      run: (c) => { c.press(); select(c); } },
    { label: '详情栏往下滚到“版本记录”：谁、用哪个客户端、什么时候、改了什么', motion: ['slide'], hold: 1900,
      run: (c) => { c.hideCursor(); showVersions(c, false); },
      settle: (c) => showVersions(c, true) },
    { label: '点“分享到公共空间…”：详情栏里出现“分享到公共空间预检”，写明我的原条目保留不变、公共空间新写入一条', motion: ['press', 'rise', 'slide'], hold: 1800,
      run: (c) => {
        c.point('[data-sh-side] [data-share]');
        c.later(650, () => { c.press(); openPre(c, false); c.later(300, () => c.hideCursor()); });
      },
      settle: (c) => { openPre(c, true); c.hideCursor(); } },
    { label: '五项自动检查逐项运行：品牌彗星圈转着、文字扫光，有了结果圆底弹出、描出对勾；全部通过，“确认分享到公共空间”才能点', motion: ['sheen', 'pop', 'draw'], hold: 2600,
      run: (c) => {
        for (let i = 0; i < 5; i++) {
          c.later(i * 420, () => check(c, i, false));
          c.later(i * 420 + 360, () => check(c, i, true));
        }
        c.later(5 * 420 + 120, () => allowed(c));
      },
      settle: (c) => { for (let i = 0; i < 5; i++) check(c, i, true); allowed(c); } },
    { label: '确认：页面换成“分享到公共空间记录”，消息提示弹出“已分享到公共空间 · 1 条”，导航里公共空间的数字滚到新值', motion: ['press', 'swap', 'pop', 'count'], hold: 2400,
      run: (c) => {
        c.point('[data-sh-confirm]');
        c.later(650, () => { c.press(); confirmShare(c); c.later(220, () => c.hideCursor()); });
      },
      settle: (c) => { confirmShare(c); c.hideCursor(); } },
    { label: '新记录浮上来并亮一下：已合并 · 接口规范 › 认证；我的原条目仍是仅自己可见', motion: ['rise', 'flash'], hold: 2400,
      run: (c) => again(c.$('[data-sh-new]'), 'is-new') },
    { label: '消息提示到时间自己收起', motion: ['out'], hold: 1600,
      run: (c) => {
        c.$('[data-sh-toasts] .ch-toast')?.classList.add('g-sh-out');
        c.later(220, () => c.$('[data-sh-toasts]')?.remove());
      },
      settle: (c) => c.$('[data-sh-toasts]')?.remove() },
  ]);
});
