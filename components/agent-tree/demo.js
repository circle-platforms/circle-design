/* Demo: one subagent waits for approval, works again, then moves to the finished group. */
CH.init('[data-g-agent-tree-live]', (box) => {
  const run = box.querySelector('[data-g-agent-tree-run]');
  const done = box.querySelector('[data-g-agent-tree-done]');
  const row = box.querySelector('[data-g-agent-tree-row]');
  const steps = [
    ['run', '查找登录接口的调用方'],
    ['wait', '等待批准中'],
    ['run', '查找登录接口的调用方'],
    ['done', '查找登录接口的调用方'],
  ];
  let i = 0;
  const show = (animate) => {
    const [state, detail] = steps[i];
    if (animate) CH.agentState(row, state, detail);
    else { row.querySelector('.ch-agents-dot').dataset.state = state; row.querySelector('.ch-agents-detail').textContent = detail; }
    const finished = state === 'done';
    (finished ? done : run).append(row);
    done.hidden = !finished;
    run.hidden = finished;
    if (finished && animate) { row.classList.remove('is-new'); void row.offsetWidth; row.classList.add('is-new'); }
    if (state === 'wait') CH.announce('等待批准中');
  };
  box.querySelector('[data-g-agent-tree-next]').addEventListener('click', () => { i = (i + 1) % steps.length; show(true); });
  box.addEventListener('ch:replay', () => { i = 0; show(false); });
});
