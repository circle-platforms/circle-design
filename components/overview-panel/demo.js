/* icons: file-text file-plus git-pull-request ellipsis-vertical */
/* Demo: walk the overview through a piece of work: step, context, job, change, pull request. */
CH.init('[data-g-ov]', (box) => {
  const $ = (s) => box.querySelector(s);
  const original = $('[data-g-ov-list]').innerHTML;
  let n = 0;
  const steps = [
    () => { CH.overview.steps($('[data-g-ov-doing]'), 2); CH.overview.state($('[data-g-ov-req]'), 'done', '已允许一次'); CH.ctxSet?.($('[data-g-ov-ctx]'), 34); },
    () => { CH.overview.state($('[data-g-ov-job]'), 'done', '已完成'); },
    () => {
      CH.overview.add($('[data-g-ov-changes]'), `<div class="ch-overview-row">${CH.icon('file-plus', 16)}<span class="ch-overview-name">refresh.test.ts</span><span class="ch-overview-path">tests/auth</span><span class="ch-overview-end"><span class="ch-overview-letter" data-letter="A">A</span><span class="ch-changes-n"><span class="is-add">+48</span><span class="is-del">−0</span></span></span></div>`);
      CH.roll ? CH.roll($('[data-g-ov-add]'), 60, { format: 'raw' }) : ($('[data-g-ov-add]').textContent = '60');
      CH.overview.steps($('[data-g-ov-doing]'), 3);
      CH.ctxSet?.($('[data-g-ov-ctx]'), 46);
    },
    () => {
      const btn = $('[data-g-ov-pr]');
      if (btn) { btn.setAttribute('aria-busy', 'true'); }
      setTimeout(() => {
        btn?.removeAttribute('aria-busy');
        if (btn) btn.hidden = true;
        CH.overview.add($('[data-g-ov-changes]'), `<div class="ch-overview-row ch-changes-pr">${CH.icon('git-pull-request', 16)}<span class="ch-overview-two"><span class="ch-overview-name">Return 401 when the refresh token has expired</span><span class="ch-overview-sub">circle-auth #42 · 可供审阅</span></span><span class="ch-overview-end"><button type="button" class="ch-icon-btn ch-icon-btn--sm" aria-label="更多操作">${CH.icon('ellipsis-vertical', 14)}</button></span></div>`);
        CH.announce('已创建 PR #42');
      }, CH.motionOK() ? 900 : 0);
    },
    () => { CH.overview.steps($('[data-g-ov-doing]'), 4); CH.ctxSet?.($('[data-g-ov-ctx]'), 88); },
  ];
  const say = () => { $('[data-g-ov-say]').textContent = n >= steps.length ? '完成，可以重播' : `第 ${n + 1} 步 / 共 ${steps.length} 步`; };
  $('[data-g-ov-next]').addEventListener('click', () => { if (n < steps.length) steps[n++](); say(); });
  box.addEventListener('ch:replay', () => { $('[data-g-ov-list]').innerHTML = original; CH.scan($('[data-g-ov-list]')); n = 0; say(); });
});
