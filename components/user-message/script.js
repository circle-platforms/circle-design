/* User messages: copy, edit in place (Esc cancels), expand long text. */
CH.init('.ch-msg', (msg) => {
  const text = msg.querySelector('.ch-msg-text');
  const edit = msg.querySelector('.ch-msg-edit');
  const area = edit?.querySelector('textarea');

  const more = msg.querySelector('.ch-msg-more');
  if (more) more.addEventListener('click', () => {
    const open = msg.classList.toggle('is-open');
    more.textContent = open ? '收起' : '展开全文';
    more.setAttribute('aria-expanded', String(open));
  });

  msg.addEventListener('click', async (e) => {
    const act = e.target.closest('[data-ch-msg]')?.dataset.chMsg;
    if (!act) return;
    if (act === 'copy' && text) {
      try { await navigator.clipboard.writeText(text.innerText); CH.announce('已复制'); } catch { CH.announce('没有复制成功，可以选中文字后手动复制'); }
    }
    if (act === 'edit' && edit && area) {
      area.value = text.innerText;
      msg.classList.add('is-editing');
      area.focus();
      area.setSelectionRange(area.value.length, area.value.length);
    }
    if (act === 'cancel') close();
    if (act === 'resend' && area) {
      const value = area.value.trim();
      if (!value) return;
      text.textContent = value;
      close();
      msg.dispatchEvent(new CustomEvent('ch-resend', { bubbles: true, detail: { text: value } }));
      CH.announce('已重新发送');
    }
  });
  const close = () => {
    msg.classList.remove('is-editing');
    msg.querySelector('[data-ch-msg="edit"]')?.focus();
  };
  area?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); msg.querySelector('[data-ch-msg="resend"]')?.click(); }
  });
});
