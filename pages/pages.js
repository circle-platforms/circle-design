/* 基础说明页的示例行为。 */
CH.ready(() => {
  const page = document.querySelector('.g-foundation')?.dataset.page;
  const motionOK = () => CH.motionOK();
  const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  /* Icons: filter the grid. */
  const iconSearch = document.querySelector('[data-g-icon-search]');
  iconSearch?.addEventListener('input', () => {
    const q = iconSearch.value.trim().toLowerCase();
    for (const el of document.querySelectorAll('.g-icon')) el.toggleAttribute('data-g-hidden', !!q && !el.dataset.search.includes(q));
  });

  if (page !== 'motion') return;

  /* Slide: open and close the side panel. */
  for (const box of document.querySelectorAll('[data-g-slide]')) {
    const panel = box.querySelector('.g-m-panel');
    const btn = box.querySelector('[data-g-slide-toggle]');
    const set = (open) => { panel.dataset.open = String(open); btn.textContent = open ? '关闭详情' : '打开详情'; };
    set(true);
    btn.addEventListener('click', () => set(panel.dataset.open !== 'true'));
    box.addEventListener('ch:replay', () => { set(false); requestAnimationFrame(() => requestAnimationFrame(() => set(true))); });
  }

  /* Out: remove chips; replay brings them back. */
  for (const box of document.querySelectorAll('[data-g-out]')) {
    const original = box.innerHTML;
    const wire = () => box.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      const chip = b.closest('.g-m-chip');
      if (!motionOK()) { chip.remove(); return; }
      chip.classList.add('is-leaving');
      chip.addEventListener('animationend', () => chip.remove(), { once: true });
    }));
    wire();
    box.addEventListener('ch:replay', () => { box.innerHTML = original; wire(); });
  }

  /* Fade: a new value replaces the old one in place. */
  for (const box of document.querySelectorAll('[data-g-fade]')) {
    const v = box.querySelector('[data-g-fade-value]');
    let n = 1284;
    const show = () => { v.textContent = CH.fmt.num(n); restart(v, 'ch-m-fade'); };
    box.querySelector('[data-g-fade-next]').addEventListener('click', () => { n += Math.round(8 + Math.random() * 40); show(); });
    box.addEventListener('ch:replay', () => { n = 1284; show(); });
  }

  /* Swap: a passage replaced in place through a soft blur. */
  for (const box of document.querySelectorAll('[data-g-swapdemo]')) {
    const target = box.querySelector('[data-g-swapdemo-box]');
    const texts = ['刷新令牌过期后应当返回 401，并在响应里说明需要重新登录。', '已改为 401：涉及 refresh.ts 里一处过期判断，测试已补上，17 条用例全部交付。'];
    let i = 0;
    const show = () => { if (CH.swap) CH.swap(target, document.createTextNode(texts[i])); else target.textContent = texts[i]; };
    box.querySelector('[data-g-swapdemo-next]').addEventListener('click', () => { i = (i + 1) % texts.length; show(); });
    box.addEventListener('ch:replay', () => { i = 0; target.textContent = texts[0]; });
  }

  /* Count: a figure rolls to its new value. */
  for (const box of document.querySelectorAll('[data-g-countdemo]')) {
    const v = box.querySelector('[data-g-countdemo-value]');
    let n = 1284;
    box.querySelector('[data-g-countdemo-next]').addEventListener('click', () => { n += Math.round(40 + Math.random() * 400); if (CH.roll) CH.roll(v, n); else v.textContent = CH.fmt.num(n); });
    box.addEventListener('ch:replay', () => { n = 1284; if (CH.roll) CH.roll(v, n); else v.textContent = CH.fmt.num(n); });
  }

  /* Reorder: sort the list; rows move with a view transition when motion is allowed. */
  for (const box of document.querySelectorAll('[data-g-reorder]')) {
    const list = box.querySelector('[data-g-reorder-list]');
    const collator = new Intl.Collator('zh-CN', { numeric: true });
    box.querySelector('.ch-seg').addEventListener('ch-change', (e) => {
      const key = e.detail.value;
      const items = [...list.children].sort((a, b) => key === 'name' ? collator.compare(a.dataset.name, b.dataset.name) : Number(b.dataset[key]) - Number(a.dataset[key]));
      const apply = () => list.append(...items);
      if (!motionOK() || !document.startViewTransition) { apply(); return; }
      items.forEach((el, i) => el.style.setProperty('view-transition-name', `g-row-${i}-${el.dataset.time}`));
      const t = document.startViewTransition(apply);
      t.finished.finally(() => items.forEach((el) => el.style.removeProperty('view-transition-name')));
    });
  }

  /* Flash: a row changes state and fades back from its highlight. */
  for (const box of document.querySelectorAll('[data-g-flash]')) {
    const row = box.querySelector('[data-g-flash-row]');
    const text = box.querySelector('[data-g-flash-text]');
    const dot = row.querySelector('.ch-dot');
    const reset = () => { text.textContent = '等待判定中'; dot.className = 'ch-dot ch-dot--info'; row.classList.remove('ch-m-flash'); };
    box.querySelector('[data-g-flash-go]').addEventListener('click', () => {
      text.textContent = '已通过';
      dot.className = 'ch-dot ch-dot--pass ch-m-blip';
      restart(row, 'ch-m-flash');
      CH.announce('会话过期时返回 401：已通过');
    });
    box.addEventListener('ch:replay', reset);
  }

  /* Blip: walk a status through its states. */
  for (const box of document.querySelectorAll('[data-g-blip]')) {
    const st = box.querySelector('.ch-status');
    const steps = [['info', '正在判定'], ['pass', '已通过'], ['fail', '未通过'], ['warn', '等待回应中'], ['pending', '待验证']];
    let i = 0;
    const show = () => CH.setStatus ? CH.setStatus(st, steps[i][0], steps[i][1]) : null;
    box.querySelector('[data-g-blip-next]').addEventListener('click', () => { i = (i + 1) % steps.length; show(); });
    box.addEventListener('ch:replay', () => { i = 0; show(); });
  }

  /* Caret: stream a sentence in, then the caret goes away. */
  for (const p of document.querySelectorAll('[data-g-caret]')) {
    const full = p.textContent;
    let timer;
    const run = () => {
      clearInterval(timer);
      if (!motionOK()) { p.textContent = full; p.classList.remove('is-streaming'); return; }
      let i = 0;
      p.textContent = '';
      p.classList.add('is-streaming');
      timer = setInterval(() => {
        i += 1 + Math.floor(Math.random() * 3);
        p.textContent = full.slice(0, i);
        if (i >= full.length) { clearInterval(timer); setTimeout(() => p.classList.remove('is-streaming'), 1600); }
      }, 70);
    };
    p.addEventListener('ch:replay', run);
    new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); run(); } }).observe(p);
  }

  /* Progress: a determinate bar moving forward with the count. */
  for (const box of document.querySelectorAll('[data-g-progress]')) {
    const fill = box.querySelector('[data-g-progress-fill]');
    const text = box.querySelector('[data-g-progress-text]');
    let n = 12, timer;
    const show = () => { fill.style.setProperty('--p', `${(n / 40) * 100}%`); text.textContent = n >= 40 ? '已读取 40 个文件' : `正在读取 ${n} / 40`; };
    const run = () => { clearInterval(timer); n = 12; show(); timer = setInterval(() => { n = Math.min(40, n + 4); show(); if (n >= 40) clearInterval(timer); }, 600); };
    box.addEventListener('ch:replay', run);
    run();
  }

  /* Orbit: the Hub mark at work. */
  for (const m of document.querySelectorAll('#orbit .ch-hubmark')) m.classList.add('is-working');
});
