/* icons: git-pull-request ellipsis-vertical */
/* Demo: ask Circle for the pull request. The button is unusable while Circle works; the pull request rises in on top. */
CH.init('[data-g-changes]', (box) => {
  const body = box.querySelector('[data-g-changes-body]');
  const note = box.querySelector('[data-g-changes-note]');
  const start = body.innerHTML;
  const wire = () => {
    const btn = body.querySelector('[data-g-changes-pr]');
    btn?.addEventListener('click', () => {
      if (btn.disabled) return;
      btn.disabled = true;
      note.textContent = 'Circle 正在会话里创建 PR，做完之前按钮不可用';
      setTimeout(() => {
        btn.remove();
        const first = body.querySelector('[data-g-changes-first]');
        const t = document.createElement('template');
        t.innerHTML = `<div class="ch-overview-row ch-changes-pr${CH.motionOK() ? ' is-new' : ''}">${CH.icon('git-pull-request', 16)}<span class="ch-overview-two"><button type="button" class="ch-overview-name ch-changes-title">Return 401 when the refresh token has expired</button><span class="ch-overview-sub">circle-auth #42 · 可供审阅 · <span class="ch-changes-state--run">CI 运行中</span></span></span><span class="ch-overview-end"><button type="button" class="ch-icon-btn ch-icon-btn--sm" aria-label="PR #42 的操作">${CH.icon('ellipsis-vertical', 14)}</button></span></div>`;
        first.before(t.content.firstElementChild);
        note.textContent = '';
        CH.announce('已创建 PR #42，可供审阅');
      }, CH.motionOK() ? 1400 : 0);
    });
  };
  wire();
  box.addEventListener('ch:replay', () => { body.innerHTML = start; note.textContent = ''; CH.scan(body); wire(); });
});
