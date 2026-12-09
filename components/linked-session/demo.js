/* Demo: one task moves through its states. */
CH.init('[data-g-linked-session-live]', (box) => {
  const card = box.querySelector('.ch-linked');
  const meta = box.querySelector('[data-g-linked-session-meta]');
  const steps = [
    ['working', '工作中', '<span class="ch-status ch-status--info"><span class="ch-dot ch-m-pulse"></span>工作中</span>'],
    ['waiting', '等待回应中', '<span class="ch-status ch-status--warn"><span class="ch-dot ch-m-blip"></span>等待回应中</span>'],
    ['working', '工作中', '<span class="ch-status ch-status--info"><span class="ch-dot ch-m-pulse"></span>工作中</span>'],
    ['waiting', '需核对', '<span class="ch-status ch-status--warn"><span class="ch-dot ch-m-blip"></span>需核对</span>'],
    ['done', '已完成', '<span class="ch-status ch-status--pending"><span class="ch-dot ch-m-blip"></span>已完成</span>'],
  ];
  let i = 0;
  const show = (animate) => {
    const [state, word, html] = steps[i];
    card.dataset.state = state;
    card.setAttribute('aria-label', `补上刷新令牌过期的测试，${word}`);
    meta.innerHTML = html;
    meta.classList.remove('is-new');
    if (animate) { void meta.offsetWidth; meta.classList.add('is-new'); }
    if (state === 'waiting') CH.announce(word);
  };
  box.querySelector('[data-g-linked-session-next]').addEventListener('click', () => { i = (i + 1) % steps.length; show(true); });
  box.addEventListener('ch:replay', () => { i = 0; show(false); });
});
