/* Demo: two jobs keep time; one finishes on request; replay puts both back to running. */
CH.init('[data-g-jobs]', (box) => {
  const a = box.querySelector('[data-g-jobs-a]'), b = box.querySelector('[data-g-jobs-b]');
  const bStart = b.innerHTML, sum = box.querySelector('[data-g-jobs-sum]');
  let ta = 724, tb = 48, bDone = false, timer;
  const run = () => { clearInterval(timer); timer = setInterval(() => { CH.jobTick(a, ++ta); if (!bDone) CH.jobTick(b, ++tb); }, 1000); };
  box.querySelector('[data-g-jobs-end]').addEventListener('click', () => {
    if (bDone) return;
    bDone = true;
    CH.overview.state(b, 'done', '完成');
    b.querySelector('[data-ov-word]').title = CH.jobFmt(tb);
    CH.overview.swapText(sum, '1');
    CH.announce('npm test -- --watch 已完成');
  });
  box.addEventListener('ch:replay', () => { b.innerHTML = bStart; b.classList.remove('is-done'); bDone = false; tb = 48; sum.textContent = '2'; });
  CH.inView(box, run);
});
/* Demo: a card's head opens and closes it; the finished group's heading folds the finished. */
CH.init('[data-g-jobs-mode]', (box) => {
  box.addEventListener('click', (e) => {
    const toggle = e.target.closest('.ch-jobs-toggle, .ch-jobs-group-toggle');
    if (!toggle) return;
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    const target = toggle.classList.contains('ch-jobs-group-toggle') ? (toggle.closest('.ch-agents-group') ?? toggle.closest('.ch-jobs-group')).querySelector('.g-jobs-ended') : toggle.closest('.ch-jobs-card').querySelector('.ch-jobs-detail');
    if (target) target.hidden = !open;
  });
});
/* Demo: a workflow's run with one of its subagents open beside the list, as the workbench's drawer has it. A row opens its
   subagent, another row swaps it; the × closes it, and in a narrow stage the run and phase under its name do too. The
   keyboard stays on the row, and Enter there goes on to the buttons over the subagent; where the list has no room it is on
   the way back, and it returns to the row when the subagent is closed. Stopping one asks first, and the others go on. */
CH.init('[data-g-jobs-run]', (box) => {
  const start = box.innerHTML;
  const find = (name) => box.querySelector(`[data-g-jobs-${name}]`);
  const rowOf = (id) => box.querySelector(`[data-g-jobs-agent="${id}"]`);
  let open, said, lastEnded;
  /* The run's bar stands where the run does from the start, as the product draws it. */
  const begin = () => { open = 'files'; said = new Map(); lastEnded = find('ended'); box.querySelector('.ch-progress').classList.remove('is-armed'); };
  /* What a subagent said: its task, what it read and, once it is done, its answer, which is what its row says. */
  const talkOf = (row, name, state, detail) => {
    const talk = find('said').content.cloneNode(true), file = name.replace(/ #\d+$|（重试 \d+）$/, '');
    const tools = talk.querySelector('.ch-toolgroup'), reply = talk.querySelector('.ch-reply');
    talk.querySelector('.ch-msg-text').textContent = row.dataset.gJobsTask ?? `检查 ${file} 里的每个处理函数有没有检查登录状态，列出缺少的。`;
    if (row.dataset.gJobsTask) tools.remove();
    tools.querySelector('.ch-toolcall-obj').textContent = file;
    if (state === 'run') {
      tools.dataset.state = tools.querySelector('.ch-toolcall').dataset.state = 'running';
      tools.querySelector('.ch-toolgroup-sum').innerHTML = `<span class="ch-toolgroup-doing">${detail}</span>`;
      tools.querySelector('.ch-toolgroup-sum').insertAdjacentHTML('beforebegin', '<span class="ch-toolgroup-spin" aria-hidden="true"></span>');
      tools.querySelector('.ch-toolcall-end').innerHTML = '<span class="ch-toolcall-spin" aria-hidden="true"></span><span class="ch-toolcall-state">运行中</span>';
    }
    if (state === 'done') reply.querySelector('p').textContent = `${detail}。`;
    else reply.remove();
    return [...talk.children];
  };
  const show = (id) => {
    const drawer = box.querySelector('.ch-drawer-mode'), talk = box.querySelector('.ch-agents-transcript');
    if (open) said.set(open, [...talk.children]);
    open = id;
    drawer.classList.toggle('ch-agents', !!id);
    drawer.classList.toggle('ch-agents--detail', !!id);
    box.querySelector('.g-jobs-agent').hidden = !id;
    for (const row of box.querySelectorAll('.ch-agents-row[aria-current]')) row.removeAttribute('aria-current');
    if (!id) return;
    const row = rowOf(id), name = row.querySelector('.ch-agents-name').textContent;
    const state = row.querySelector('.ch-agents-dot').dataset.state;
    const place = `audit-routes › ${row.closest('[data-g-jobs-phase]').dataset.gJobsPhase}`;
    row.setAttribute('aria-current', 'true');
    find('name').textContent = find('name').title = name;
    for (const el of box.querySelectorAll('[data-g-jobs-place]')) el.textContent = el.title = place;
    box.querySelector('button[data-g-jobs-place]').title = `${place} · 查看这次运行`;
    find('stop').hidden = !['run', 'wait'].includes(state);
    talk.replaceChildren(...(said.get(id) ?? talkOf(row, name, state, row.querySelector('.ch-agents-detail').textContent)));
    CH.scan(talk);
    talk.scrollTop = 0;
  };
  box.addEventListener('click', (e) => {
    const row = e.target.closest('[data-g-jobs-agent]');
    if (row) {
      if (row.dataset.gJobsAgent !== open) show(row.dataset.gJobsAgent);
      /* A key on the open one's row: for Tab every row below stands between it and the buttons. */
      else if (!e.detail) return box.querySelector('.g-jobs-agent .ch-drawer-bar-end > button:not([hidden])').focus();
      if (!row.checkVisibility({ visibilityProperty: true })) box.querySelector('button[data-g-jobs-place]').focus();
      return;
    }
    if (!e.target.closest('[data-g-jobs-close]')) return;
    const last = rowOf(open);
    show(null);
    last.focus({ preventScroll: true });
  });
  /* The dialog's close does not bubble. The one stopped goes under those waiting, the last to end first; what it did
     before it was started again stays with it. */
  box.addEventListener('close', (e) => {
    if (e.target.returnValue !== 'stop') return;
    e.target.returnValue = '';
    const row = rowOf(open), before = row.previousElementSibling;
    CH.agentState(row, 'idle', '已停止');
    row.removeAttribute('title');
    const moved = before?.matches('[data-g-jobs-before]') ? [before, row] : [row];
    lastEnded.before(...moved);
    lastEnded = moved[0];
    find('stopped').textContent = Number(find('stopped').textContent) + 1;
    find('stop').hidden = true;
    box.querySelector('.ch-agents-transcript > :is(.ch-agents-asking, [data-state="running"])')?.remove();
    box.querySelector('.ch-icon-btn[data-g-jobs-close]').focus();
    CH.announce(`${row.querySelector('.ch-agents-name').textContent} 已停止`);
  }, true);
  box.addEventListener('ch:replay', () => { box.innerHTML = start; CH.scan(box); CH.wireHints(box); begin(); });
  begin();
});
