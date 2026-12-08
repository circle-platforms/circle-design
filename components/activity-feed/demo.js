/* Demo: new activity arrives at the top. */
CH.init('[data-g-feed-live]', (feed) => {
  const list = feed.querySelector('[data-g-feed-target]');
  const original = list.innerHTML;
  const stage = feed.closest('.g-stage-inner');
  const items = [
    ['李四', 'Claude Code', '开始了 ', '检查测试环境 · 预发布 2 号机', ''],
    ['王五', 'Cursor', '把 ', '错误码 4012 表示令牌已被收回', ' 分享到公共空间'],
    ['赵六', 'Google Antigravity', '更新了 ', '接口规范 › 上传', ''],
  ];
  let n = 0;
  stage?.querySelector('[data-g-feed-add]')?.addEventListener('click', () => {
    const [who, client, verb, obj, tail] = items[n++ % items.length];
    const now = new Date();
    const hm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const li = document.createElement('li');
    li.className = 'ch-feed-item is-new';
    li.innerHTML = `<span class="ch-feed-lead"><span class="ch-avatar ch-avatar--sm" aria-hidden="true">${CH.initials(who)}</span></span><div class="ch-feed-body"><p class="ch-feed-text"><b>${who}</b> · ${client} ${verb}<a href="#"></a>${tail}</p></div><time class="ch-feed-time" datetime="${now.toISOString()}">${hm}</time>`;
    li.querySelector('a').textContent = obj;
    list.prepend(li);
    CH.announce('1 条新动态');
  });
  stage?.addEventListener('ch:replay', () => { list.innerHTML = original; n = 0; CH.scan(list); });
});
