/* icons: chevron-right brain file-text file-diff search terminal shield-alert check file-code git-pull-request ellipsis-vertical */
/* Circle 正在工作：发出任务 → 思考 → 计划进到右侧“进行中” → 工具调用，改动卡长出文件 → 权限请求，色环停住 → 允许本次 → 运行测试 → 后台任务结束 → 流式回复 → 做完 → 让 Circle 创建 PR。 */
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
  /* The session's mark in the sidebar: a blue dot while it runs, an orange one while it waits on the person. */
  const navState = (c, state) => {
    const html = state === 'run' ? '<span class="ch-dot ch-dot--info ch-m-pulse"></span><span class="ch-visually-hidden">，正在运行</span>'
      : state === 'wait' ? '<span class="ch-dot ch-dot--warn"></span><span class="ch-visually-hidden">，等待回应中</span>' : '';
    for (const el of c.$$('[data-sw-navstate]')) el.innerHTML = html;
  };
  const composer = (c, state) => { c.$('[data-sw-composer]').dataset.state = state; };

  /* Background jobs keep time the whole way through, until they finish. */
  setInterval(() => {
    for (const row of root.querySelectorAll('[data-sw-tick]:not(.is-done)')) {
      const s = Number(row.dataset.s) + 1;
      row.dataset.s = String(s);
      CH.jobTick(row, s);
    }
  }, 1000);

  const userMsg = (text) => `<article class="ch-msg is-new" aria-label="我的消息 · 10:24"><div class="ch-msg-bubble"><p class="ch-msg-text">${text}</p></div></article>`;
  const thoughts = ['先看刷新令牌过期时走哪条分支', '过期时直接抛出了普通 Error，被当成未知错误', '改成返回 401，再补一条测试'];
  const think = () => `<details class="ch-think ch-m-rise" data-state="active" data-sw-think><summary>${I('chevron-right', 12, 'ch-think-chev')}${I('brain', 13, 'ch-think-icon')}<span class="ch-think-label">思考</span><span class="ch-think-line">${thoughts[0]}</span></summary><div class="ch-think-body"><p>${thoughts.join('。')}。</p></div></details>`;
  const plan = ['读出刷新令牌过期时的处理', '改成返回 401，带上错误码', '补一条测试并运行', '汇总改动'];
  const stepRow = (t, first) => `<div class="ch-overview-row" data-ov-step><span class="ch-overview-mark">${I('check', 12)}<span class="ch-overview-dot"></span></span><span class="ch-overview-name">${t}</span>${first ? '<span class="ch-overview-end"><span>计划</span></span>' : ''}</div>`;
  /* Tool calls name the tool as it is, then its target; done, they show the time and a check. */
  const calls = [
    ['file-text', 'read_file', 'src/auth/refresh.ts', '0.4 秒', ''],
    ['search', 'grep', 'AUTH_REFRESH_EXPIRED', '0.2 秒', ''],
    ['file-diff', 'edit_file', 'src/auth/refresh.ts', '1.2 秒', '<span class="ch-toolcall-diff"><span class="is-add">+12</span> <span class="is-del">−3</span></span>'],
  ];
  const running = '<span class="ch-toolcall-spin" aria-hidden="true"></span><span class="ch-toolcall-state">运行中</span>';
  const doneEnd = (time, extra = '') => `${extra}<span class="ch-toolcall-time ch-m-swap">${time}</span>${I('check', 13, 'ch-toolcall-done')}<span class="ch-visually-hidden">完成</span>`;
  const call = ([icon, tool, obj]) => `<div class="ch-toolcall ch-m-rise" data-state="running"><div class="ch-toolcall-row">${I(icon, 14, 'ch-toolcall-icon')}<span class="ch-toolcall-verb">${tool}</span><span class="ch-toolcall-obj">${obj}</span><span class="ch-toolcall-end">${running}</span></div></div>`;
  /* The approval, as the conversation asks it: the tool, why, the command, and the four answers. */
  const request = `<section class="ch-request ch-m-pop" aria-labelledby="sw-req-h" data-sw-request>
    <header class="ch-request-head">${I('shield-alert', 14)}<strong id="sw-req-h">execute</strong><span class="ch-request-why">运行 shell 命令</span></header>
    <pre class="ch-request-what">npm test -- auth</pre>
    <div class="ch-request-acts">
      <button type="button" class="ch-btn ch-btn--primary ch-btn--sm" data-sw-allow>允许本次</button>
      <button type="button" class="ch-btn ch-btn--secondary ch-btn--sm">本会话内允许</button>
      <button type="button" class="ch-btn ch-btn--secondary ch-btn--sm">允许 “npm” 开头的命令</button>
      <button type="button" class="ch-btn ch-btn--secondary ch-btn--sm">拒绝</button>
      <button type="button" class="ch-btn ch-btn--ghost ch-btn--sm">拒绝并说明</button>
    </div>
  </section>`;
  /* The test run: an execute call with its output open under it. */
  const testCall = `<div class="ch-toolcalls" data-sw-testbox><details class="ch-toolcall ch-m-rise" data-state="running" open data-sw-test><summary>${I('terminal', 14, 'ch-toolcall-icon')}<span class="ch-toolcall-verb">execute</span><span class="ch-toolcall-obj">运行认证相关的测试</span><span class="ch-toolcall-end" data-sw-testend>${running}</span>${I('chevron-right', 14, 'ch-toolcall-chev')}</summary><div class="ch-toolcall-body"><div class="ch-toolcall-block"><span class="ch-toolcall-label">输出</span><pre class="ch-toolcall-io" data-sw-testout></pre></div></div></details></div>`;
  const lines = [['dim', '> circle-auth@2.4.0 test'], ['dim', '> node --test tests/auth'], ['ok', '登录成功后返回令牌 (38 ms)'], ['ok', '会话过期时返回 401 (12 ms)'], ['ok', '刷新令牌过期后要求重新登录 (9 ms)'], ['ok', '刷新令牌被吊销时返回 401 (11 ms)'], ['ok', '格式错误的令牌返回 400 (6 ms)'], ['dim', '共 5 项 · 通过 5 · 失败 0']];
  const outLine = ([kind, text]) => {
    const el = document.createElement('span');
    if (kind === 'ok') { const m = document.createElement('span'); m.className = 'is-ok'; m.textContent = '✔'; el.append(m, ` ${text}\n`); }
    else { el.className = 'is-dim'; el.textContent = `${text}\n`; }
    return el;
  };
  const words = [
    ['p', '改好了：刷新令牌过期或被吊销时，', 'refreshSession() ', '现在返回 401，', '错误码 AUTH_REFRESH_EXPIRED，', '并提示重新登录。'],
    ['p', '新补的测试和原有的 4 项', '都通过了，', '格式错误仍然返回 400。', '右侧改动里可以创建 PR。'],
  ];
  const fileRow = (key, name, dir, letter, a, d) => `<button type="button" class="ch-overview-row" title="${dir}/${name}" data-sw-file="${key}">${I('file-code', 16)}<span class="ch-overview-name">${name}</span><span class="ch-overview-path">${dir}</span><span class="ch-overview-end"><span class="ch-overview-letter" data-letter="${letter}" title="${letter === 'A' ? '新增' : '已修改'}">${letter}</span><span class="ch-changes-n"><span class="is-add">+${a}</span>${d ? `<span class="is-del">−${d}</span>` : ''}</span></span></button>`;
  const outRow = (key, name, dir, letter) => `<button type="button" class="ch-overview-row" title="${dir}/${name}" data-sw-out="${key}">${I('file-code', 16)}<span class="ch-overview-name">${name}</span><span class="ch-overview-end"><span class="ch-overview-letter" data-letter="${letter}" title="${letter === 'A' ? '新增' : '已修改'}">${letter}</span></span></button>`;
  const prRow = `<div class="ch-overview-row ch-changes-pr" data-sw-newpr>${I('git-pull-request', 16)}<span class="ch-overview-two"><button type="button" class="ch-overview-name ch-changes-title">Return 401 when the refresh token has expired</button><span class="ch-overview-sub">circle-auth #42 · 可供审阅 · <span class="ch-changes-state--run">CI 运行中</span></span></span><span class="ch-overview-end"><button type="button" class="ch-icon-btn ch-icon-btn--sm" aria-label="PR #42 的操作">${I('ellipsis-vertical', 14)}</button></span></div>`;

  /* The overview column scrolls by itself to the card that just changed. */
  const peek = (c, el) => {
    const list = c.$('.ch-overview-list');
    if (!list || !el) return;
    const z = parseFloat(getComputedStyle(c.stage.closest('.g-window')).zoom) || 1;
    const lr = list.getBoundingClientRect(), r = el.getBoundingClientRect();
    const by = r.bottom > lr.bottom - 8 ? (r.bottom - lr.bottom) / z + 12 : r.top < lr.top ? (r.top - lr.top) / z - 12 : 0;
    if (by) list.scrollBy({ top: by, behavior: CH.motionOK() ? 'smooth' : 'auto' });
  };
  /* A card that had nothing shows up when its first row arrives, rising in. */
  const reveal = (card) => { if (!card.hidden) return; card.hidden = false; if (CH.motionOK()) again(card, 'ch-m-rise'); };

  const sendNow = (c) => {
    const input = c.$('[data-sw-input]');
    if (input) { input.value = ''; input.dispatchEvent(new Event('input')); }
    if (!c.$('[data-sw-thread] .ch-msg')) add(c, userMsg('刷新令牌过期时接口返回 500，应该是 401。补上处理，再跑一遍测试。'));
    composer(c, 'working');
    navState(c, 'run');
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
    reveal(card);
    card.querySelector('[data-ov-summary]').textContent = `计划 0/${plan.length}`;
    plan.forEach((t, n) => { const row = O.add(card, stepRow(t, n === 0)); if (row && CH.motionOK()) row.style.setProperty('animation-delay', `${n * 70}ms`); });
    O.steps(card, 0);
  };
  const finishCall = (el, [, , , time, extra]) => {
    if (!el || el.dataset.state === 'done') return;
    el.dataset.state = 'done';
    el.querySelector('.ch-toolcall-end').innerHTML = doneEnd(time, extra);
  };
  /* A file lands in the changes card above the pull requests and in 产出; the totals roll; the first change brings 创建 PR. */
  const addFile = (c, key, name, dir, letter, a, d, total) => {
    const card = c.$('[data-sw-changes]');
    if (!card.querySelector(`[data-sw-file="${key}"]`)) {
      const row = O.add(card, fileRow(key, name, dir, letter, a, d));
      const pr = card.querySelector('.ch-changes-pr');
      if (pr && row) pr.before(row);
    }
    const outs = c.$('[data-sw-outputs]');
    reveal(outs);
    if (!outs.querySelector(`[data-sw-out="${key}"]`)) O.add(outs, outRow(key, name, dir, letter));
    const detail = c.$('[data-sw-repodetail]');
    if (detail) detail.outerHTML = '<span class="ch-changes-n ch-m-swap"><span class="is-add">+<b data-sw-add>0</b></span><span class="is-del">−<b data-sw-del>0</b></span></span>';
    roll(c.$('[data-sw-add]'), total[0]);
    roll(c.$('[data-sw-del]'), total[1]);
    const end = c.$('[data-sw-repoend]');
    if (end && !end.firstElementChild && !c.$('[data-sw-newpr]')) end.innerHTML = '<button type="button" class="ch-btn ch-btn--secondary ch-btn--xs ch-m-pop" data-sw-pr disabled>创建 PR</button>';
    peek(c, card);
  };
  const editDone = (c) => {
    addFile(c, 'refresh', 'refresh.ts', 'src/auth', 'M', 12, 3, [12, 3]);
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
  const ask = (c) => {
    if (!c.$('[data-sw-request]')) add(c, request);
    composer(c, 'waiting');
    c.$('[data-sw-pending]').hidden = false;
    navState(c, 'wait');
  };
  const allowed = (c) => {
    const req = c.$('[data-sw-request]');
    if (req) req.hidden = true;
    c.$('[data-sw-pending]').hidden = true;
    composer(c, 'working');
    navState(c, 'run');
  };
  const allow = (c) => {
    const req = c.$('[data-sw-request]');
    req.setAttribute('aria-busy', 'true');
    for (const b of req.querySelectorAll('button')) b.disabled = true;
    c.later(380, () => req.classList.add('is-leaving'));
    c.later(380 + (CH.dur ? CH.dur('dur-slow') : 320), () => allowed(c));
  };
  const testDone = (c) => {
    const t = c.$('[data-sw-test]');
    if (!t || t.dataset.state === 'done') return;
    t.dataset.state = 'done';
    c.$('[data-sw-testend]').innerHTML = doneEnd('4.2 秒');
    addFile(c, 'test', 'refresh.test.ts', 'tests/auth', 'A', 48, 0, [60, 3]);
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
  const finished = (c) => {
    O.steps(c.$('[data-sw-doing]'), plan.length);
    context(c, 31);
    composer(c, 'idle');
    navState(c, '');
    const pr = c.$('[data-sw-pr]');
    if (pr) pr.disabled = false;
  };
  /* 创建 PR asks Circle in the conversation (the create-pr skill); the ring turns again until the pull request is there. */
  const askPR = (c) => {
    const pr = c.$('[data-sw-pr]');
    if (pr) pr.disabled = true;
    if (!c.$('[data-sw-prmsg]')) add(c, userMsg('/create-pr').replace('<article class="ch-msg is-new"', '<article class="ch-msg is-new" data-sw-prmsg'));
    composer(c, 'working');
    navState(c, 'run');
  };
  const createPR = (c) => {
    const card = c.$('[data-sw-changes]');
    if (c.$('[data-sw-newpr]')) return;
    c.$('[data-sw-repoend]').innerHTML = '';
    const row = O.add(card, prRow);
    const first = card.querySelector('.ch-changes-pr:not([data-sw-newpr])');
    if (first && row) first.before(row);
    composer(c, 'idle');
    navState(c, '');
    peek(c, row);
    CH.announce('已创建 PR #42，可供审阅');
  };

  G.scene(root, [
    { label: '指针点发送：消息从输入区弹上来，输入区的色环开始转动，右下角多出暂停键；侧栏里这个会话亮起蓝点', motion: ['press', 'pop', 'ring'], hold: 1400,
      run: (c) => { c.point('[data-sw-send]'); c.later(700, () => { c.press(); sendNow(c); c.later(300, () => c.hideCursor()); }); },
      settle: (c) => { sendNow(c); c.hideCursor(); } },
    { label: '思考：最新的想法由虚到实地替换在“思考”后面', motion: ['sheen', 'swap'], hold: 2200,
      run: (c) => { add(c, think()); c.later(800, () => thinkTo(c, 1)); c.later(1600, () => thinkTo(c, 2)); },
      settle: (c) => thinkTo(c, 2) },
    { label: '思考收起成“思考 6.0 秒”；右侧“进行中”卡浮现，四步计划的第一步亮起蓝点；上下文量条变长', motion: ['swap', 'rise', 'grow'], hold: 1600,
      run: (c) => {
        const t = c.$('[data-sw-think]');
        t.dataset.state = 'done';
        const label = t.querySelector('.ch-think-label');
        label.textContent = '思考 6.0 秒';
        again(label, 'ch-m-swap');
        planIn(c);
        context(c, 14);
      } },
    { label: 'read_file、grep、edit_file 一条条浮现，做完换上用时和对勾；“产出”卡浮现，“改动”卡长出 refresh.ts，总数滚到 +12 −3，“创建 PR”弹出来（Circle 工作时不可用）', motion: ['rise', 'sheen', 'count'], hold: 2700,
      run: (c) => runCalls(c, false),
      settle: (c) => runCalls(c, true) },
    { label: '要运行命令：execute 的请求弹出来，四个答复；色环停住，输入区上方写“1 个请求等待处理”，侧栏的蓝点换成橙点', motion: ['pop', 'rise'], hold: 1900,
      run: (c) => ask(c) },
    { label: '指针点“允许本次”：按钮变灰，卡片淡出；等待处理那一行收起，色环接着转', motion: ['press', 'out', 'ring'], hold: 1100,
      run: (c) => {
        c.point('[data-sw-allow]');
        c.later(720, () => { c.press(); allow(c); c.later(260, () => c.hideCursor()); });
      },
      settle: (c) => { allowed(c); c.hideCursor(); } },
    { label: 'execute 运行测试，输出一行行出现；做完换上用时，新测试文件浮进改动卡，总数滚到 +60 −3，计划走到最后一步', motion: ['rise', 'sheen', 'count'], hold: 3000,
      run: (c) => {
        add(c, testCall);
        const out = c.$('[data-sw-testout]');
        lines.forEach((l, n) => c.later(200 + n * 220, () => { out.append(outLine(l)); follow(c); }));
        c.later(200 + lines.length * 220 + 200, () => testDone(c));
      },
      settle: (c) => {
        const out = c.$('[data-sw-testout]');
        for (const l of lines.slice(out.children.length)) out.append(outLine(l));
        testDone(c);
      } },
    { label: '后台的 npm run build 跑完：圆点跳一下，走表的时间换成“完成”，标题旁和顶栏“后台任务”按钮上的数字都变成 1', motion: ['blip', 'swap'], hold: 1300,
      run: (c) => {
        const row = c.$('[data-sw-build]');
        O.state(row, 'done', '完成');
        O.swapText(c.$('[data-sw-jobsum]'), '1');
        O.swapText(c.$('[data-sw-jobbadge]'), '1');
        c.$('[data-sw-jobbtn]').setAttribute('aria-label', '后台任务 面板，1 个任务运行中');
        peek(c, row);
      } },
    { label: '回复逐词由虚到实地流出来，末尾光标跟着走', motion: ['swap', 'caret'], hold: 2900,
      run: (c) => streamAll(c, false),
      settle: (c) => streamAll(c, true) },
    { label: '做完了：计划 4/4，色环淡去，暂停键收起，侧栏的蓝点消失，“创建 PR”可以点了', motion: ['ring', 'blip', 'fade'], hold: 1400,
      run: (c) => finished(c) },
    { label: '主角：指针点“创建 PR”，Circle 在会话里接着做，色环再转一圈；新的 PR 行浮进改动卡，写着“circle-auth #42 · 可供审阅”', motion: ['press', 'ring', 'rise'], hold: 3200,
      run: (c) => {
        peek(c, c.$('[data-sw-changes]'));
        c.later(260, () => c.point('[data-sw-pr]'));
        c.later(980, () => { c.press(); askPR(c); c.later(1300, () => { createPR(c); c.hideCursor(); }); });
      },
      settle: (c) => { askPR(c); createPR(c); c.hideCursor(); } },
  ]);
});
