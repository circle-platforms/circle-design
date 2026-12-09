/* icons: x */
/* People picker: data-ch-people="<listbox id>" on the frame. Suggestions come from the listbox options;
   names typed or pasted that are not members become red chips with the reason under the field. */
CH.init('[data-ch-people]', (box) => {
  const input = box.querySelector('input');
  const list = document.getElementById(box.dataset.chPeople);
  if (!input || !list || !CH.listbox) return;
  const field = box.closest('.ch-field');
  const hint = field?.querySelector('[data-ch-people-hint]');
  const error = field?.querySelector('[data-ch-people-error]');
  const empty = list.querySelector('.ch-menu-empty');
  const SPLIT = /[,，、;；\n]+/;
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-expanded', 'false');

  const chips = () => [...box.querySelectorAll('.ch-people-chip')];
  const chosen = () => new Set(chips().filter((c) => !c.classList.contains('is-invalid')).map((c) => c.dataset.value));
  const options = () => [...list.querySelectorAll('[role="option"]')];
  const nameOf = (o) => o.querySelector('.ch-menu-label').dataset.text ?? o.querySelector('.ch-menu-label').textContent;
  const isOpen = () => list.matches(':popover-open');
  const open = () => { if (isOpen()) return; try { list.showPopover({ source: box }); } catch { list.showPopover(); } if (!CH.anchorSupported) CH.place(box, list, { placement: 'bottom-start', gap: 4 }); };
  const close = () => { if (isOpen()) list.hidePopover(); };

  const sync = () => {
    const ok = chips().filter((c) => !c.classList.contains('is-invalid'));
    const bad = chips().filter((c) => c.classList.contains('is-invalid'));
    if (hint) hint.textContent = ok.length ? `已选 ${ok.length} 人 · 他们会在“与我共享”里看到` : '还没有选人';
    if (error) {
      error.hidden = !bad.length;
      if (bad.length) error.querySelector('span').textContent = `${bad.map((c) => c.dataset.name).join('、')} 不是团队成员。删掉，或改成成员的姓名`;
      input.setAttribute('aria-invalid', String(!!bad.length));
    }
    box.dispatchEvent(new CustomEvent('ch-change', { bubbles: true, detail: { value: [...chosen()] } }));
  };

  const makeChip = (name, value, valid) => {
    const chip = document.createElement('span');
    chip.className = `ch-people-chip ch-m-pop${valid ? '' : ' is-invalid'}`;
    chip.dataset.value = value;
    chip.dataset.name = name;
    if (valid) { const av = document.createElement('span'); av.className = 'ch-avatar ch-avatar--xs'; av.dataset.name = name; av.setAttribute('aria-hidden', 'true'); chip.append(av); }
    chip.append(name);
    const x = document.createElement('button');
    x.type = 'button';
    x.className = 'ch-people-remove';
    x.setAttribute('aria-label', `移除 ${name}`);
    x.innerHTML = CH.icon('x', 12);
    chip.append(x);
    input.before(chip);
    CH.scan(chip);
    return chip;
  };

  const add = (raw) => {
    const name = raw.trim();
    if (!name) return;
    const opt = options().find((o) => nameOf(o) === name || o.dataset.value === name.toLowerCase());
    if (opt && chosen().has(opt.dataset.value)) return;
    makeChip(opt ? nameOf(opt) : name, opt ? opt.dataset.value : name, !!opt);
  };

  const filter = () => {
    const q = input.value.trim();
    const have = chosen();
    let n = 0;
    for (const o of options()) {
      const label = o.querySelector('.ch-menu-label');
      const text = nameOf(o);
      const hit = !have.has(o.dataset.value) && (!q || text.includes(q) || (o.dataset.search || '').includes(q.toLowerCase()));
      o.hidden = !hit;
      CH.highlight(label, hit ? q : '');
      if (hit) n++;
    }
    if (empty) { empty.hidden = n > 0; const slot = empty.querySelector('[data-ch-q]'); if (slot) slot.textContent = q; }
    lb.setActive(null);
    if (q) lb.move('first');
  };

  const lb = CH.listbox(input, list, {
    onPick: (o) => { add(nameOf(o)); input.value = ''; filter(); sync(); input.focus(); },
    onEscape: () => { if (isOpen()) { close(); return true; } return false; },
  });

  input.addEventListener('input', () => {
    if (SPLIT.test(input.value)) {
      const parts = input.value.split(SPLIT);
      input.value = parts.pop();
      for (const p of parts) add(p);
      sync();
    }
    for (const c of chips()) c.classList.remove('is-pending');
    open();
    filter();
  });
  input.addEventListener('paste', (e) => {
    const text = e.clipboardData?.getData('text') || '';
    if (!SPLIT.test(text)) return;
    e.preventDefault();
    for (const p of text.split(SPLIT)) add(p);
    sync();
    filter();
  });
  input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === 'Enter' && !lb.active() && input.value.trim()) { e.preventDefault(); add(input.value); input.value = ''; filter(); sync(); }
    if (e.key === 'Backspace' && !input.value) {
      const last = chips().at(-1);
      if (!last) return;
      if (last.classList.contains('is-pending')) { last.remove(); sync(); filter(); }
      else last.classList.add('is-pending');
    }
    if (e.key === 'ArrowDown' && !isOpen()) { open(); filter(); }
    if (e.key === 'Tab') close();
  });
  input.addEventListener('blur', () => setTimeout(() => { if (!box.contains(document.activeElement)) { close(); for (const c of chips()) c.classList.remove('is-pending'); } }, 0));
  box.addEventListener('click', (e) => {
    const x = e.target.closest('.ch-people-remove');
    if (x) { x.closest('.ch-people-chip').remove(); sync(); filter(); input.focus(); return; }
    if (e.target === box) input.focus();
  });
  list.addEventListener('toggle', (e) => input.setAttribute('aria-expanded', String(e.newState === 'open')));
  sync();
});
