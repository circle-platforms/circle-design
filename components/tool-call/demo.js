/* icons: file-text terminal file-diff check */
/* Demo: calls run one after another, the way they stream into an opened tool group. */
CH.init('[data-g-toolcall-live]', (list) => {
  const calls = [
    ['file-text', 'read_file', 'src/auth/refresh.ts', 700, '0.7 秒', ''],
    ['file-text', 'grep', 'isExpired(', 900, '0.2 秒', ''],
    ['terminal', 'execute', '运行认证相关的测试', 2200, '12.8 秒', ''],
    ['file-diff', 'edit_file', 'src/auth/refresh.ts', 900, '0.2 秒', '<span class="ch-toolcall-diff ch-m-fade"><span class="is-add">+12</span> <span class="is-del">−3</span></span>'],
  ];
  let timers = [];
  const clear = () => { for (const t of timers) clearTimeout(t); timers = []; list.replaceChildren(); };
  const add = (i) => {
    if (i >= calls.length) return;
    const [icon, name, obj, ms, time, diff] = calls[i];
    const el = document.createElement('div');
    el.className = 'ch-toolcall ch-m-rise';
    el.dataset.state = 'running';
    el.innerHTML = `<div class="ch-toolcall-row">${CH.icon(icon, 14, 'ch-toolcall-icon')}<span class="ch-toolcall-verb"></span><span class="ch-toolcall-obj"></span><span class="ch-toolcall-end"><span class="ch-toolcall-spin" aria-hidden="true"></span><span class="ch-toolcall-state">运行中</span></span></div>`;
    el.querySelector('.ch-toolcall-verb').textContent = name;
    el.querySelector('.ch-toolcall-obj').textContent = obj;
    list.append(el);
    timers.push(setTimeout(() => {
      el.dataset.state = 'done';
      el.querySelector('.ch-toolcall-end').innerHTML = `${diff}<span class="ch-toolcall-time ch-m-fade">${time}</span>${CH.icon('check', 13, 'ch-toolcall-done')}<span class="ch-visually-hidden">完成</span>`;
      timers.push(setTimeout(() => add(i + 1), 260));
    }, ms));
  };
  const start = () => { clear(); add(0); };
  list.addEventListener('ch:replay', start);
  const io = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) { io.disconnect(); start(); } });
  io.observe(list);
});
