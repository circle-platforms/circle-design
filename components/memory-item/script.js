/* A preference edits in place and switches off without being deleted. The page saves on ch-memory-save. */
CH.init('.ch-memory', (item) => {
  const text = item.querySelector('.ch-memory-text');
  const form = item.querySelector('.ch-memory-edit');
  const area = form?.querySelector('textarea');
  const editBtn = item.querySelector('[data-ch-memory-edit]');
  const toggle = item.querySelector('[data-ch-memory-toggle]');
  const state = item.querySelector('[data-ch-memory-state]');
  const onHtml = item.dataset.state === 'off' ? '已启用' : state?.innerHTML;

  const open = () => {
    if (!form) return;
    area.value = text.textContent.trim();
    item.classList.add('is-editing');
    form.hidden = false;
    area.focus();
    area.setSelectionRange(area.value.length, area.value.length);
  };
  const close = (focus = true) => {
    item.classList.remove('is-editing');
    form.hidden = true;
    if (focus) editBtn?.focus();
  };
  const save = () => {
    const value = area.value.trim();
    if (!value) { area.focus(); return; }
    const changed = value !== text.textContent.trim();
    text.textContent = value;
    close();
    if (!changed) return;
    item.classList.remove('ch-m-flash');
    void item.offsetWidth;
    item.classList.add('ch-m-flash');
    item.dispatchEvent(new CustomEvent('ch-memory-save', { bubbles: true, detail: { value } }));
    CH.announce('已保存');
  };

  editBtn?.addEventListener('click', open);
  form?.addEventListener('submit', (e) => { e.preventDefault(); save(); });
  form?.querySelector('[data-ch-memory-cancel]')?.addEventListener('click', () => close());
  area?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); save(); }
  });
  toggle?.addEventListener('click', () => {
    const off = toggle.getAttribute('aria-pressed') !== 'true';
    toggle.setAttribute('aria-pressed', String(off));
    toggle.textContent = off ? '启用' : '停用';
    toggle.setAttribute('aria-label', off ? '启用这条偏好' : '停用这条偏好');
    item.dataset.state = off ? 'off' : 'on';
    if (state) {
      const s = document.createElement('span');
      s.className = 'ch-memory-words ch-m-swap';
      s.innerHTML = off ? '已停用' : onHtml;
      state.replaceChildren(s);
      state.classList.toggle('is-off', off);
    }
    CH.announce(off ? '已停用这条偏好' : '已启用这条偏好');
  });
});
