/* Demo: one linked session moves through its states. */
CH.init('[data-g-linked-session-live]', (box) => {
  const card = box.querySelector('.ch-linked');
  const meta = box.querySelector('[data-g-linked-session-meta]');
  const steps = [
    ['working', '补上刷新令牌过期的测试，工作中', '<span class="ch-status ch-status--info"><span class="ch-dot ch-m-pulse"></span>工作中</span><span class="ch-linked-step">正在运行 npm test -- auth</span><code>wp/refresh-tests</code>'],
    ['waiting', '补上刷新令牌过期的测试，等待回应中', '<span class="ch-status ch-status--warn"><span class="ch-dot ch-m-blip"></span>等待回应中</span><span class="ch-linked-step">1 个问题等待回答</span><code>wp/refresh-tests</code>'],
    ['done', '补上刷新令牌过期的测试，已完成', '<span class="ch-status ch-status--pass"><span class="ch-dot ch-m-blip"></span>已完成</span><span class="ch-linked-step">改动 2 个文件 <span class="ch-linked-diff"><span class="is-add">+112</span> <span class="is-del">−4</span></span></span><code>wp/refresh-tests</code>'],
  ];
  let i = 0;
  const show = (animate) => {
    const [state, label, html] = steps[i];
    card.dataset.state = state;
    card.setAttribute('aria-label', label);
    meta.innerHTML = html;
    meta.classList.remove('is-new');
    if (animate) { void meta.offsetWidth; meta.classList.add('is-new'); }
    if (state === 'waiting') CH.announce('等待回应中');
  };
  box.querySelector('[data-g-linked-session-next]').addEventListener('click', () => { i = (i + 1) % steps.length; show(true); });
  box.addEventListener('ch:replay', () => { i = 0; show(false); });
});
