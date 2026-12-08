/* Demo: new sessions arrive at the top of the list, rise in and flash once; the list announces them. */
CH.init('[data-g-session-live]', (box) => {
  const list = box.querySelector('.ch-session-list');
  const first = list.innerHTML;
  const incoming = [
    ['查看资料 · 错误码对照表.xlsx · 第 12–14 行', '李四', 'Claude Code'],
    ['准备测试环境 · 预发环境 B', '王五', 'Cursor'],
    ['生成用例 · 退出登录后令牌失效', '赵六', 'Google Antigravity'],
    ['客户端 · 会话', '张三', '客户端'],
  ];
  let i = 0;
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  box.querySelector('[data-g-session-add]').addEventListener('click', () => {
    const [title, who, client] = incoming[i++ % incoming.length];
    const li = document.createElement('li');
    li.className = 'is-new';
    li.innerHTML = `<a class="ch-session" href="#"><span class="ch-session-main"><span class="ch-session-title">${esc(title)}</span><span class="ch-session-meta"><span>${esc(who)}</span><span>${esc(client)}</span></span></span><span class="ch-session-events"><span><b>1</b>个事件</span></span><span class="ch-session-result"><span class="ch-status ch-status--info"><span class="ch-dot ch-m-pulse"></span>正在进行</span></span><span class="ch-session-time"><time>今天 11:3${i % 10}</time><small>刚刚开始</small></span></a>`;
    list.prepend(li);
    CH.announce(`新会话：${title}，${who}`);
    while (list.children.length > 5) list.lastElementChild.remove();
  });
  document.addEventListener('ch:replay', (e) => { if (e.target.contains?.(box)) { list.innerHTML = first; i = 0; } });
});
