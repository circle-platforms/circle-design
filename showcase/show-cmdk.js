/* icons: */
/* ⌘K 搜索：⌘K 把光标放进导航里的搜索框，输入“认证”回车，主区换成搜索页、结果逐行浮现，换成公共空间再搜，结果收起重排，点开一条进入它的页面。 */
CH.ready(() => {
  const root = document.querySelector('[data-show]');
  if (!root) return;

  const again = (el, cls) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const swapText = (el, text) => { if (!el) return; el.textContent = text; again(el, 'ch-m-swap'); };
  /* New content comes up into focus in place (the window is zoomed to fit, so nothing here measures boxes). */
  const swapIn = (box, html) => { if (!box) return; box.innerHTML = html; CH.scan(box); for (const k of box.children) again(k, 'ch-m-swap'); };
  const tpl = (c, name) => c.$(`[${name}]`)?.innerHTML || '';
  /* The address sits in the window's bar, outside the scene: each run starts it over. */
  const url = (c) => c.stage.closest('.g-window')?.querySelector('[data-ck-url]');
  const field = (c) => c.$('.ch-nav-find .ch-input');
  const input = (c) => c.$('.ch-nav-find input');
  const keys = (c, html) => {
    const k = c.$('[data-ck-keys]');
    if (!k) return;
    if (html) k.innerHTML = html;
    k.classList.remove('is-on'); void k.offsetWidth; k.classList.add('is-on');
    c.later(900, () => k.classList.remove('is-on'));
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
  const toSearch = (c) => {
    if (c.$('[data-ck-hits]')) return;
    swapText(url(c), 'hub.example.com/console/search?q=认证');
    c.$('.ch-nav-item[aria-current]')?.removeAttribute('aria-current');
    field(c)?.classList.remove('g-ck-focus');
    const i = input(c);
    if (i) i.value = '';
    swapIn(c.$('[data-ck-pane]'), tpl(c, 'data-ck-search'));
  };
  const narrow = (c) => {
    const body = c.$('[data-ck-hits]');
    if (!body) return;
    reorder(body, () => { for (const r of c.$$('[data-ck-hits] tr[data-team="0"]')) r.remove(); });
  };

  G.scene(root, [
    { label: '按下 ⌘K：光标跳进导航里的搜索框，焦点环亮起，快捷键提示让位', motion: ['press', 'ring'], hold: 1600,
      run: (c) => {
        const u = url(c);
        if (u) u.textContent = 'hub.example.com/console';
        keys(c, '<kbd>⌘</kbd><kbd>K</kbd>');
        c.later(380, () => field(c)?.classList.add('g-ck-focus'));
      },
      settle: (c) => { const u = url(c); if (u) u.textContent = 'hub.example.com/console'; field(c)?.classList.add('g-ck-focus'); c.$('[data-ck-keys]')?.classList.remove('is-on'); } },
    { label: '逐字输入“认证”', motion: [], hold: 1200,
      run: (c) => {
        c.later(0, () => { const i = input(c); if (i) i.value = '认'; });
        c.later(280, () => { const i = input(c); if (i) i.value = '认证'; });
      },
      settle: (c) => { const i = input(c); if (i) i.value = '认证'; } },
    { label: '回车：地址栏换成搜索页，主区换成“‘认证’的查找结果”，知识全文搜索的结果逐行浮现', motion: ['press', 'swap', 'rise'], hold: 2300,
      run: (c) => {
        keys(c, '<kbd>回车</kbd>');
        c.later(320, () => toSearch(c));
      },
      settle: (c) => { toSearch(c); c.$('[data-ck-keys]')?.classList.remove('is-on'); } },
    { label: '下面按任务、发布内容、记录、成员分节，数量滚到结果数；没有匹配的一节写“没有匹配的记录”', motion: ['count'], hold: 1500,
      run: (c) => {
        for (const [k, v] of [['tasks', 2], ['packs', 1]]) { const el = c.$(`[data-ck-n="${k}"]`); if (el) CH.roll(el, v); }
      } },
    { label: '指针点“知识范围”，换成“公共空间”', motion: ['press', 'swap'], hold: 1300,
      run: (c) => {
        c.point('[data-ck-scope-box]');
        c.later(650, () => { c.press(); swapText(c.$('[data-ck-scope]'), '公共空间'); });
      },
      settle: (c) => { const s = c.$('[data-ck-scope]'); if (s) s.textContent = '公共空间'; } },
    { label: '点“搜索”：不在公共空间的两条收起，其余上移补齐', motion: ['press', 'out', 'reorder'], hold: 1900,
      run: (c) => {
        c.point('[data-ck-go]');
        c.later(650, () => {
          c.press();
          swapText(url(c), 'hub.example.com/console/search?q=认证&scope=team');
          for (const r of c.$$('[data-ck-hits] tr[data-team="0"]')) r.classList.add('g-ck-out');
          c.later(230, () => narrow(c));
        });
      },
      settle: (c) => { const u = url(c); if (u) u.textContent = 'hub.example.com/console/search?q=认证&scope=team'; narrow(c); } },
    { label: '指针移到第一条结果上：整行悬停底色', motion: [], hold: 900,
      run: (c) => {
        c.point('[data-ck-hit="0"] .ch-table-title');
        c.$('[data-ck-hit="0"]')?.classList.add('g-ck-hover');
      } },
    { label: '点开：页面换成它所在的文件夹“认证”，详情栏列出这条知识的来源与分享', motion: ['press', 'page'], hold: 2600,
      run: (c) => {
        c.press();
        c.later(160, () => {
          swapText(url(c), 'hub.example.com/console/knowledge/space');
          swapIn(c.$('[data-ck-page]'), tpl(c, 'data-ck-entry'));
          c.hideCursor();
        });
      },
      settle: (c) => {
        if (!c.$('[data-ck-page] .area-knowledge')) { const u = url(c); if (u) u.textContent = 'hub.example.com/console/knowledge/space'; swapIn(c.$('[data-ck-page]'), tpl(c, 'data-ck-entry')); }
        c.hideCursor();
      } },
  ]);
});
