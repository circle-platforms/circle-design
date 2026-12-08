/* icons: file-text search square-terminal pencil */
/* Demo: three calls run one after another, the way they stream into a conversation. */
CH.init('[data-g-toolcall-live]', (list) => {
  const calls = [
    ['file-text', '读取', '正在读取', 'src/auth/refresh.ts', '第 1–120 行', 700, '0.7 秒'],
    ['search', '搜索', '正在搜索', '"isExpired("', '', 900, '0.2 秒'],
    ['square-terminal', '运行', '正在运行', 'npm test -- auth', '', 2200, '12.8 秒'],
    ['pencil', '编辑', '正在编辑', 'src/auth/refresh.ts', '', 900, null],
  ];
  let timers = [];
  const clear = () => { for (const t of timers) clearTimeout(t); timers = []; list.replaceChildren(); };
  const add = (i) => {
    if (i >= calls.length) return;
    const [icon, verb, doing, obj, meta, ms, time] = calls[i];
    const el = document.createElement('div');
    el.className = 'ch-toolcall ch-m-rise';
    el.dataset.state = 'running';
    el.innerHTML = `<div class="ch-toolcall-row">${CH.icon(icon, 14, 'ch-toolcall-icon')}<span class="ch-toolcall-verb">${doing}</span><code class="ch-toolcall-obj"></code>${meta ? `<span class="ch-toolcall-meta">${meta}</span>` : ''}<span class="ch-toolcall-end"><span class="ch-toolcall-spin" aria-hidden="true"></span></span></div>`;
    el.querySelector('code').textContent = obj;
    list.append(el);
    timers.push(setTimeout(() => {
      el.dataset.state = 'done';
      el.querySelector('.ch-toolcall-verb').textContent = verb;
      el.querySelector('.ch-toolcall-end').innerHTML = time ? `<span class="ch-toolcall-time ch-m-fade">${time}</span>` : '<span class="ch-toolcall-diff ch-m-fade"><span class="is-add">+12</span> <span class="is-del">−3</span></span>';
      timers.push(setTimeout(() => add(i + 1), 260));
    }, ms));
  };
  const start = () => { clear(); add(0); };
  list.addEventListener('ch:replay', start);
  const io = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) { io.disconnect(); start(); } });
  io.observe(list);
});
