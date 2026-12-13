/* icons: bot users terminal check copy shield-alert chevron-right file-plus */
/* 多个子代理一起干活：交代任务 → 回复说明拆法 → 一行“正在运行 3 个子代理”，行下三个子代理链接，右侧“进行中”浮出三行
   → 一个做完离开“进行中” → 一个要批准，批准卡弹出，点“允许本次” → 全部做完，那一行换成“运行了 3 个子代理”
   → 最终回复逐字浮现。 */
CH.ready(() => {
  const root = document.querySelector('[data-show]');
  if (!root) return;
  const I = (n, s = 14, cls = '') => CH.icon(n, s, cls);
  const O = CH.overview;

  const follow = (c) => {
    const v = c.$('[data-sa-convo]');
    if (v) v.scrollTo({ top: v.scrollHeight, behavior: CH.motionOK() ? 'smooth' : 'auto' });
  };
  const add = (c, html, where = '[data-sa-thread]') => {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    const el = t.content.firstElementChild;
    c.$(where).append(el);
    CH.scan(el);
    follow(c);
    return el;
  };
  const roll = (el, to) => { if (!el) return; if (CH.roll) CH.roll(el, to, { format: 'raw' }); else el.textContent = String(to); };
  const context = (c, pct) => CH.ctxSet(c.$('[data-sa-ctx]'), pct);
  const composer = (c, state) => { c.$('[data-sa-composer]').dataset.state = state; };
  /* The session's mark in the sidebar: a blue dot while it runs, an orange one while it waits on the person. */
  const navState = (c, state) => {
    const html = state === 'run' ? '<span class="ch-dot ch-dot--info ch-m-pulse"></span><span class="ch-visually-hidden">，正在运行</span>'
      : state === 'wait' ? '<span class="ch-dot ch-dot--warn"></span><span class="ch-visually-hidden">，等待回应中</span>' : '';
    for (const el of c.$$('[data-sa-navstate]')) el.innerHTML = html;
  };
  /* The 子代理 button in the head counts the subagents still at work, and its name says so. */
  const agentBadge = (c, n) => {
    const b = c.$('[data-sa-agentbadge]');
    if (!b) return;
    b.hidden = !n;
    if (n) O.swapText(b, String(n));
    c.$('[data-sa-agentbtn]')?.setAttribute('aria-label', n ? `子代理 面板，正在运行 ${n} 个子代理` : '子代理 面板');
  };

  setInterval(() => {
    for (const row of root.querySelectorAll('[data-sa-tick]:not(.is-done)')) {
      const s = Number(row.dataset.s) + 1;
      row.dataset.s = String(s);
      CH.jobTick(row, s);
    }
  }, 1000);

  /* Subagents are named "<type>: <what Circle sent it to do>"; the overview shows the two apart. */
  const agents = [
    { type: 'explore', task: '查找登录接口的调用方' },
    { type: 'general-purpose', task: '补上刷新令牌过期的测试' },
    { type: 'explore', task: '核对错误码对照表' },
  ];
  const userMsg = '<article class="ch-msg is-new" aria-label="我的消息 · 14:02"><div class="ch-msg-bubble"><p class="ch-msg-text">改动做完了，帮我全面检查一遍：调用方、测试、错误码都看看，能同时做的同时做。</p></div><div class="ch-msg-foot"><span class="ch-time">14:02</span></div></article>';
  const plan = ['p', '这件事拆成三部分，', '交给三个子代理同时做：', '找调用方、', '补测试、', '核对错误码。', '它们做完我来汇总。'];
  const link = (a, n) => `<a class="ch-toolcall-agent" href="#" data-sa-link="${n}">${I('users', 12)}<span>${a.type}: ${a.task}</span><span class="ch-status ch-status--info"><span class="ch-dot ch-m-pulse"></span>运行中</span></a>`;
  const agentRow = (a, n) => `<button type="button" class="ch-overview-row" data-sa-agent="${n}">${I('bot', 16)}<span class="ch-overview-two"><span class="ch-overview-name">${a.type}</span><span class="ch-overview-sub">${a.task}</span></span><span class="ch-overview-end"><span class="ch-overview-dot" data-state="run"></span><span data-ov-word>工作中</span></span></button>`;
  const group = `<div class="g-sagent-calls" data-sa-calls><details class="ch-toolgroup" data-state="running" data-sa-group><summary><span class="ch-toolgroup-spin" aria-hidden="true" data-sa-spin></span><span class="ch-toolgroup-sum" data-sa-gsum><span class="ch-toolgroup-doing">正在运行 3 个子代理</span></span><span class="ch-toolgroup-clock" data-sa-clock>思考 · 3.4 秒</span>${I('chevron-right', 14, 'ch-toolgroup-chev')}</summary><div class="ch-toolgroup-list"><div class="ch-toolcalls ch-toolcalls--stack">${agents.map((a) => `<div class="ch-toolcall" data-state="running"><div class="ch-toolcall-row">${I('users', 14, 'ch-toolcall-icon')}<span class="ch-toolcall-verb">task</span><span class="ch-toolcall-obj">${a.task}</span></div></div>`).join('')}</div></div></details><div class="ch-toolcall-agents">${agents.map(link).join('')}</div></div>`;
  const request = `<section class="ch-request" aria-labelledby="sa-req" data-sa-request><header class="ch-request-head">${I('shield-alert', 14)}<strong id="sa-req">execute</strong><span class="ch-request-why">运行 shell 命令</span><small class="ch-request-from">general-purpose: 补上刷新令牌过期的测试</small></header><pre class="ch-request-what">npm test -- auth</pre><div class="ch-request-acts"><button type="button" class="ch-btn ch-btn--primary ch-btn--sm" data-sa-allow>允许本次</button><button type="button" class="ch-btn ch-btn--secondary ch-btn--sm">本会话内允许</button><button type="button" class="ch-btn ch-btn--secondary ch-btn--sm">拒绝</button><button type="button" class="ch-btn ch-btn--ghost ch-btn--sm">拒绝并说明</button></div></section>`;
  const testRow = `<button type="button" class="ch-overview-row" data-sa-file>${I('file-plus', 16)}<span class="ch-overview-name">refresh-expiry.test.ts</span><span class="ch-overview-path">tests/auth</span><span class="ch-overview-end"><span class="ch-overview-letter" data-letter="A">A</span><span class="ch-changes-n"><span class="is-add">+36</span><span class="is-del">−0</span></span></span></button>`;
  const answer = '三件事都做完了：登录接口的 4 处调用方都已改为处理 401；新补的 3 条测试全部通过；错误码与对照表第 12–14 行一致。';
  const finalReply = `<article class="ch-reply g-sagent-sum" aria-label="Circle 的回复 · 14:09" data-sa-sum><div class="ch-reply-body"><p data-sa-sumtext>${answer}</p></div><footer class="ch-reply-foot"><span class="ch-time">14:09</span><span class="ch-reply-usage">6 分 48 秒 · ↑ 84,120 · ↓ 4,306 · $0.27</span><button type="button" class="ch-copy" aria-label="复制消息"><span class="ch-copy-marks">${I('copy', 14, 'ch-copy-idle')}${I('check', 14, 'ch-copy-done')}</span></button></footer></article>`;

  const peek = (c, el) => {
    const list = c.$('.ch-overview-list');
    if (!list || !el) return;
    const z = parseFloat(getComputedStyle(c.stage.closest('.g-window')).zoom) || 1;
    const lr = list.getBoundingClientRect(), r = el.getBoundingClientRect();
    const by = r.bottom > lr.bottom - 8 ? (r.bottom - lr.bottom) / z + 12 : r.top < lr.top ? (r.top - lr.top) / z - 12 : 0;
    if (by) list.scrollBy({ top: by, behavior: CH.motionOK() ? 'smooth' : 'auto' });
  };
  /* The folded line, as the code words it: finished subagents first, those still at work after. */
  const groupLine = (c, done, clock) => {
    const sum = c.$('[data-sa-gsum]');
    if (!sum) return;
    const left = 3 - done;
    const text = [done ? `运行了 ${done} 个子代理` : '', left ? `正在运行 ${left} 个子代理` : ''].filter(Boolean).join('，');
    sum.innerHTML = left ? `${done ? `运行了 ${done} 个子代理，` : ''}<span class="ch-toolgroup-doing">正在运行 ${left} 个子代理</span>` : text;
    sum.classList.remove('ch-m-swap'); void sum.offsetWidth; sum.classList.add('ch-m-swap');
    const g = c.$('[data-sa-group]');
    if (!left && g) { g.dataset.state = 'done'; c.$('[data-sa-spin]')?.remove(); c.$('[data-sa-clock]')?.remove(); }
    else if (clock) { const k = c.$('[data-sa-clock]'); if (k) k.textContent = clock; }
  };
  const linkState = (c, n, tone, word) => {
    const s = c.$(`[data-sa-link="${n}"] .ch-status`);
    if (!s) return;
    s.className = `ch-status ch-status--${tone}`;
    s.innerHTML = `<span class="ch-dot ch-m-blip"></span>${word}`;
  };
  /* A subagent that is done is no longer "in progress": its row leaves, the card's summary counts down. */
  const leaveDoing = (c, n) => {
    const row = c.$(`[data-sa-agent="${n}"]`);
    if (row) row.remove();
    const left = c.$$('[data-sa-agent]').length;
    agentBadge(c, left);
    const card = c.$('[data-sa-doing]');
    if (!left) { if (card) card.hidden = true; }
    else O.swapText(c.$('[data-sa-doingsum]'), `${left} 个子代理`);
  };

  const sendNow = (c) => {
    const input = c.$('[data-sa-input]');
    input.value = '';
    input.dispatchEvent(new Event('input'));
    if (!c.$('[data-sa-thread] .ch-msg')) add(c, userMsg);
    composer(c, 'working');
    navState(c, 'run');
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
    if (c.$('[data-sa-calls]')) return;
    add(c, group);
    const doing = c.$('[data-sa-doing]');
    doing.hidden = false;
    agentBadge(c, 3);
    agents.forEach((a, n) => { const row = O.add(doing, agentRow(a, n)); if (row && CH.motionOK()) row.style.setProperty('animation-delay', `${n * 90}ms`); });
    O.swapText(c.$('[data-sa-doingsum]'), '3 个子代理');
    context(c, 26);
  };
  const ask = (c) => {
    if (c.$('[data-sa-request]')) return;
    O.state(c.$('[data-sa-agent="1"]'), 'wait', '等待批准中', 'wait');
    add(c, request);
    c.$('[data-sa-pending]').hidden = false;
    composer(c, 'waiting');
    navState(c, 'wait');
    groupLine(c, 1, '思考 · 1 分 12 秒');
  };
  const allow = (c) => {
    const req = c.$('[data-sa-request]');
    if (req) { req.classList.add('is-leaving'); c.later(320, () => req.remove()); }
    c.$('[data-sa-pending]').hidden = true;
    composer(c, 'working');
    navState(c, 'run');
    O.state(c.$('[data-sa-agent="1"]'), 'run', '工作中');
  };

  G.scene(root, [
    { label: '指针点发送：任务消息从输入区弹上来，输入区色环开始转动', motion: ['press', 'pop', 'ring'], hold: 1400,
      run: (c) => { c.point('[data-sa-send]'); c.later(700, () => { c.press(); sendNow(c); c.later(300, () => c.hideCursor()); }); },
      settle: (c) => { sendNow(c); c.hideCursor(); } },
    { label: '先说拆法：回复逐词由虚到实地流出来', motion: ['swap', 'caret'], hold: 1900,
      run: (c) => say(c, false),
      settle: (c) => say(c, true) },
    { label: '派出三个子代理：会话里一行“正在运行 3 个子代理”扫着光、末尾走着这一轮的用时，行下三个子代理链接；右侧“进行中”依次浮出三行，蓝点在呼吸，标题旁写“3 个子代理”，顶栏“子代理”按钮上出现 3', motion: ['rise', 'sheen', 'pulse'], hold: 2200,
      run: (c) => dispatch(c) },
    { label: '第一个做完：链接上的“运行中”换成“已完成”，它离开“进行中”，标题旁换成“2 个子代理”；那一行写“运行了 1 个子代理，正在运行 2 个子代理”', motion: ['blip', 'swap'], hold: 1700,
      run: (c) => { linkState(c, 0, 'pending', '已完成'); leaveDoing(c, 0); groupLine(c, 1, '思考 · 52.0 秒'); context(c, 31); } },
    { label: '第二个要运行命令：它的圆点变成注意色写“等待批准中”，批准卡从下方弹出、外框光带转圈；输入区上方一行“1 个请求等待处理”，色环停住，侧栏里的会话换成橙点', motion: ['blip', 'pop', 'beam'], hold: 2200,
      run: (c) => ask(c) },
    { label: '指针点“允许本次”：卡片淡出，提示行收起，色环接着转，圆点变回蓝色“工作中”', motion: ['press', 'out', 'blip'], hold: 1500,
      run: (c) => { c.point('[data-sa-allow]'); c.later(650, () => { c.press(); allow(c); c.later(300, () => c.hideCursor()); }); },
      settle: (c) => { allow(c); c.$('[data-sa-request]')?.remove(); c.hideCursor(); } },
    { label: '另外两个也做完：链接都写“已完成”，那一行换成“运行了 3 个子代理”，“进行中”没有内容就不再显示；补的测试文件浮进“改动”卡，总数滚到 +96 −3', motion: ['swap', 'rise', 'count'], hold: 1900,
      run: (c) => {
        linkState(c, 2, 'pending', '已完成'); leaveDoing(c, 2);
        linkState(c, 1, 'pending', '已完成'); leaveDoing(c, 1);
        groupLine(c, 3);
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
    { label: '主角：汇总回复一个字一个字由虚到实地浮上来；下面一行是时间和这一轮的用量', motion: ['rise'], hold: 3200,
      run: (c) => {
        if (c.$('[data-sa-sum]')) return;
        const card = add(c, finalReply);
        const p = card.querySelector('[data-sa-sumtext]');
        if (CH.reveal) CH.reveal(p, answer);
      } },
    { label: '收尾：色环淡去停下，侧栏里的会话不再带圆点', motion: ['ring'], hold: 2200,
      run: (c) => {
        composer(c, 'idle');
        navState(c, '');
        context(c, 47);
      } },
  ]);
});
