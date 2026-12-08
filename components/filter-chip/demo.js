/* Demo: ten sessions filtered by status and member. Rows that stay glide to their new places, rows that go blur
   away, rows that come back come into focus; the count rolls to the new number. */
CH.init('[data-g-chip-live]', (box) => {
  const rows = [
    ['登录接口在会话过期时返回 401', 'fail', '张三'], ['刷新令牌换取新令牌', 'pass', '李四'], ['刷新令牌过期后要求重新登录', 'fail', '张三'],
    ['退出登录后令牌失效', 'pass', '王五'], ['证书到期前 30 天提醒', 'info', '李四'], ['健康检查失败后摘除节点', 'pass', '张三'],
    ['负载均衡按权重分配', 'pass', '王五'], ['会话保持超时后重新分配', 'fail', '王五'], ['配置回滚到上一个版本', 'info', '张三'], ['日志按小时切分', 'pass', '李四'],
  ];
  const WORD = { fail: '未通过', info: '等待判定中', pass: '已通过' };
  const list = box.querySelector('[data-g-chip-list]');
  const result = box.querySelector('[data-g-chip-result]');
  const clear = box.querySelector('[data-chip-clear]');
  const memberChip = box.querySelector('[data-label="成员"]');
  const pop = document.getElementById(memberChip.getAttribute('commandfor'));
  const prefix = CH.uid('g-chip');
  result.innerHTML = '显示 <b>10</b> / 共 10 次会话';
  const count = result.querySelector('b');
  let shownBefore = rows.length;

  const paint = (shown) => {
    list.replaceChildren(...shown.map(([t, s, m]) => {
      const li = document.createElement('li');
      li.innerHTML = `<span class="ch-status ch-status--${s}"><span class="ch-dot"></span>${WORD[s]}</span><span class="g-chip-title"></span><span class="g-chip-who">${m}</span>`;
      li.querySelector('.g-chip-title').textContent = t;
      li.style.setProperty('view-transition-name', `${prefix}-${rows.findIndex((r) => r[0] === t)}`);
      li.style.setProperty('view-transition-class', 'g-chip-row');
      return li;
    }));
  };
  const render = (animate) => {
    const statuses = [...box.querySelectorAll('.ch-chip[aria-pressed="true"]')].map((c) => c.dataset.status);
    const members = [...pop.querySelectorAll('input:checked')].map((i) => i.value);
    const shown = rows.filter(([, s, m]) => (!statuses.length || statuses.includes(s)) && (!members.length || members.includes(m)));
    if (animate && document.startViewTransition && CH.motionOK() && document.visibilityState === 'visible') {
      const t = document.startViewTransition(() => paint(shown));
      t.ready.catch(() => {});
      t.finished.catch(() => {});
    } else paint(shown);
    CH.countUp(count, shown.length, { from: shownBefore, duration: animate ? CH.dur('dur-slow') * 1.6 : 0 });
    shownBefore = shown.length;
    clear.hidden = statuses.length + (members.length ? 1 : 0) < 2;
    if (animate) CH.announce(`显示 ${shown.length} / 共 ${rows.length} 次会话`);
  };
  box.addEventListener('ch-change', () => render(true));
  pop.querySelector('[data-g-chip-none]').addEventListener('click', () => {
    for (const i of pop.querySelectorAll('input:checked')) i.checked = false;
    CH.chipLabel(memberChip);
    render(true);
  });
  render(false);
});

/* Demo: replay puts the removed filters back. */
CH.init('[data-g-chip-active]', (row) => {
  const original = row.innerHTML;
  row.addEventListener('ch:replay', () => { row.innerHTML = original; CH.scan(row); });
});
