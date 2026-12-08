/* Demo: the selection count, and new sessions arriving at the top. */
CH.init('[data-g-list-batch]', (box) => {
  const out = box.querySelector('.g-list-batch-count');
  box.addEventListener('change', () => { out.textContent = `已选 ${box.querySelectorAll('.ch-row-check:checked').length} 条`; });
});
CH.init('[data-g-list-live]', (box) => {
  const list = box.querySelector('[data-g-list-target]');
  const original = list.innerHTML;
  const sessions = [
    ['王五', '查阅产品手册 · apv 10.5 负载均衡', 'Cursor', '2 个事件'],
    ['赵六', '根据缺陷生成用例 · 上传超时', 'Google Antigravity', '9 个事件'],
    ['张三', '检查测试环境 · 预发布 1 号机', 'Circle 1.22.0', '3 个事件'],
  ];
  let n = 0;
  box.querySelector('[data-g-list-add]').addEventListener('click', () => {
    const [who, title, client, events] = sessions[n++ % sessions.length];
    const now = new Date();
    const li = document.createElement('li');
    li.className = 'ch-row is-new';
    li.innerHTML = `<span class="ch-row-lead"><span class="ch-avatar ch-avatar--xs" aria-hidden="true">${CH.initials(who, true)}</span></span><div class="ch-row-body"><a class="ch-row-title" href="#"></a><div class="ch-row-meta"><span>${who} · ${client}</span><span>${events}</span></div></div><div class="ch-row-side"><span class="ch-row-swap"><span class="ch-row-time">今天 ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}</span></span></div>`;
    li.querySelector('.ch-row-title').textContent = title;
    list.prepend(li);
    CH.announce(`新会话：${title}`);
  });
  box.addEventListener('ch:replay', () => { list.innerHTML = original; n = 0; });
});
