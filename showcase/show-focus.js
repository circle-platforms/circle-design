/* icons: message-circle-question server clipboard-check chevron-right */
CH.ready(() => {
  const root = document.querySelector('[data-show]');
  if (!root) return;

  // Responses, delivery and confirmation are independent events. The last day's
  // total includes the three unfinished tasks even before they deliver anything.
  const week = [18, 15, 10, 14, 12, 17, 0];
  const rows = [
    ['认证接口回归测试', 2, '张三', '今天 16:08'],
    ['订单流程端到端验证', 1, '李四', '今天 15:42'],
    ['网关配置一致性检查', 3, '王五', '今天 15:36'],
    ['权限管理用例生成', 17, '赵六', '昨天 18:24', 2],
    ['账单导出数据检查', 12, '张三', '12-26'],
    ['登录会话超时验证', 8, '李四', '12-25', 1],
  ];
  const ask = [
    ['确认登录失败时的返回码', rows[0][0], 'message-circle-question'],
    ['选择订单回归测试环境', rows[1][0], 'server'],
  ];
  const review = rows.filter(r => r[4]).map(([name, , , , n]) => [name, n + ' 项要求未决', 'clipboard-check']);
  const focus = (c, left) => {
    const list = left ? ask.slice(-left) : review;
    c.$('[data-focus-title]').textContent = left ? left + ' 条请求等待回应' : '3 项要求未决';
    c.$('[data-focus-list]').innerHTML = list.map(([title, note, icon]) =>
      `<li class="ch-row ch-m-rise"><span class="g-focus-action" ${left ? '' : 'data-review'}>${CH.icon(icon, 18)}</span>
        <div class="ch-row-body"><a class="ch-row-title" href="show-verify.html">${title}</a><div class="ch-row-meta"><span>${note}</span></div></div>
        <span class="ch-row-side">${left ? '查看请求' : '查看依据'} ${CH.icon('chevron-right', 14)}</span></li>`).join('');
  };
  const paintRows = (c, left, done = false, another = false) => {
    const visible = another ? [['补全接口用例', 4, '王五', '今天 16:23'], ...rows].slice(0, 6) : rows;
    c.$('[data-focus-tasks]').innerHTML = visible.map(([name, n, who, time, pending], i) => {
      const index = i - Number(another), delivered = index >= 3 || (index === 0 && done);
      const [tone, label] = delivered ? ['pass','已交付'] : index >= 2 - left && index < 2 ? ['warn','待回应'] : ['info','进行中'];
      return `<tr><td><a class="ch-table-title" href="show-verify.html">${name}</a></td>
        <td><span class="ch-status ch-status--${tone}"><span class="ch-dot"></span>${label}</span></td>
        <td>${delivered ? n : 0} / ${n}</td><td>${pending ? pending + ' 项' : '—'}</td><td>${who}</td><td>${time}</td></tr>`;
    }).join('');
  };
  const plot = (c, last, extra = 0, month = false) => {
    const values = [...week.slice(0, -1), last];
    if (month) values.unshift(...Array.from({length: 23}, (_, i) => 3 + (i * 7) % 13));
    const cols = month ? 1 : 5;
    const path = (n, kind) => `<path class="g-${kind}-bar" d="${Array.from({ length: cols }, (_, x) => `M${x * 6 + 2} 108V${108 - n * 6}`).join('')}"/>`;
    c.$('[data-daily]').innerHTML = values.map((value, index) => {
      const date = new Date(2026, 11, 29 - values.length + index);
      const tick = date.getMonth() + 1 + '/' + date.getDate();
      const amount = index === values.length - 1 ? 6 + extra : value;
      return `<span title="${tick} · 已交付 ${value} / ${amount} 条"><svg viewBox="0 0 ${cols * 6 - 2} 108" preserveAspectRatio="none" aria-hidden="true">${path(18, 'grid')}${path(amount, 'total')}${path(value, 'done')}</svg>${month && ![1,7,14,21,28].includes(index) ? '' : tick}</span>`;
    }).join('');
    const delivered = values.reduce((sum, n) => sum + n, 0);
    CH.roll(c.$('[data-delivered]'), delivered);
    CH.roll(c.$('[data-total]'), delivered - last + 6 + extra);
  };
  const start = c => { focus(c, 2); paintRows(c, 2); plot(c, 0); };
  start({ $: selector => root.querySelector(selector) });
  G.scene(root, [
    { label: '两条请求等待回应。控制台展示请求，接收人在客户端回应。', motion: [], hold: 2800, run: c => c.point('[data-focus-list] li') },
    { label: '第一条已回应，交付数保持不变。', motion: ['rise'], hold: 2400, run: c => { c.hideCursor(); focus(c, 1); paintRows(c, 1); } },
    { label: '请求都已回应。两个已交付的任务仍有三项要求未决。', motion: ['rise'], hold: 2800, run: c => { focus(c, 0); paintRows(c, 0); } },
    { label: '认证接口的两个条目已交付，今天的蓝色点阵长高。', motion: ['count','flash'], hold: 2600, run: c => {
      paintRows(c, 0, true); plot(c, 2); c.$('[data-focus-tasks] tr').classList.add('ch-m-flash');
    } },
    { label: '新任务增加四个条目，已交付的数不变。', motion: ['rise','count'], hold: 2600, run: c => {
      paintRows(c, 0, true, true); c.$('[data-focus-tasks] tr').classList.add('ch-m-rise'); plot(c, 2, 4); CH.roll(c.$('[data-count]'), 13);
    } },
    { label: '切换到近 30 天，交付数与每天的柱子一起更新。', motion: ['count'], hold: 3400, run: c => {
      c.$('.ch-page-tabs a[aria-current]')?.removeAttribute('aria-current');
      c.$('[data-month]').setAttribute('aria-current', 'page');
      c.$('[data-period]').textContent = '近 30 天';
      CH.roll(c.$('[data-count]'), 36); plot(c, 2, 4, true);
    } },
  ]);
});
