/* icons: file-code git-pull-request ellipsis-vertical */
/* Demo: walk the overview through a piece of work: step, subagent, job, change, pull request. */
CH.init('[data-g-ov]', (box) => {
  const $ = (s) => box.querySelector(s);
  const original = $('[data-g-ov-list]').innerHTML;
  let n = 0;
  const steps = [
    () => {
      CH.overview.steps($('[data-g-ov-doing]'), 2);
      CH.overview.state($('[data-g-ov-agent]'), 'run', '工作中');
      CH.ctxSet?.($('[data-g-ov-ctx]'), 34);
    },
    () => {
      CH.overview.state($('[data-g-ov-job]'), 'done', '完成');
      CH.overview.swapText($('[data-g-ov-jobs-sum]'), '');
      CH.overview.swapText($('[data-g-ov-jobs-badge]'), '');
      $('[data-g-ov-jobs-badge]').hidden = true;
      $('[data-g-ov-jobs]').setAttribute('aria-label', '后台任务 面板');
    },
    () => {
      const row = `<button type="button" class="ch-overview-row" title="tests/auth/refresh.test.ts">${CH.icon('file-code', 16)}<span class="ch-overview-name">refresh.test.ts</span><span class="ch-overview-path">tests/auth</span><span class="ch-overview-end"><span class="ch-overview-letter" data-letter="A" title="新增">A</span><span class="ch-changes-n"><span class="is-add">+48</span></span></span></button>`;
      const changes = $('[data-g-ov-changes]');
      const added = CH.overview.add(changes, row);
      changes.querySelector('[data-g-ov-pr-first]')?.before(added);
      CH.overview.add($('[data-g-ov-outputs]'), `<button type="button" class="ch-overview-row" title="tests/auth/refresh.test.ts">${CH.icon('file-code', 16)}<span class="ch-overview-name">refresh.test.ts</span><span class="ch-overview-end"><span class="ch-overview-letter" data-letter="A" title="新增">A</span></span></button>`);
      CH.roll ? CH.roll($('[data-g-ov-add]'), 60, { format: 'raw' }) : ($('[data-g-ov-add]').textContent = '60');
      CH.overview.steps($('[data-g-ov-doing]'), 3);
      CH.ctxSet?.($('[data-g-ov-ctx]'), 46);
    },
    () => {
      const btn = $('[data-g-ov-pr]');
      if (btn) btn.disabled = true;
      setTimeout(() => {
        btn?.remove();
        const pr = CH.overview.add($('[data-g-ov-changes]'), `<div class="ch-overview-row ch-changes-pr">${CH.icon('git-pull-request', 16)}<span class="ch-overview-two"><button type="button" class="ch-overview-name ch-changes-title">Return 401 when the refresh token has expired</button><span class="ch-overview-sub">circle-auth #42 · 可供审阅 · <span class="ch-changes-state--run">CI 运行中</span></span></span><span class="ch-overview-end"><button type="button" class="ch-icon-btn ch-icon-btn--sm" aria-label="PR #42 的操作">${CH.icon('ellipsis-vertical', 14)}</button></span></div>`);
        $('[data-g-ov-pr-first]')?.before(pr);
        CH.announce('已创建 PR #42');
      }, CH.motionOK() ? 900 : 0);
    },
    () => { CH.overview.steps($('[data-g-ov-doing]'), 4); CH.ctxSet?.($('[data-g-ov-ctx]'), 76); },
  ];
  const say = () => { $('[data-g-ov-say]').textContent = n >= steps.length ? '完成，可以重播' : `第 ${n + 1} 步 / 共 ${steps.length} 步`; };
  $('[data-g-ov-next]').addEventListener('click', () => { if (n < steps.length) steps[n++](); say(); });
  box.addEventListener('ch:replay', () => {
    $('[data-g-ov-list]').innerHTML = original;
    const badge = $('[data-g-ov-jobs-badge]');
    badge.hidden = false;
    badge.textContent = '1';
    $('[data-g-ov-jobs]').setAttribute('aria-label', '后台任务 面板，1 个任务运行中');
    CH.scan($('[data-g-ov-list]'));
    n = 0;
    say();
  });
  /* The buttons only show their pressed state here; a page opens the drawer on ch-change. “概览” switches on and off,
     the modes one at a time. */
  $('[data-g-ov-modes]').addEventListener('ch-change', (e) => {
    const button = e.target;
    if (button.dataset.value === 'overview') { CH.announce(e.detail.pressed ? '已显示概览' : '已隐藏概览'); return; }
    if (e.detail.pressed) for (const other of box.querySelectorAll('[data-g-ov-modes] .ch-toggle')) if (other !== button && other.dataset.value !== 'overview') other.setAttribute('aria-pressed', 'false');
  });
});
