/* icons: chevron-right file-text search pencil square-terminal shield-alert folder clock check ban file-plus git-pull-request ellipsis-vertical */
/* Circle 正在工作：发出任务 → 思考 → 计划进到右侧概览 → 工具调用，改动卡长出文件 → 权限请求 → 运行测试 → 后台任务结束 → 流式回复 → 计划走完 → 创建 PR。 */
CH.ready(() => {
  const root = document.querySelector('[data-show]');
  if (!root) return;
  const I = (n, s = 14, cls = '') => CH.icon(n, s, cls);
  const O = CH.overview;

  /* Keep the newest part of the conversation in view, the way the workbench follows a running session. */
  const follow = (c) => {
    const v = c.$('[data-sw-convo]');
    if (v) v.scrollTo({ top: v.scrollHeight, behavior: CH.motionOK() ? 'smooth' : 'auto' });
  };
  const add = (c, html) => {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    const el = t.content.firstElementChild;
    c.$('[data-sw-thread]').append(el);
    CH.scan(el);
    follow(c);
    return el;
  };
  const again = (el, cls) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const roll = (el, to) => { if (!el) return; if (CH.roll) CH.roll(el, to, { format: 'raw' }); else el.textContent = String(to); };
  const context = (c, pct) => CH.ctxSet(c.$('[data-sw-ctx]'), pct);
  const hint = (c, text) => { c.$('[data-sw-hint]').textContent = text; };

  /* Background jobs keep time the whole way through, until they finish. */
  setInterval(() => {
    for (const row of root.querySelectorAll('[data-sw-tick]:not(.is-done)')) {
      const s = Number(row.dataset.s) + 1;
      row.dataset.s = String(s);
      CH.jobTick(row, s);
    }
  }, 1000);

  const userMsg = '<article class="ch-msg is-new" aria-label="我的消息 · 10:24"><div class="ch-msg-bubble"><p class="ch-msg-text">刷新令牌过期时接口返回 500，应该是 401。补上处理，再跑一遍测试。</p></div><div class="ch-msg-foot"><span class="ch-time">10:24</span></div></article>';
  const thoughts = ['先看刷新令牌过期时走哪条分支', '过期时直接抛出了普通 Error，被当成未知错误', '改成返回 401，再补一条测试'];
  const think = () => `<details class="ch-think ch-m-rise" data-state="active" data-sw-think><summary><span class="ch-think-label">正在思考</span><span class="ch-think-line">${thoughts[0]}</span>${I('chevron-right', 14, 'ch-think-chev')}</summary><div class="ch-think-body"><p>${thoughts.join('。')}。</p></div></details>`;
  const plan = ['读出刷新令牌过期时的处理', '改成返回 401，带上错误码', '补一条测试并运行', '汇总改动'];
  const stepRow = (t) => `<div class="ch-overview-row" data-ov-step><span class="ch-overview-dot"></span><span class="ch-overview-name">${t}</span><span class="ch-overview-end"><span class="ch-overview-tag" hidden>计划</span></span></div>`;
  const calls = [
    ['file-text', '正在读取', '读取', 'src/auth/refresh.ts', '第 1–120 行', '0.4 秒'],
    ['search', '正在搜索', '搜索', 'AUTH_REFRESH_EXPIRED', '找到 2 处', '0.2 秒'],
    ['pencil', '正在编辑', '编辑', 'src/auth/refresh.ts', '', null],
  ];
  const call = ([icon, doing, , obj, meta]) => `<div class="ch-toolcall ch-m-rise" data-state="running"><div class="ch-toolcall-row">${I(icon, 14, 'ch-toolcall-icon')}<span class="ch-toolcall-verb">${doing}</span><code class="ch-toolcall-obj">${obj}</code>${meta ? `<span class="ch-toolcall-meta">${meta}</span>` : ''}<span class="ch-toolcall-end"><span class="ch-toolcall-spin" aria-hidden="true"></span></span></div></div>`;
  const request = `<div class="ch-request" role="group" aria-label="权限请求" data-sw-request>
    <div class="ch-request-head">${I('shield-alert', 16)}Circle 想运行一条命令</div>
    <pre class="ch-request-what"><span class="ch-request-pr">$ </span>npm test -- auth</pre>
    <p class="ch-request-impact"><span>${I('folder', 12)}~/code/circle-auth</span><span>${I('clock', 12)}约 15 秒</span><span>不改文件</span></p>
    <div class="ch-request-acts">
      <button type="button" class="ch-btn ch-btn--primary ch-btn--sm" data-sw-allow aria-label="允许一次（1）">允许一次<span class="ch-request-key" aria-hidden="true">1</span></button>
      <button type="button" class="ch-btn ch-btn--secondary ch-btn--sm" aria-label="总是允许 npm test（2）">总是允许 npm test<span class="ch-request-key" aria-hidden="true">2</span></button>
      <button type="button" class="ch-btn ch-btn--ghost ch-btn--sm" aria-label="拒绝（3）">拒绝<span class="ch-request-key" aria-hidden="true">3</span></button>
    </div>
    <div class="ch-request-done">${I('check', 14, 'ch-request-yes')}${I('ban', 14, 'ch-request-no')}<b>已允许一次</b><code>npm test -- auth</code></div>
  </div>`;
  const reqRow = '<div class="ch-overview-row" data-sw-req><span class="ch-overview-dot" data-state="wait"></span><span class="ch-overview-name">npm test -- auth</span><span class="ch-overview-end is-wait"><span data-ov-word>需要批准</span></span></div>';
  const term = `<figure class="ch-term" data-state="running" data-sw-term><figcaption class="ch-term-head"><span class="ch-term-prompt">$</span><code class="ch-term-cmd">npm test -- auth</code><span class="ch-term-cwd">~/code/circle-auth</span><span class="ch-term-end"><span class="ch-term-state" data-sw-termstate><span class="ch-term-spin" aria-hidden="true"></span>运行中</span><span class="ch-time" data-sw-termtime></span></span></figcaption><pre class="ch-term-out" data-sw-termout><span class="ch-term-caret" aria-hidden="true"></span></pre></figure>`;
  const lines = [['dim', '> circle-auth@2.4.0 test'], ['dim', '> node --test tests/auth'], ['', ''], ['ok', '登录成功后返回令牌 (38 ms)'], ['ok', '会话过期时返回 401 (12 ms)'], ['ok', '刷新令牌过期后要求重新登录 (9 ms)'], ['ok', '刷新令牌被吊销时返回 401 (11 ms)'], ['ok', '格式错误的令牌返回 400 (6 ms)'], ['', ''], ['hi', '共 5 项 · 通过 5 · 失败 0']];
  const termLine = ([kind, text]) => {
    const el = document.createElement('span');
    el.className = 'ch-term-line is-new';
    if (kind === 'ok') { const m = document.createElement('span'); m.className = 'ch-term-ok'; m.textContent = '✔ '; el.append(m, text); }
    else if (kind) { const m = document.createElement('span'); m.className = kind === 'dim' ? 'ch-term-dim' : 'ch-term-hi'; m.textContent = text; el.append(m); }
    else el.textContent = ' ';
    return el;
  };
  const words = [
    ['p', '改好了：刷新令牌过期或被吊销时，', 'refreshSession() ', '现在返回 401，', '错误码 AUTH_REFRESH_EXPIRED，', '并提示重新登录。'],
    ['p', '新补的测试和原有的 4 项', '都通过了，', '格式错误仍然返回 400。', '右侧改动里可以直接创建 PR。'],
  ];
  const fileRow = (key, icon, name, dir, letter, a, d) => `<button type="button" class="ch-overview-row" data-sw-file="${key}">${I(icon, 16)}<span class="ch-overview-name">${name}</span><span class="ch-overview-path">${dir}</span><span class="ch-overview-end"><span class="ch-overview-letter" data-letter="${letter}">${letter}</span><span class="ch-changes-n"><span class="is-add">+${a}</span><span class="is-del">−${d}</span></span></span></button>`;
  const prRow = `<div class="ch-overview-row ch-changes-pr" data-sw-newpr>${I('git-pull-request', 16)}<span class="ch-overview-two"><span class="ch-overview-name">Return 401 when the refresh token has expired</span><span class="ch-overview-sub">circle-auth #42 · 可供审阅</span></span><span class="ch-overview-end"><button type="button" class="ch-icon-btn ch-icon-btn--sm" aria-label="更多操作">${I('ellipsis-vertical', 14)}</button></span></div>`;

  /* The overview column scrolls by itself to the card that just changed. */
  const peek = (c, el) => {
    const list = c.$('.ch-overview-list');
    if (!list || !el) return;
    const z = parseFloat(getComputedStyle(c.stage.closest('.g-window')).zoom) || 1;
    const lr = list.getBoundingClientRect(), r = el.getBoundingClientRect();
    const by = r.bottom > lr.bottom - 8 ? (r.bottom - lr.bottom) / z + 12 : r.top < lr.top ? (r.top - lr.top) / z - 12 : 0;
    if (by) list.scrollBy({ top: by, behavior: CH.motionOK() ? 'smooth' : 'auto' });
  };

  const sendNow = (c) => {
    const input = c.$('[data-sw-input]');
    if (input) { input.value = ''; input.dispatchEvent(new Event('input')); }
    if (!c.$('[data-sw-thread] .ch-msg')) add(c, userMsg);
    c.$('[data-sw-composer]').dataset.state = 'working';
    hint(c, 'Esc 停止');
    c.$('[data-sw-navstate]').innerHTML = '<span class="ch-logo is-working" data-size="16"></span><span class="ch-visually-hidden">，正在运行</span>';
  };
  const thinkTo = (c, n) => {
    const line = c.$('[data-sw-think] .ch-think-line');
    if (!line) return;
    line.textContent = thoughts[n];
    again(line, 'is-new');
  };
  const planIn = (c) => {
    const card = c.$('[data-sw-doing]');
    if (card.querySelector('[data-ov-step]')) return;
    c.$('[data-sw-empty]')?.remove();
    plan.forEach((t, n) => { const row = O.add(card, stepRow(t)); if (row && CH.motionOK()) row.style.setProperty('animation-delay', `${n * 70}ms`); });
    O.steps(card, 0);
  };
  const finishCall = (el, [, , verb, , , time]) => {
    if (!el || el.dataset.state === 'done') return;
    el.dataset.state = 'done';
    el.querySelector('.ch-toolcall-verb').textContent = verb;
    el.querySelector('.ch-toolcall-end').innerHTML = time ? `<span class="ch-toolcall-time ch-m-swap">${time}</span>` : '<span class="ch-toolcall-diff ch-m-swap"><span class="is-add">+12</span> <span class="is-del">−3</span></span>';
  };
  /* A file lands in the changes card above the pull requests; the totals roll; the first change brings 创建 PR. */
  const addFile = (c, html, add, del) => {
    const card = c.$('[data-sw-changes]');
    const key = html.match(/data-sw-file="([^"]+)"/)[1];
    if (!card.querySelector(`[data-sw-file="${key}"]`)) {
      const row = O.add(card, html);
      const pr = card.querySelector('.ch-changes-pr');
      if (pr && row) pr.before(row);
    }
    roll(c.$('[data-sw-add]'), add);
    roll(c.$('[data-sw-del]'), del);
    const end = c.$('[data-sw-repoend]');
    if (end && !end.firstElementChild && !c.$('[data-sw-newpr]')) end.innerHTML = '<button type="button" class="ch-btn ch-btn--secondary ch-btn--xs ch-m-pop" data-sw-pr>创建 PR</button>';
    peek(c, card);
  };
  const editDone = (c) => {
    addFile(c, fileRow('refresh', 'file-text', 'refresh.ts', 'src/auth', 'M', 12, 3), 12, 3);
    O.steps(c.$('[data-sw-doing]'), 2);
    context(c, 22);
  };
  const runCalls = (c, instant) => {
    let box = c.$('[data-sw-calls]');
    if (!box) box = add(c, '<div class="ch-toolcalls" data-sw-calls></div>');
    calls.forEach((spec, n) => {
      const start = () => {
        if (box.children[n]) return;
        const t = document.createElement('template');
        t.innerHTML = call(spec);
        box.append(t.content.firstElementChild);
        follow(c);
      };
      const finish = () => { finishCall(box.children[n], spec); if (n === 1) O.steps(c.$('[data-sw-doing]'), 1); if (n === calls.length - 1) editDone(c); };
      if (instant) { start(); finish(); return; }
      c.later(n * 760, start);
      c.later(n * 760 + 560, finish);
    });
  };
  const allow = (c) => {
    c.$('[data-sw-request]').dataset.state = 'allowed';
    c.$('[data-sw-composer]').dataset.state = 'working';
    hint(c, 'Esc 停止');
    O.state(c.$('[data-sw-req]'), 'run', '运行中');
  };
  const termDone = (c) => {
    const t = c.$('[data-sw-term]');
    if (!t || t.dataset.state === 'done') return;
    t.dataset.state = 'done';
    const st = c.$('[data-sw-termstate]');
    st.textContent = '退出码 0';
    again(st, 'ch-m-swap');
    c.$('[data-sw-termtime]').textContent = '4.2 秒';
    O.state(c.$('[data-sw-req]'), 'done', '通过 5 项');
    addFile(c, fileRow('test', 'file-plus', 'refresh.test.ts', 'tests/auth', 'A', 48, 0), 60, 3);
    O.steps(c.$('[data-sw-doing]'), 3);
    context(c, 29);
  };
  const streamAll = (c, instant) => {
    let el = c.$('[data-sw-stream]');
    if (!el) el = add(c, '<div class="ch-stream" data-state="streaming" aria-busy="true" data-sw-stream><div class="ch-stream-text"></div></div>');
    const s = CH.stream(el);
    s.reset();
    if (instant) { for (const [tag, ...parts] of words) { s.block(tag); for (const p of parts) s.append(p); } s.end(); return; }
    let t = 0;
    words.forEach(([tag, ...parts], b) => {
      c.later(t, () => { s.block(tag); follow(c); });
      for (const p of parts) { t += 210; c.later(t, () => { s.append(p); follow(c); }); }
      t += b === 0 ? 320 : 0;
    });
    c.later(t + 260, () => s.end());
  };
  const busy = (c) => c.$('[data-sw-pr]')?.setAttribute('aria-busy', 'true');
  const createPR = (c) => {
    const card = c.$('[data-sw-changes]');
    if (c.$('[data-sw-newpr]')) return;
    c.$('[data-sw-repoend]').innerHTML = '';
    const row = O.add(card, prRow);
    const first = card.querySelector('.ch-changes-pr:not([data-sw-newpr])');
    if (first && row) first.before(row);
    peek(c, row);
    CH.announce('已创建 PR #42，可供审阅');
    if (row && CH.twinkle) CH.twinkle(row, { count: 6 });
  };

  G.scene(root, [
    { label: '指针点发送：消息从输入区弹上来，输入区的色环开始转动，侧栏里这个会话转起小色环', motion: ['press', 'pop', 'ring'], hold: 1400,
      run: (c) => { c.point('[data-sw-send]'); c.later(700, () => { c.press(); sendNow(c); c.later(300, () => c.hideCursor()); }); },
      settle: (c) => { sendNow(c); c.hideCursor(); } },
    { label: '思考：品牌色的光带扫过“正在思考”，最新的想法由虚到实地替换', motion: ['sheen', 'swap'], hold: 2200,
      run: (c) => { add(c, think()); c.later(800, () => thinkTo(c, 1)); c.later(1600, () => thinkTo(c, 2)); },
      settle: (c) => thinkTo(c, 2) },
    { label: '思考收起成“思考了 6 秒”；右侧“进行中”长出四步计划，第一步亮起蓝点和“计划”；上下文量条变长', motion: ['swap', 'rise', 'grow'], hold: 1600,
      run: (c) => {
        const t = c.$('[data-sw-think]');
        t.dataset.state = 'done';
        const label = t.querySelector('.ch-think-label');
        label.textContent = '思考了 6 秒';
        again(label, 'ch-m-swap');
        planIn(c);
        context(c, 14);
      } },
    { label: '工具调用一条条浮现，做完换上用时；改完文件，“改动”卡浮出 refresh.ts，总数滚到 +12 −3，“创建 PR”弹出来；计划走到第三步', motion: ['rise', 'sheen', 'count'], hold: 2700,
      run: (c) => runCalls(c, false),
      settle: (c) => runCalls(c, true) },
    { label: '要运行命令：权限请求弹性浮现，输入区外框变成橙色；“进行中”多出一行橙色的“需要批准”', motion: ['pop', 'beam', 'rise'], hold: 1700,
      run: (c) => {
        add(c, request);
        c.$('[data-sw-composer]').dataset.state = 'attention';
        hint(c, '1 个请求等待处理');
        const doing = c.$('[data-sw-doing]');
        if (!c.$('[data-sw-req]')) O.add(doing, reqRow);
      } },
    { label: '指针点“允许一次”：请求收成一行，色环接着转；概览里那一行变成蓝点“运行中”', motion: ['press', 'swap', 'ring'], hold: 1100,
      run: (c) => {
        c.point('[data-sw-allow]');
        c.later(720, () => { c.press(); allow(c); c.later(260, () => c.hideCursor()); });
      },
      settle: (c) => { allow(c); c.hideCursor(); } },
    { label: '测试输出一行行出现，结束写“退出码 0”；新测试文件浮进改动卡，总数滚到 +60 −3，计划走到最后一步', motion: ['swap', 'caret', 'count'], hold: 3200,
      run: (c) => {
        add(c, term);
        const out = c.$('[data-sw-termout]');
        lines.forEach((l, n) => c.later(200 + n * 220, () => { out.querySelector('.ch-term-caret').before(termLine(l)); follow(c); }));
        c.later(200 + lines.length * 220 + 200, () => termDone(c));
      },
      settle: (c) => {
        const out = c.$('[data-sw-termout]');
        const have = out.querySelectorAll('.ch-term-line').length;
        for (const l of lines.slice(have)) out.querySelector('.ch-term-caret').before(termLine(l));
        termDone(c);
      } },
    { label: '后台的 npm run build 跑完：圆点跳一下，走表的时间换成“已完成”，标题旁换成“1 个运行中”', motion: ['blip', 'swap'], hold: 1300,
      run: (c) => {
        const row = c.$('[data-sw-build]');
        O.state(row, 'done', '已完成');
        O.swapText(c.$('[data-sw-jobsum]'), '1 个运行中');
        peek(c, row);
      } },
    { label: '回复逐词由虚到实地流出来，末尾光标跟着走', motion: ['swap', 'caret'], hold: 2900,
      run: (c) => streamAll(c, false),
      settle: (c) => streamAll(c, true) },
    { label: '做完了：计划 4/4，色环淡去，侧栏里的小色环换成完成的圆点', motion: ['ring', 'blip', 'swap'], hold: 1400,
      run: (c) => {
        O.steps(c.$('[data-sw-doing]'), plan.length);
        context(c, 31);
        c.$('[data-sw-composer]').dataset.state = 'idle';
        hint(c, '');
        c.$('[data-sw-navstate]').innerHTML = '<span class="ch-dot ch-dot--pass ch-m-blip"></span><span class="ch-visually-hidden">，已完成</span>';
      } },
    { label: '主角：指针点“创建 PR”，按钮转圈，新的 PR 行浮进改动卡，写着“circle-auth #42 · 可供审阅”，四周星闪', motion: ['press', 'rise', 'twinkle'], hold: 3200,
      run: (c) => {
        peek(c, c.$('[data-sw-changes]'));
        c.later(260, () => c.point('[data-sw-pr]'));
        c.later(980, () => { c.press(); busy(c); c.later(900, () => { createPR(c); c.hideCursor(); }); });
      },
      settle: (c) => { createPR(c); c.hideCursor(); } },
  ]);
});
