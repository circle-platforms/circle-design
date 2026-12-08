/* icons: circle-alert */
/* Fields: the character count, and CH.setFieldError for whoever validates the form. */

/* CH.setFieldError(input, message): show or clear the error under a field, keeping ARIA in step.
   The error replaces the hint while it shows; the hint comes back when the error clears. */
CH.setFieldError = (input, message, { shake = false } = {}) => {
  const field = input.closest('.ch-field');
  if (!field) return;
  const foot = field.querySelector('.ch-field-foot') || field;
  let err = field.querySelector('.ch-field-error');
  const hint = field.querySelector('.ch-field-hint');
  if (!message) {
    input.removeAttribute('aria-invalid');
    if (err) {
      const ids = (input.getAttribute('aria-describedby') || '').split(/\s+/).filter((x) => x && x !== err.id);
      ids.length ? input.setAttribute('aria-describedby', ids.join(' ')) : input.removeAttribute('aria-describedby');
      err.remove();
    }
    if (hint) hint.hidden = false;
    return;
  }
  if (!err) {
    err = document.createElement('p');
    err.className = 'ch-field-error ch-m-swap';
    err.id = CH.uid('err');
    foot.prepend(err);
  }
  err.innerHTML = CH.icon('circle-alert', 13);
  err.append(document.createTextNode(message));
  if (hint) hint.hidden = true;
  input.setAttribute('aria-invalid', 'true');
  /* On submit the field shakes once, so the eye finds it; leaving a field never shakes. */
  const box = input.closest('.ch-input');
  if (shake && box && CH.motionOK()) { box.classList.remove('is-shaking'); void box.offsetWidth; box.classList.add('is-shaking'); box.addEventListener('animationend', () => box.classList.remove('is-shaking'), { once: true }); }
  const ids = new Set((input.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
  ids.add(err.id);
  input.setAttribute('aria-describedby', [...ids].join(' '));
};

/* Character count: "12 / 60", warns near the limit, says once when it goes over. */
CH.init('.ch-field-count', (count) => {
  const field = count.closest('.ch-field');
  const input = field?.querySelector('input, textarea');
  if (!input) return;
  const max = Number(count.dataset.max || input.maxLength) || 0;
  let wasOver = false;
  const update = () => {
    const n = [...input.value].length;
    count.textContent = max ? `${n} / ${max}` : String(n);
    count.classList.toggle('is-near', max > 0 && n >= max * 0.9 && n <= max);
    count.classList.toggle('is-over', max > 0 && n > max);
    const over = max > 0 && n > max;
    if (over && !wasOver) CH.announce(`超出 ${n - max} 个字`);
    wasOver = over;
  };
  input.addEventListener('input', update);
  update();
});

/* Clicking the well's padding or an affix focuses the input, as if the whole box were the control. */
document.addEventListener('pointerdown', (e) => {
  const box = e.target.closest?.('.ch-input');
  if (!box || e.target.closest('input, textarea, select, button, a, [tabindex]')) return;
  const input = box.querySelector(':scope > input, :scope > textarea');
  if (input && !input.disabled) { e.preventDefault(); input.focus(); }
});
