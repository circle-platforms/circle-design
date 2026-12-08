/* icons: git-pull-request ellipsis-vertical */
/* Demo: create the pull request. */
CH.init('[data-g-changes]', (box) => {
  const body = box.querySelector('[data-g-changes-body]');
  const start = body.innerHTML;
  const wire = () => {
    const btn = body.querySelector('[data-g-changes-pr]');
    btn?.addEventListener('click', () => {
      if (btn.getAttribute('aria-busy') === 'true') return;
      btn.setAttribute('aria-busy', 'true');
      setTimeout(() => {
        btn.closest('.ch-overview-end').innerHTML = '';
        const first = body.querySelector('.ch-changes-pr');
        const t = document.createElement('template');
        t.innerHTML = `<div class="ch-overview-row ch-changes-pr${CH.motionOK() ? ' is-new' : ''}">${CH.icon('git-pull-request', 16)}<span class="ch-overview-two"><span class="ch-overview-name">Return 401 when the refresh token has expired</span><span class="ch-overview-sub">circle-auth #42 · 可供审阅</span></span><span class="ch-overview-end"><button type="button" class="ch-icon-btn ch-icon-btn--sm" aria-label="更多操作">${CH.icon('ellipsis-vertical', 14)}</button></span></div>`;
        first.before(t.content.firstElementChild);
        CH.announce('已创建 PR #42，可供审阅');
      }, CH.motionOK() ? 1100 : 0);
    });
  };
  wire();
  box.addEventListener('ch:replay', () => { body.innerHTML = start; CH.scan(body); wire(); });
});
