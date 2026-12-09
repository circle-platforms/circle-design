/* Demo: a new task arrives, a waiting task delivers (its count rolls, its result swaps); a chosen call row names what the
   inspector would open; a first load with placeholder rows and a reload that keeps the rows. */
CH.init('[data-g-table-live]', (wrap) => {
  const body = wrap.querySelector('tbody');
  const original = body.innerHTML;
  const stage = wrap.closest('.g-stage-inner');
  const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const tasks = [['版本发布检查', '李四', 'apv / 10.5'], ['登录功能验证', '王五', '']];
  let n = 0;
  stage?.querySelector('[data-g-table-add]')?.addEventListener('click', () => {
    const [title, who, line] = tasks[n++ % tasks.length];
    const now = new Date();
    const hm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const tr = document.createElement('tr');
    tr.className = 'is-new';
    tr.dataset.gTableAwait = '';
    tr.innerHTML = `<td class="is-primary" data-label="任务"><a class="ch-table-title" href="#"></a>${line ? `<span class="ch-table-sub">${line}</span>` : ''}</td><td data-label="执行人">${who}</td><td class="is-nowrap" data-label="最近一次运行"><time class="ch-when ch-when--mono" datetime="${now.toISOString()}">今天 ${hm}</time></td><td class="is-nowrap" data-label="已交付条目" data-g-table-items></td><td data-label="结果" data-g-table-result><span class="ch-status ch-status--info"><span class="ch-dot ch-m-pulse"></span>等待提交中</span></td>`;
    tr.querySelector('a').textContent = title;
    body.prepend(tr);
    CH.scan(tr);
    CH.announce(`新任务：${title}，等待提交中`);
  });
  stage?.querySelector('[data-g-table-done]')?.addEventListener('click', () => {
    const tr = body.querySelector('[data-g-table-await]');
    if (!tr) return;
    delete tr.dataset.gTableAwait;
    const items = tr.querySelector('[data-g-table-items]');
    const result = tr.querySelector('[data-g-table-result]');
    const total = 6;
    items.innerHTML = `<span>0</span> / ${total}`;
    CH.countUp(items.firstElementChild, total, { from: 0, format: 'raw' });
    result.innerHTML = '<span class="ch-status ch-status--pass"><span class="ch-dot"></span>已交付</span>';
    restart(result, 'ch-m-swap');
    restart(tr, 'ch-m-flash');
    CH.announce(`${tr.querySelector('.ch-table-title').textContent}：已交付 ${total} / ${total}`);
  });
  stage?.addEventListener('ch:replay', () => { body.innerHTML = original; n = 0; CH.scan(body); });
});

CH.init('[data-g-table-select]', (box) => {
  const picked = box.querySelector('[data-g-table-picked]');
  box.addEventListener('ch-select', (e) => {
    const row = e.detail.row;
    const tool = row.cells[2].firstChild.textContent.trim();
    picked.textContent = `右侧详情：${tool} · ${row.cells[0].textContent.trim()}`;
    picked.classList.remove('ch-m-swap');
    void picked.offsetWidth;
    picked.classList.add('ch-m-swap');
  });
});

CH.init('[data-g-table-first]', (wrap) => {
  const body = wrap.querySelector('tbody');
  const placeholder = body.innerHTML;
  const rows = '<tr><td class="is-primary" data-label="名称"><span class="ch-table-title">DEFECTS_API_TOKEN</span></td><td data-label="设置人">张三</td><td class="is-nowrap" data-label="更新时间"><span class="ch-when ch-when--mono">今天 09:12</span></td><td data-label="内容" class="is-muted">已加密</td></tr><tr><td class="is-primary" data-label="名称"><span class="ch-table-title">REQUIREMENTS_PASSWORD</span></td><td data-label="设置人">李四</td><td class="is-nowrap" data-label="更新时间"><span class="ch-when ch-when--mono">12-02</span></td><td data-label="内容" class="is-muted">已加密</td></tr><tr><td class="is-primary" data-label="名称"><span class="ch-table-title">BED_B_GATEWAY_KEY</span></td><td data-label="设置人">王五</td><td class="is-nowrap" data-label="更新时间"><span class="ch-when ch-when--mono">11-20</span></td><td data-label="内容" class="is-muted">已加密</td></tr>';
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
