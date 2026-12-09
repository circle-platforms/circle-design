/* Permission requests. A choice disables the card while it is sent; once taken it fades out and emits
   ch-answer { choice, words }. "拒绝并说明" opens the box for what to do instead; "工具参数" opens the raw input. */
const answer = (req, choice, words = '') => {
  if (req.getAttribute('aria-busy') === 'true') return;
  req.setAttribute('aria-busy', 'true');
  for (const b of req.querySelectorAll('button, input')) b.disabled = true;
  req.dispatchEvent(new CustomEvent('ch-answer', { bubbles: true, detail: { choice, words } }));
  CH.announce(choice === 'denied' ? '已拒绝' : '已允许');
  setTimeout(() => {
    req.classList.add('is-leaving');
    setTimeout(() => { req.hidden = true; }, CH.dur ? CH.dur('dur-slow') : 320);
  }, 400);
};

CH.init('.ch-request', (req) => {
  req.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ch-request]');
    if (b) { answer(req, b.dataset.chRequest); return; }
    const explain = e.target.closest('[data-ch-request-explain]');
    if (explain) {
      const form = req.querySelector('.ch-request-explain');
      if (!form) return;
      form.hidden = false;
      explain.hidden = true;
      form.querySelector('input')?.focus();
      return;
    }
    const more = e.target.closest('.ch-request-more');
    if (more) {
      const open = more.getAttribute('aria-expanded') !== 'true';
      more.setAttribute('aria-expanded', String(open));
      const block = more.nextElementSibling;
      if (block) block.hidden = !open;
    }
  });
  req.addEventListener('submit', (e) => {
    e.preventDefault();
    answer(req, 'denied', e.target.querySelector('input')?.value.trim() || '');
  });
});
