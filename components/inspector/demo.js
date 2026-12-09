/* Demo: two rows feed one inspector; picking a row swaps the content with a fade. */
CH.init('[data-g-insp-list]', (list) => {
  const frame = list.closest('.g-insp-frame');
  const body = frame.querySelector('[data-g-insp-body]');
  const title = frame.querySelector('[data-g-insp-title]');
  const facts = frame.querySelector('[data-g-insp-facts]');
  const kind = frame.querySelector('[data-g-insp-kind]');
  const scope = frame.querySelector('[data-g-insp-scope]');
  const data = {
    a: { title: '登录接口在会话过期时返回 401', facts: '<span>接口规范 › 认证 · 11-03 14:20</span>', kind: '<span class="ch-tag">定义</span><span class="ch-badge ch-badge--pass"><span class="ch-dot ch-dot--pass"></span>已验证</span>', verified: true },
    b: { title: '刷新令牌过期后要求重新登录', facts: '<span>接口规范 › 认证 · 今天 09:12</span>', kind: '<span class="ch-tag">行为</span><span class="ch-badge ch-badge--pending"><span class="ch-dot ch-dot--pending"></span>待验证</span>', verified: false },
  };
  list.addEventListener('click', (e) => {
    const row = e.target.closest('[data-g-insp]');
    if (!row || row.getAttribute('aria-pressed') === 'true') return;
    for (const r of list.querySelectorAll('[data-g-insp]')) r.setAttribute('aria-pressed', String(r === row));
    const d = data[row.dataset.gInsp];
    title.textContent = d.title;
    facts.innerHTML = d.facts;
    kind.innerHTML = d.kind;
    scope.hidden = !d.verified;
    body.classList.remove('is-entering'); void body.offsetWidth; body.classList.add('is-entering');
    CH.announce(d.title);
  });
});
/* icons: */
