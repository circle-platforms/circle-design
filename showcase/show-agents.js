/* icons: bot sparkles file-plus */
/* 多个智能体一起干活：交代任务 → 主智能体说明拆法 → 三个子智能体进到右侧“进行中” → 依次完成（一个失败后重试成功）→ 汇总逐字浮现并星闪。 */
CH.ready(() => {
  const root = document.querySelector('[data-show]');
  if (!root) return;
  const I = (n, s = 14, cls = '') => CH.icon(n, s, cls);
  const O = CH.overview;

  const follow = (c) => {
    const v = c.$('[data-sa-convo]');
    if (v) v.scrollTo({ top: v.scrollHeight, behavior: CH.motionOK() ? 'smooth' : 'auto' });
  };
  const add = (c, html) => {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    const el = t.content.firstElementChild;
    c.$('[data-sa-thread]').append(el);
    CH.scan(el);
    follow(c);
    return el;
  };
  const roll = (el, to) => { if (!el) return; if (CH.roll) CH.roll(el, to, { format: 'raw' }); else el.textContent = String(to); };
  const context = (c, pct) => CH.ctxSet(c.$('[data-sa-ctx]'), pct);

  setInterval(() => {
    for (const row of root.querySelectorAll('[data-sa-tick]:not(.is-done)')) {
      const s = Number(row.dataset.s) + 1;
      row.dataset.s = String(s);
      CH.jobTick(row, s);
    }
  }, 1000);

  const agents = [
    { name: '查找登录接口的调用方', doing: '正在搜索 login(', done: '找到 4 处调用方，都已处理 401' },
    { name: '补上刷新令牌过期的测试', doing: '正在运行 npm test -- auth', fail: '预期 401，实际 500', retry: '第 2 次尝试 · 正在运行 npm test', done: '补了 3 条测试，全部通过' },
    { name: '核对错误码对照表', doing: '正在读取 错误码对照表.xlsx', done: '与对照表第 12–14 行一致' },
  ];
  const userMsg = '<article class="ch-msg is-new" aria-label="我的消息 · 14:02"><div class="ch-msg-bubble"><p class="ch-msg-text">改动做完了，帮我全面检查一遍：调用方、测试、错误码都看看，能同时做的同时做。</p></div><div class="ch-msg-foot"><span class="ch-time">14:02</span></div></article>';
  const plan = ['p', '这件事拆成三部分，', '交给三个子智能体同时做：', '找调用方、', '补测试、', '核对错误码。', '它们做完我来汇总。'];
  const agentRow = (a, n) => `<div class="ch-overview-row" data-sa-agent="${n}">${I('bot', 16)}<span class="ch-overview-two"><span class="ch-overview-name">${a.name}</span><span class="ch-overview-sub" data-sa-sub>${a.doing}</span></span><span class="ch-overview-end"><span class="ch-overview-dot" data-state="run"></span><span data-ov-word>运行中</span></span></div>`;
  const callRow = (a, n) => `<div class="ch-toolcall ch-m-rise" data-state="running" data-sa-call="${n}"><div class="ch-toolcall-row">${I('bot', 14, 'ch-toolcall-icon')}<span class="ch-toolcall-verb">子智能体</span><code class="ch-toolcall-obj">${a.name}</code><span class="ch-toolcall-end"><span class="ch-toolcall-spin" aria-hidden="true"></span></span></div></div>`;
  const testRow = `<button type="button" class="ch-overview-row" data-sa-file>${I('file-plus', 16)}<span class="ch-overview-name">refresh-expiry.test.ts</span><span class="ch-overview-path">tests/auth</span><span class="ch-overview-end"><span class="ch-overview-letter" data-letter="A">A</span><span class="ch-changes-n"><span class="is-add">+36</span><span class="is-del">−0</span></span></span></button>`;
  const summary = '三件事都做完了：登录接口的 4 处调用方都已改为处理 401；新补的 3 条测试在第 2 次尝试后全部通过；错误码与对照表第 12–14 行一致。';
  const sumCard = `<article class="ch-reply g-sagent-sum" aria-label="Circle 的汇总" data-sa-sum><header class="ch-reply-head"><span class="ch-gtext-label">${I('sparkles', 13)}<span class="ch-gtext ch-gtext--flow">汇总</span></span></header><div class="ch-reply-body"><p data-sa-sumtext>${summary}</p></div></article>`;

  const peek = (c, el) => {
    const list = c.$('.ch-overview-list');
    if (!list || !el) return;
    const z = parseFloat(getComputedStyle(c.stage.closest('.g-window')).zoom) || 1;
    const lr = list.getBoundingClientRect(), r = el.getBoundingClientRect();
    const by = r.bottom > lr.bottom - 8 ? (r.bottom - lr.bottom) / z + 12 : r.top < lr.top ? (r.top - lr.top) / z - 12 : 0;
    if (by) list.scrollBy({ top: by, behavior: CH.motionOK() ? 'smooth' : 'auto' });
  };
  const doneCount = (c, n) => O.swapText(c.$('[data-sa-doingsum]'), `子智能体 ${n}/3`);
  /* One agent's state, in the overview row and on its call in the conversation at once. */
  const setAgent = (c, n, state, word, sub, time, tone = '') => {
    const row = c.$(`[data-sa-agent="${n}"]`);
    if (row) { O.state(row, state, word, tone); O.swapText(row.querySelector('[data-sa-sub]'), sub); }
    const call = c.$(`[data-sa-call="${n}"]`);
    if (call) {
      call.dataset.state = state === 'run' ? 'running' : state === 'fail' ? 'failed' : 'done';
      call.querySelector('.ch-toolcall-end').innerHTML = state === 'run' ? '<span class="ch-toolcall-spin" aria-hidden="true"></span>' : `<span class="ch-toolcall-time ch-m-swap">${time}</span>`;
    }
  };

  const sendNow = (c) => {
    const input = c.$('[data-sa-input]');
    input.value = '';
    input.dispatchEvent(new Event('input'));
    if (!c.$('[data-sa-thread] .ch-msg')) add(c, userMsg);
    c.$('[data-sa-composer]').dataset.state = 'working';
    c.$('[data-sa-hint]').textContent = 'Esc 停止';
    c.$('[data-sa-navstate]').innerHTML = '<span class="ch-logo is-working" data-size="16"></span><span class="ch-visually-hidden">，正在运行</span>';
  };
  const say = (c, instant) => {
    let el = c.$('[data-sa-stream]');
    if (!el) el = add(c, '<div class="ch-stream" data-state="streaming" aria-busy="true" data-sa-stream><div class="ch-stream-text"></div></div>');
    const s = CH.stream(el);
    s.reset();
    s.block(plan[0]);
    if (instant) { for (const p of plan.slice(1)) s.append(p); s.end(); return; }
    plan.slice(1).forEach((p, k) => c.later(180 + k * 210, () => { s.append(p); follow(c); }));
    c.later(180 + plan.length * 210, () => s.end());
  };
  const dispatch = (c) => {
    const doing = c.$('[data-sa-doing]');
    if (doing.querySelector('[data-sa-agent]')) return;
    c.$('[data-sa-empty]')?.remove();
    agents.forEach((a, n) => { const row = O.add(doing, agentRow(a, n)); if (row && CH.motionOK()) row.style.setProperty('animation-delay', `${n * 90}ms`); });
    const box = add(c, '<div class="ch-toolcalls" data-sa-calls></div>');
    box.innerHTML = agents.map(callRow).join('');
    CH.scan(box);
    follow(c);
    doneCount(c, 0);
    context(c, 26);
  };

  G.scene(root, [
    { label: '指针点发送：任务消息从输入区弹上来，输入区色环开始转动', motion: ['press', 'pop', 'ring'], hold: 1400,
      run: (c) => { c.point('[data-sa-send]'); c.later(700, () => { c.press(); sendNow(c); c.later(300, () => c.hideCursor()); }); },
      settle: (c) => { sendNow(c); c.hideCursor(); } },
    { label: '主智能体说明拆法：回复逐词由虚到实地流出来', motion: ['swap', 'caret'], hold: 1900,
      run: (c) => say(c, false),
      settle: (c) => say(c, true) },
    { label: '派出三个子智能体：会话里三行调用扫着光，右侧“进行中”依次浮出三行，蓝点在呼吸，标题旁写“子智能体 0/3”', motion: ['rise', 'sheen', 'pulse'], hold: 2000,
      run: (c) => dispatch(c) },
    { label: '第一个做完：圆点跳一下，“运行中”换成“已完成”，下面一行换成结果；会话里那一行写上用时', motion: ['blip', 'swap'], hold: 1500,
      run: (c) => { setAgent(c, 0, 'done', '已完成', agents[0].done, '48 秒'); doneCount(c, 1); context(c, 31); } },
    { label: '第二个失败：圆点和字变成失败色，下面一行写明原因', motion: ['blip', 'swap'], hold: 1700,
      run: (c) => setAgent(c, 1, 'fail', '失败', agents[1].fail, '1 分 2 秒', 'fail') },
    { label: '自动重试：重新变回蓝点，写“第 2 次尝试”', motion: ['swap', 'pulse'], hold: 1600,
      run: (c) => setAgent(c, 1, 'run', '重试中', agents[1].retry) },
    { label: '第三个做完，“子智能体 2/3”', motion: ['blip', 'swap'], hold: 1400,
      run: (c) => { setAgent(c, 2, 'done', '已完成', agents[2].done, '1 分 21 秒'); doneCount(c, 2); context(c, 37); } },
    { label: '重试成功：第二个也做完，3/3；它补的测试文件浮进“改动”卡，总数滚到 +96 −3', motion: ['blip', 'rise', 'count'], hold: 1700,
      run: (c) => {
        setAgent(c, 1, 'done', '已完成', agents[1].done, '1 分 44 秒');
        doneCount(c, 3);
        const changes = c.$('[data-sa-changes]');
        if (!c.$('[data-sa-file]')) {
          const row = O.add(changes, testRow);
          const pr = changes.querySelector('.ch-changes-pr');
          if (pr && row) pr.before(row);
        }
        roll(c.$('[data-sa-add]'), 96);
        peek(c, changes);
        context(c, 44);
      } },
    { label: '主角：汇总结论一个字一个字由虚到实地浮上来，“汇总”二字流着品牌色，四周星闪', motion: ['rise', 'twinkle', 'drape'], hold: 3200,
      run: (c) => {
        const card = add(c, sumCard);
        const p = card.querySelector('[data-sa-sumtext]');
        if (CH.reveal) CH.reveal(p, summary);
        c.later(420, () => { if (CH.twinkle) CH.twinkle(card, { count: 7 }); });
      } },
    { label: '收尾：色环淡去停下，侧栏里的会话换成完成的圆点', motion: ['ring', 'blip'], hold: 2200,
      run: (c) => {
        c.$('[data-sa-composer]').dataset.state = 'idle';
        c.$('[data-sa-hint]').textContent = '';
        c.$('[data-sa-navstate]').innerHTML = '<span class="ch-dot ch-dot--pass ch-m-blip"></span><span class="ch-visually-hidden">，已完成</span>';
        context(c, 47);
      } },
  ]);
});
