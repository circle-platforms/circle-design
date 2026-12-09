/* icons: circle-alert check */
/* Forms marked data-ch-form: check on submit, mark each field, summarise at the top, focus the summary.
   A field's rules come from its input: required, data-max (characters), data-min / data-max on number fields,
   data-pattern with data-msg. When everything passes the form gets "ch-submit" (detail.data: FormData)
   and its primary button turns busy; the page calls CH.formDone(form, message) or CH.formFail(form, reason).
   A refused save names itself by data-fail-title on the form (“条目未保存”). */
(() => {
  const labelOf = (input) => {
    const field = input.closest('.ch-field, fieldset');
    const label = field?.querySelector(':scope > .ch-field-label, :scope > legend');
    return (label?.firstChild?.textContent || label?.textContent || input.getAttribute('aria-label') || '').replace(/[*\s]+$/, '').trim();
  };

  const check = (input) => {
    const name = labelOf(input);
    const value = input.value.trim();
    if (input.type === 'radio') {
      const group = input.form?.querySelectorAll(`input[name="${input.name}"]`) || [];
      return input.required && ![...group].some((r) => r.checked) ? `选择${name}` : null;
    }
    if (input.required && !value) return input.dataset.msgRequired || `${name}不能为空`;
    if (!value) return null;
    const countMax = input.closest('.ch-field')?.querySelector('.ch-field-count')?.dataset.max;
    const maxChars = Number(countMax || (!input.closest('.ch-number') && input.dataset.max) || 0);
    if (maxChars && [...input.value].length > maxChars) return `${name}最多 ${maxChars} 字，现在多了 ${[...input.value].length - maxChars} 字`;
    if (input.closest('.ch-number')) {
      const v = Number(value), min = Number(input.dataset.min ?? -Infinity), max = Number(input.dataset.max ?? Infinity);
      if (!Number.isFinite(v) || v < min || v > max) return `${name}只能是 ${CH.fmt.num(min)}–${CH.fmt.num(max)}${input.dataset.unit ? ' ' + input.dataset.unit : ''}`;
    }
    if (input.dataset.pattern && !new RegExp(input.dataset.pattern).test(value)) return input.dataset.msg || `${name}的格式不对`;
    return null;
  };

  const summary = (form) => form.querySelector('.ch-form-summary');
  const renderSummary = (form, errors, focus) => {
    const box = summary(form);
    if (!box) return;
    if (!errors.length) { box.hidden = true; return; }
    /* The summary comes up into focus each time a submit finds something; edits only update its list. */
    if (focus || box.hidden) { box.classList.remove('ch-m-swap'); void box.offsetWidth; box.classList.add('ch-m-swap'); }
    box.hidden = false;
    box.innerHTML = `${CH.icon('circle-alert', 14)}<div><strong>还有 ${errors.length} 处需要修改</strong><ul></ul></div>`;
    const ul = box.querySelector('ul');
    for (const { input, message } of errors) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#${input.id}`;
      a.textContent = message;
      a.addEventListener('click', (e) => { e.preventDefault(); input.focus(); input.scrollIntoView({ block: 'center', behavior: CH.motionOK() ? 'smooth' : 'auto' }); });
      li.append(a);
      ul.append(li);
    }
    if (focus) box.focus();
  };

  const validate = (form) => {
    const errors = [];
    const seen = new Set();
    for (const input of form.querySelectorAll('input, textarea, select')) {
      if (input.disabled || input.type === 'hidden' || input.type === 'checkbox' || (input.type === 'radio' && seen.has(input.name))) continue;
      if (input.type === 'radio') seen.add(input.name);
      const message = check(input);
      if (input.type !== 'radio') CH.setFieldError?.(input, message, { shake: true });
      if (message) errors.push({ input, message });
    }
    return errors;
  };

  CH.init('form[data-ch-form]', (form) => {
    form.noValidate = true;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const submit = form.querySelector('[type="submit"]');
      if (submit?.getAttribute('aria-busy') === 'true') return;
      const errors = validate(form);
      renderSummary(form, errors, true);
      if (errors.length) { CH.announce(`还有 ${errors.length} 处需要修改`); return; }
      submit?.setAttribute('aria-busy', 'true');
      form.dispatchEvent(new CustomEvent('ch-submit', { detail: { data: new FormData(form) } }));
    });
    /* Fixing a field takes its line out of the summary straight away. */
    form.addEventListener('input', (e) => {
      const input = e.target;
      if (input.getAttribute('aria-invalid') !== 'true' || summary(form)?.hidden) return;
      if (check(input)) return;
      CH.setFieldError?.(input, null);
      renderSummary(form, [...form.querySelectorAll('[aria-invalid="true"]')].map((i) => ({ input: i, message: check(i) })).filter((x) => x.message), false);
    });
  });

  CH.formDone = (form, message) => {
    form.querySelector('[type="submit"]')?.removeAttribute('aria-busy');
    const note = form.querySelector('.ch-form-note');
    if (note) {
      note.classList.add('is-done');
      note.textContent = message;
      note.insertAdjacentHTML('afterbegin', CH.icon('check', 13, 'ch-m-draw'));
      note.classList.remove('ch-m-swap'); void note.offsetWidth; note.classList.add('ch-m-swap');
    }
    CH.announce(message);
  };
  CH.formFail = (form, reason) => {
    form.querySelector('[type="submit"]')?.removeAttribute('aria-busy');
    const box = summary(form);
    if (box) {
      box.hidden = false;
      box.innerHTML = `${CH.icon('circle-alert', 14)}<div><strong></strong><p></p></div>`;
      box.querySelector('strong').textContent = form.dataset.failTitle || '没有保存';
      box.querySelector('p').textContent = reason;
      box.focus();
    }
  };
})();
