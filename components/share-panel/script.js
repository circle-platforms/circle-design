/* Share panel: choosing 指定成员 (value "people") opens the member field, 全体管理员 closes it; the page may hold a change
   (ch-share-mode is cancelable) and apply it with CH.shareMode. A share taken back leaves its row; that is said once. */
CH.shareMode = (panel, value) => {
  const input = panel.querySelector(`.ch-share-mode input[value="${value}"]`);
  if (input) input.checked = true;
  panel.dataset.mode = value;
  panel.querySelector('.ch-share-people-wrap')?.classList.toggle('is-open', value === 'people');
};

CH.init('[data-ch-share]', (panel) => {
  let current = panel.querySelector('.ch-share-mode input:checked')?.value;
  CH.shareMode(panel, current);
  panel.addEventListener('change', (e) => {
    const input = e.target.closest('.ch-share-mode input');
    if (!input) return;
    const ev = new CustomEvent('ch-share-mode', { bubbles: true, cancelable: true, detail: { value: input.value, from: current } });
    if (panel.dispatchEvent(ev)) { current = input.value; CH.shareMode(panel, current); }
  });
  panel.addEventListener('ch-share-commit', (e) => { current = e.detail.value; CH.shareMode(panel, current); });
  panel.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ch-share-remove]');
    if (btn) CH.shareRemove(btn.closest('.ch-share-person'));
  });
});

/* Take one share back: the row fades out, focus moves to the next row's button, the page hears ch-share-remove. */
CH.shareRemove = (row) => {
  if (!row) return;
  const panel = row.closest('.ch-share');
  const name = row.querySelector('.ch-share-name')?.firstChild?.textContent.trim() || '';
  const next = row.nextElementSibling?.querySelector('button') || row.previousElementSibling?.querySelector('button') || panel?.querySelector('.ch-share-mode input:checked');
  row.classList.add('is-leaving');
  setTimeout(() => {
    row.remove();
    next?.focus();
    panel?.dispatchEvent(new CustomEvent('ch-share-remove', { bubbles: true, detail: { name } }));
    CH.announce(`已收回 ${name} 的分享`);
  }, CH.motionOK() ? 120 : 0);
};
