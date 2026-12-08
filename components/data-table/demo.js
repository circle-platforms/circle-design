/* Demo: live updates (a number rolls, a new session arrives), a first load and a reload. */
CH.init('[data-g-table-live]', (wrap) => {
  const body = wrap.querySelector('tbody');
  const original = body.innerHTML;
  const stage = wrap.closest('.g-stage-inner');
  const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  stage?.querySelector('[data-g-table-tick]')?.addEventListener('click', () => {
    const cell = body.querySelector('[data-g-table-events]');
    const from = Number(cell.textContent) || 0;
    CH.countUp(cell, from + 3, { from, format: 'raw' });
    restart(cell.closest('tr'), 'ch-m-flash');
    CH.announce('李四的会话又有 3 个事件');
  });
  const sessions = [
    ['根据缺陷生成用例 · 上传超时重试', '王五', 'Cursor'],
    ['检查测试环境 · 预发布 1 号机', '赵六', 'Google Antigravity'],
  ];
  let n = 0;
  stage?.querySelector('[data-g-table-add]')?.addEventListener('click', () => {
    const [title, who, client] = sessions[n++ % sessions.length];
    const now = new Date();
    const hm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const tr = document.createElement('tr');
    tr.className = 'is-new';
    tr.innerHTML = `<td class="is-primary" data-label="会话"><a class="ch-table-title" href="#"></a></td><td data-label="成员">${who}</td><td data-label="客户端" class="is-nowrap">${client}</td><td class="is-nowrap" data-label="开始" data-value="${now.toISOString()}"><time class="ch-when ch-when--mono" datetime="${now.toISOString()}">今天 ${hm}</time></td><td class="is-num" data-label="事件">1</td><td data-label="结果"><span class="ch-status ch-status--info"><span class="ch-dot ch-m-pulse"></span>正在运行</span></td>`;
    tr.querySelector('a').textContent = title;
    body.prepend(tr);
    CH.scan(tr);
    CH.announce(`新会话：${title}`);
  });
  stage?.addEventListener('ch:replay', () => { body.innerHTML = original; n = 0; CH.scan(body); });
});

CH.init('[data-g-table-first]', (wrap) => {
  const body = wrap.querySelector('tbody');
  const placeholder = body.innerHTML;
  const rows = '<tr><td class="is-primary" data-label="凭据">测试机 · 张三</td><td data-label="范围" class="is-muted">知识库、工作流</td><td class="is-num ch-when--mono" data-label="最近使用">今天 10:24</td></tr><tr><td class="is-primary" data-label="凭据">夜间巡检脚本</td><td data-label="范围" class="is-muted">只读</td><td class="is-num ch-when--mono" data-label="最近使用">11-30</td></tr><tr><td class="is-primary" data-label="凭据">CI 机器</td><td data-label="范围" class="is-muted">工作流</td><td class="is-num ch-when--mono" data-label="最近使用">10-02</td></tr>';
  let timer;
  const load = () => {
    clearTimeout(timer);
    wrap.setAttribute('aria-busy', 'true');
    body.innerHTML = placeholder;
    CH.vars(body);
    timer = setTimeout(() => {
      body.innerHTML = rows;
      [...body.rows].forEach((r, i) => { r.style.setProperty('--i', String(i)); r.classList.add('ch-m-rise'); });
      wrap.removeAttribute('aria-busy');
      timer = setTimeout(load, 3600);
    }, 2200);
  };
  CH.inView(wrap, load);
  wrap.closest('.g-stage-inner')?.addEventListener('ch:replay', load);
});

CH.init('[data-g-table-reload]', (wrap) => {
  const btn = wrap.parentElement.querySelector('[data-g-table-reload-btn]');
  btn.addEventListener('click', () => {
    if (wrap.getAttribute('aria-busy') === 'true') return;
    wrap.setAttribute('aria-busy', 'true');
    btn.setAttribute('aria-busy', 'true');
    setTimeout(() => {
      wrap.removeAttribute('aria-busy');
      btn.removeAttribute('aria-busy');
      for (const r of wrap.querySelectorAll('tbody tr')) { r.classList.remove('ch-m-swap'); void r.offsetWidth; r.classList.add('ch-m-swap'); }
      CH.announce('已重新加载');
    }, 1300);
  });
});
