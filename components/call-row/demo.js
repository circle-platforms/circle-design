/* icons: chevron-right */
/* Demo: three calls arrive at the top of the log. */
CH.init('[data-g-calls-live]', (list) => {
  const first = list.innerHTML;
  const calls = [
    ['14:02:17', '读取知识', '接口规范 › 认证', '张三 · Circle', 'ok', '成功', '0.4 秒'],
    ['14:02:31', '提交结果', '17 条用例', '张三 · Circle', 'refused', '被拒绝', '1.2 秒'],
    ['14:03:02', '开始运行', '生成用例', '王五 · Claude Code', 'ok', '成功', '0.9 秒'],
  ];
  let timers = [];
  const row = ([time, verb, obj, who, result, word, dur]) => {
    const li = document.createElement('li');
    li.innerHTML = `<details class="ch-call ch-m-rise ch-m-flash" data-result="${result}"><summary><span class="ch-call-time">${time}</span><span class="ch-call-what"><span class="ch-call-verb">${verb}</span><span class="ch-call-obj">${obj}</span></span><span class="ch-call-who">${who}</span><span class="ch-call-result"><span class="ch-dot"></span>${word}</span><span class="ch-call-dur">${dur}</span>${CH.icon('chevron-right', 14, 'ch-call-chev')}</summary><div class="ch-call-body"><p class="ch-call-out">${result === 'ok' ? '完成' : '服务器拒绝了：引用的原文找不到。先读取这一段，再引用读到的地址。'}</p></div></details>`;
    return li;
  };
  const start = () => {
    for (const t of timers) clearTimeout(t);
    timers = [];
    list.innerHTML = first;
    calls.forEach((c, i) => timers.push(setTimeout(() => { list.prepend(row(c)); CH.announce('新增 1 次调用'); }, 700 + i * 1300)));
  };
  document.addEventListener('ch:replay', (e) => { if (e.target.contains(list)) start(); });
  const io = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) { io.disconnect(); start(); } });
  io.observe(list);
});
