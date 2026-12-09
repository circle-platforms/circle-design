/* Question cards: "发送回答" works once something is chosen or written; a choice disables the card while it is
   sent, then the card fades out and emits ch-answer { choices, words } (skip: { skipped: true }). */
CH.init('.ch-ask', (card) => {
  const submit = card.querySelector('[data-ch-ask="submit"]');
  const words = card.querySelector('.ch-ask-words textarea');
  const inputs = () => [...card.querySelectorAll('.ch-ask-opt > input')];
  const chosen = () => inputs().filter((i) => i.checked);
  /* Single choice: one highlight glides between the options. */
  const opts = card.querySelector('.ch-ask-opts');
  let glide;
  if (opts && !card.classList.contains('ch-ask--multi')) {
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
  const ready = () => chosen().length > 0 || !!words?.value.trim();
  const sync = () => { submit?.setAttribute('aria-disabled', String(!ready())); moveGlide(); };
  if (glide) new ResizeObserver(moveGlide).observe(opts);
  card.addEventListener('change', sync);
  card.addEventListener('input', sync);
  const leave = (detail, said) => {
    card.setAttribute('aria-busy', 'true');
    for (const el of card.querySelectorAll('input, textarea, button')) el.disabled = true;
    card.dispatchEvent(new CustomEvent('ch-answer', { bubbles: true, detail }));
    CH.announce(said);
    setTimeout(() => {
      card.classList.add('is-leaving');
      setTimeout(() => { card.hidden = true; }, CH.dur ? CH.dur('dur-slow') : 320);
    }, 400);
  };
  card.addEventListener('click', (e) => {
    const act = e.target.closest('[data-ch-ask]')?.dataset.chAsk;
    if (act === 'submit') {
      if (!ready() || card.getAttribute('aria-busy') === 'true') return;
      const choices = chosen().map((i) => i.closest('.ch-ask-opt').querySelector('.ch-ask-label').textContent);
      const text = words?.value.trim() || '';
      leave({ choices, words: text }, `已发送回答：${[...choices, text].filter(Boolean).join('、')}`);
    }
    if (act === 'skip' && card.getAttribute('aria-busy') !== 'true') leave({ skipped: true }, '已跳过');
  });
  sync();
});
