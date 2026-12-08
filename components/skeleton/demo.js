/* icons: check x */
/* Demo: first load shows placeholders, then rows rise in; reloading dims the rows and flashes the one that changed. */
CH.init('[data-g-skel-live]', (box) => {
  const target = box.querySelector('[data-g-skel-target]');
  const rows = [
    ['张', '生成用例 · 登录接口在会话过期时返回 401', '张三 · Cursor · 17 个事件', 'pass', '已通过', '10:24'],
    ['李', '查看资料 · 错误码对照表.xlsx', '李四 · Circle 1.22.0 · 3 个事件', 'pass', '已通过', '09:58'],
    ['王', '准备测试环境 · apv 10.5', '王五 · Claude Code · 6 个事件', 'fail', '未通过', '09:31'],
  ];
  const skeleton = () => `<div class="ch-skel-list" aria-hidden="true">${rows.map(() => '<div class="ch-skel-row"><span class="ch-skel ch-skel--circle"></span><div class="ch-skel-stack"><span class="ch-skel ch-skel--title" data-vars="--w:60%"></span><span class="ch-skel ch-skel--sm" data-vars="--w:36%"></span></div><span class="ch-skel ch-skel--pill"></span><span class="ch-skel ch-skel--sm" data-vars="--w:40px"></span></div>').join('')}</div><span class="ch-visually-hidden">正在读取会话</span>`;
  const badge = (tone, words) => `<span class="ch-badge ch-badge--${tone}">${CH.icon(tone === 'pass' ? 'check' : 'x', 12)}${words}</span>`;
  const real = () => `<div>${rows.map(([face, title, meta, tone, words, time]) => `<div class="g-skel-row"><span class="g-skel-face">${face}</span><div class="g-skel-main"><span class="g-skel-title">${title}</span><span class="g-skel-meta">${meta}</span></div>${badge(tone, words)}<span class="ch-time">${time}</span></div>`).join('')}</div>`;
  let timer;
  const first = () => {
    clearTimeout(timer);
    target.setAttribute('aria-busy', 'true');
    target.classList.remove('ch-skel-fade');
    CH.swap(target, skeleton());
    timer = setTimeout(() => {
      CH.swap(target, real());
      target.removeAttribute('aria-busy');
      target.classList.add('ch-skel-fade');
      CH.announce('已载入 3 个会话');
    }, 1400);
  };
  const reload = () => {
    if (target.getAttribute('aria-busy') === 'true' || !target.querySelector('.g-skel-row')) return;
    clearTimeout(timer);
    target.setAttribute('aria-busy', 'true');
    timer = setTimeout(() => {
      const row = target.querySelectorAll('.g-skel-row')[2];
      row.querySelector('.ch-badge').outerHTML = badge('pass', '已通过');
      row.querySelector('.ch-badge').classList.add('ch-m-swap');
      const time = row.querySelector('.ch-time');
      time.textContent = '10:31';
      time.classList.add('ch-m-swap');
      row.classList.remove('ch-m-flash');
      void row.offsetWidth;
      row.classList.add('ch-m-flash');
      target.removeAttribute('aria-busy');
      CH.announce('已更新 1 个会话');
    }, 1200);
  };
  box.querySelector('[data-g-skel-first]').addEventListener('click', first);
  box.querySelector('[data-g-skel-reload]').addEventListener('click', reload);
  box.addEventListener('ch:replay', first);
  first();
});
