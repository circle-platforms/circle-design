/* icons: hand list-checks chevron-down */
/* Demo: the state switch drives one composer; plan mode changes the mode menu, sending writes a line under it. */
CH.init('[data-g-composer-demo]', (demo) => {
  const box = demo.querySelector('.ch-composer');
  const mode = demo.querySelector('[data-g-composer-mode]');
  const hint = demo.querySelector('[data-g-composer-hint]');
  const log = demo.querySelector('[data-g-composer-log]');
  const sw = demo.querySelector('[data-g-composer-switch]');
  const HINT = { idle: '', plan: '', working: 'Esc 停止', attention: '1 个请求等待处理' };
  const set = (state) => {
    box.dataset.state = state;
    const plan = state === 'plan';
    mode.innerHTML = `${CH.icon(plan ? 'list-checks' : 'hand', 16)}${plan ? '计划' : '手动'}${CH.icon('chevron-down', 12)}`;
    mode.setAttribute('aria-label', `权限模式：${plan ? '计划' : '手动'}`);
    hint.textContent = HINT[state];
    for (const b of sw.querySelectorAll('[role="radio"]')) b.setAttribute('aria-checked', String(b.dataset.value === state));
  };
  sw.addEventListener('ch-change', (e) => set(e.detail.value));
  box.addEventListener('ch-send', (e) => {
    log.textContent = e.detail.queued ? `已排队，这一步做完后发送：${e.detail.text}` : `已发送：${e.detail.text}`;
    if (!e.detail.queued) set('working');
  });
  box.addEventListener('ch-stop', () => { set('idle'); log.textContent = '已停止，已完成的改动保留。'; });
  demo.addEventListener('ch:replay', () => { set('idle'); log.textContent = ''; });
});
