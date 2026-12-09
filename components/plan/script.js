/* Plans fold to one line and back. The current step is marked by one cursor that glides along the thread.
   CH.planStep(plan, index) moves the current step forward. */
const placeCursor = (plan, instant) => {
  const list = plan.querySelector('.ch-plan-steps');
  if (!list) return;
  const step = list.querySelector('.ch-plan-step.is-current');
  let cur = list.querySelector(':scope > .ch-plan-cursor');
  if (!cur) {
    if (!step) return;
    cur = document.createElement('span');
    cur.className = 'ch-plan-cursor';
    cur.setAttribute('aria-hidden', 'true');
    list.append(cur);
    plan.classList.add('has-cursor');
    instant = true;
  }
  cur.classList.toggle('is-instant', !!instant || !CH.motionOK());
  cur.classList.toggle('is-gone', !step);
  if (step) cur.style.setProperty('--y', `${step.offsetTop + 13 - 3.5}px`);
  if (instant) requestAnimationFrame(() => requestAnimationFrame(() => cur.classList.remove('is-instant')));
};

CH.init('.ch-plan', (plan) => {
  placeCursor(plan, true);
  new ResizeObserver(() => placeCursor(plan, true)).observe(plan);
  const toggle = plan.querySelector('.ch-plan-toggle');
  if (!toggle) return;
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'false';
    toggle.setAttribute('aria-expanded', String(!open));
    toggle.setAttribute('aria-label', open ? '展开计划' : '收起计划');
    plan.classList.toggle('is-collapsed', open);
  });
});

CH.planStep = (plan, index) => {
  const steps = [...plan.querySelectorAll('.ch-plan-step')];
  steps.forEach((s, i) => {
    const wasDone = s.classList.contains('is-done');
    s.classList.toggle('is-done', i < index);
    s.classList.toggle('is-current', i === index);
    s.classList.toggle('is-just-done', i < index && !wasDone);
    if (i === index) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current');
  });
  placeCursor(plan, false);
  const count = plan.querySelector('.ch-plan-count');
  if (count) {
    count.textContent = `${Math.min(index, steps.length)}/${steps.length}`;
    count.classList.remove('is-new');
    void count.offsetWidth;
    count.classList.add('is-new');
  }
  const now = plan.querySelector('.ch-plan-now');
  const cur = steps[index];
  if (now) now.textContent = cur ? cur.querySelector('.ch-plan-text').textContent : '';
  CH.announce(cur ? `第 ${index + 1} 步：${cur.querySelector('.ch-plan-text').textContent}` : `计划已完成 · ${steps.length} 个步骤`);
};

/* "再显示 3 个" shows the steps the folded plan leaves out (.is-extra); "收起" folds them again. */
CH.init('.ch-plan-more', (btn) => {
  const plan = btn.closest('.ch-plan');
  const label = btn.lastChild;
  const folded = label?.textContent || '';
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    plan?.classList.toggle('is-more', open);
    if (label) label.textContent = open ? '收起' : folded;
  });
});

/* The plan card: one choice; "需要修改" opens the box for what should change, and is sent only with words. */
CH.init('.ch-plan-card', (card) => {
  const send = card.querySelector('[data-ch-plan-send]');
  const words = card.querySelector('.ch-plan-words');
  const area = words?.querySelector('textarea');
  const sync = () => {
    const choice = card.querySelector('.ch-ask-opt > input:checked');
    const change = !!choice?.matches('[data-ch-plan-change]');
    if (words && words.hidden === change) {
      words.hidden = !change;
      if (change) { words.classList.remove('ch-m-rise'); void words.offsetWidth; words.classList.add('ch-m-rise'); area?.focus(); }
    }
    const ready = !!choice && (!change || !!area?.value.trim());
    send?.setAttribute('aria-disabled', String(!ready));
  };
  card.addEventListener('change', sync);
  card.addEventListener('input', sync);
  send?.addEventListener('click', () => {
    if (send.getAttribute('aria-disabled') === 'true') return;
    const choice = card.querySelector('.ch-ask-opt > input:checked');
    card.dispatchEvent(new CustomEvent('ch-answer', { bubbles: true, detail: { choice: choice?.value, words: area?.value.trim() || '' } }));
    CH.announce('已发送回答');
  });
  sync();
});
