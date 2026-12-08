/* Demo: two rows feed one inspector; picking a row swaps the content with a fade. */
CH.init('[data-g-insp-list]', (list) => {
  const frame = list.closest('.g-insp-frame');
  const body = frame.querySelector('[data-g-insp-body]');
  const title = frame.querySelector('[data-g-insp-title]');
  const facts = frame.querySelector('[data-g-insp-facts]');
  const data = {
    a: { title: '登录接口在会话过期时返回 401', facts: `<span class="ch-badge ch-badge--pass">${CH.icon('check', 12)}已验证</span><span>张三 · Cursor · 11-03 14:20 更新</span>` },
    b: { title: '刷新令牌过期后要求重新登录', facts: `<span class="ch-badge ch-badge--pending">${CH.icon('circle-dashed', 12)}待验证</span><span>李四 · Circle 1.22.0 · 今天 09:12 更新</span>` },
  };
  list.addEventListener('click', (e) => {
    const row = e.target.closest('[data-g-insp]');
    if (!row || row.getAttribute('aria-pressed') === 'true') return;
    for (const r of list.querySelectorAll('[data-g-insp]')) r.setAttribute('aria-pressed', String(r === row));
    const d = data[row.dataset.gInsp];
    title.textContent = d.title;
    facts.innerHTML = d.facts;
    body.classList.remove('is-entering'); void body.offsetWidth; body.classList.add('is-entering');
    CH.announce(d.title);
  });
});
/* icons: check circle-dashed */
