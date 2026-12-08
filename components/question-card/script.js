/* Question cards: digits choose, Enter submits, the answer folds into one line and can be changed. */
CH.init('.ch-ask', (form) => {
  const submit = form.querySelector('[data-ch-ask="submit"]');
  const inputs = () => [...form.querySelectorAll('.ch-ask-opt > input')];
  const chosen = () => inputs().filter((i) => i.checked);
  /* Single choice: one highlight glides between the options. */
  const opts = form.querySelector('.ch-ask-opts');
  let glide;
  if (opts && !form.classList.contains('ch-ask--multi')) {
    glide = document.createElement('span');
    glide.className = 'ch-ask-glide is-instant';
    glide.setAttribute('aria-hidden', 'true');
    opts.prepend(glide);
    opts.classList.add('has-glide');
  }
  const moveGlide = () => {
    if (!glide) return;
    const on = chosen()[0]?.closest('.ch-ask-opt');
    const was = glide.classList.contains('is-on');
    glide.classList.toggle('is-on', !!on);
    if (!on) return;
    glide.classList.toggle('is-instant', !was);
    glide.style.setProperty('--y', `${on.offsetTop}px`);
    glide.style.setProperty('--h', `${on.offsetHeight}px`);
  };
  const sync = () => { submit?.setAttribute('aria-disabled', String(!chosen().length)); moveGlide(); };
  if (glide) new ResizeObserver(moveGlide).observe(opts);

  form.addEventListener('change', sync);
  form.addEventListener('keydown', (e) => {
    if (e.target.matches('.ch-ask-other input')) { if (e.key === 'Enter') { e.preventDefault(); submit?.click(); } return; }
    const n = Number(e.key);
    if (n >= 1 && n <= 9 && !e.metaKey && !e.ctrlKey) {
      const input = inputs()[n - 1];
      if (!input) return;
      e.preventDefault();
      input.checked = input.type === 'checkbox' ? !input.checked : true;
      input.focus();
      input.dispatchEvent(new Event('change', { bubbles: true }));
      if (input.closest('.ch-ask-opt').nextElementSibling?.matches('.ch-ask-other') && input.checked) form.querySelector('.ch-ask-other input')?.focus();
    }
    if (e.key === 'Enter' && e.target.matches('input[type="radio"], input[type="checkbox"]')) { e.preventDefault(); submit?.click(); }
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('click', (e) => {
    const act = e.target.closest('[data-ch-ask]')?.dataset.chAsk;
    if (act === 'submit') {
      if (submit.getAttribute('aria-disabled') === 'true') return;
      const words = chosen().map((i) => {
        const other = i.closest('.ch-ask-opt').nextElementSibling;
        if (other?.matches('.ch-ask-other')) return other.querySelector('input').value.trim() || '其他';
        return i.closest('.ch-ask-opt').querySelector('.ch-ask-label').textContent;
      });
      const out = form.querySelector('[data-ch-ask-answer]');
      if (out) out.textContent = words.join('、');
      form.classList.add('is-answered');
      form.dispatchEvent(new CustomEvent('ch-answer', { bubbles: true, detail: { answer: words } }));
      CH.announce(`已回答：${words.join('、')}`);
    }
    if (act === 'skip') {
      const out = form.querySelector('[data-ch-ask-answer]');
      if (out) out.textContent = '跳过，由 Circle 自行决定';
      form.classList.add('is-answered');
    }
    if (act === 'change') {
      form.classList.remove('is-answered');
      (chosen()[0] || inputs()[0])?.focus();
    }
  });
  sync();
});
