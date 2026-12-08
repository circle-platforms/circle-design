/* icons: chevron-left chevron-right */
/* Demo: a working pager over a fake total, and a list that loads more. */
CH.init('[data-g-pager]', (nav) => {
  const total = Number(nav.dataset.total), size = Number(nav.dataset.size);
  const pages = Math.ceil(total / size);
  const box = nav.querySelector('.ch-pager-pages');
  const info = nav.querySelector('.ch-pager-info');
  let page = 2;
  const link = (label, attrs) => `<a href="#" ${attrs}>${label}</a>`;
  const render = () => {
    const from = (page - 1) * size + 1, to = Math.min(page * size, total);
    info.innerHTML = `显示 <b>${from}–${to}</b> / 共 <b>${CH.fmt.num(total)}</b>`;
    info.classList.remove('is-changing'); void info.offsetWidth; info.classList.add('is-changing');
    const show = new Set([1, pages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pages));
    let html = link(CH.icon('chevron-left', 16), `class="ch-pager-step" aria-label="上一页" data-go="${page - 1}"${page === 1 ? ' aria-disabled="true"' : ''}`);
    let last = 0;
    for (const p of [...show].sort((a, b) => a - b)) {
      if (p - last > 1) html += '<span class="ch-pager-gap" aria-hidden="true">…</span>';
      html += link(String(p), `class="ch-pager-page" aria-label="第 ${p} 页" data-go="${p}"${p === page ? ' aria-current="page"' : ''}`);
      last = p;
    }
    html += link(CH.icon('chevron-right', 16), `class="ch-pager-step" aria-label="下一页" data-go="${page + 1}"${page === pages ? ' aria-disabled="true"' : ''}`);
    box.innerHTML = html;
  };
  box.addEventListener('click', (e) => {
    const a = e.target.closest('[data-go]');
    if (!a) return;
    e.preventDefault();
    if (a.getAttribute('aria-disabled') === 'true') return;
    page = Number(a.dataset.go);
    render();
    box.querySelector('[aria-current]')?.focus();
    CH.announce(`第 ${page} 页，${info.textContent}`);
  });
  render();
});

CH.init('[data-g-pager-more]', (wrap) => {
  const total = Number(wrap.dataset.total), size = Number(wrap.dataset.size);
  const rows = wrap.querySelector('.g-pager-rows');
  const info = wrap.querySelector('.ch-pager-info');
  const btn = wrap.querySelector('[data-g-pager-load]');
  const names = ['张三 · Cursor 更新了 接口规范 › 认证', '李四 · Circle 1.22.0 新建了 错误码 › 401', '王五 · Claude Code 分享了 分页与限流', '赵六 · Circle 1.22.0 验证了 2 条来源', '张三 · Circle 1.22.0 更新了 刷新令牌', '李四 · Cursor 收回了 旧版登录说明', '王五 · 客户端 新建了 测试环境 › 环境 3', '赵六 · Claude Code 更新了 apv 10.5 › 命令参考', '张三 · Cursor 验证了 1 条来源'];
  const times = ['10:24', '10:02', '09:51', '09:40', '09:12', '昨天 18:30', '昨天 17:05', '昨天 15:44', '12-06'];
  let shown = 0;
  const add = (n, animate) => {
    const start = shown;
    for (let i = start; i < Math.min(start + n, total); i++) {
      const li = document.createElement('li');
      li.className = animate ? 'g-pager-row ch-m-rise' : 'g-pager-row';
      if (animate) li.style.setProperty('--i', String(i - start));
      li.innerHTML = `<span></span><span class="ch-time">${times[i]}</span>`;
      li.firstChild.textContent = names[i];
      rows.append(li);
    }
    shown = Math.min(start + n, total);
    const all = shown >= total;
    info.textContent = all ? `已显示全部 ${total} 条` : `显示 ${shown} / 共 ${total}`;
    btn.hidden = all;
  };
  btn.addEventListener('click', () => {
    if (btn.getAttribute('aria-busy') === 'true') return;
    btn.setAttribute('aria-busy', 'true');
    setTimeout(() => { btn.removeAttribute('aria-busy'); add(size, CH.motionOK()); CH.announce(info.textContent); }, 700);
  });
  const reset = () => { rows.replaceChildren(); shown = 0; add(size, false); };
  wrap.addEventListener('ch:replay', reset);
  reset();
});
