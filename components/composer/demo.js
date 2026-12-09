/* Demo: the state switch drives one composer; sending, pausing and the mode menu write a line under it. */
CH.init('[data-g-composer-demo]', (demo) => {
  const box = demo.querySelector('.ch-composer');
  const pending = demo.querySelector('[data-g-composer-pending]');
  const log = demo.querySelector('[data-g-composer-log]');
  const sw = demo.querySelector('[data-g-composer-switch]');
  const set = (state) => {
    box.dataset.state = state;
    pending.hidden = state !== 'waiting';
    for (const b of sw.querySelectorAll('[role="radio"]')) b.setAttribute('aria-checked', String(b.dataset.value === state));
  };
  sw.addEventListener('ch-change', (e) => set(e.detail.value));
  box.addEventListener('ch-send', (e) => {
    const { text, kind, working } = e.detail;
    if (kind === 'follow-up') log.textContent = `已排队，本轮结束后发送：${text}`;
    else if (working) log.textContent = `已发送，Circle 在当前这一步之后读到：${text}`;
    else { log.textContent = `已发送：${text}`; set('working'); }
  });
  box.addEventListener('ch-pause', () => { set('paused'); log.textContent = '已暂停对话，点右下角继续。'; });
  box.addEventListener('ch-resume', () => { set('working'); log.textContent = '已继续对话。'; });
  box.addEventListener('ch-mode', (e) => { log.textContent = `审批模式：${{ manual: '手动', 'accept-edits': '自动接受编辑', plan: '计划', auto: '自动' }[e.detail.mode]}`; });
  pending.addEventListener('click', () => { log.textContent = '打开等待处理的请求。'; });
  demo.addEventListener('ch:replay', () => { set('idle'); CH.composerMode(box, 'manual'); log.textContent = ''; });
});
