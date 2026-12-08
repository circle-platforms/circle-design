/* Share panel: the three options open or close the members list; the page may hold a change (ch-share-mode is
   cancelable) to confirm it first, then apply it with CH.shareMode. Removing a member says so once. */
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
    if (!btn) return;
    const row = btn.closest('.ch-share-person');
    const name = row.querySelector('.ch-share-name')?.firstChild?.textContent.trim() || '';
    const next = row.nextElementSibling?.querySelector('[data-ch-share-remove]') || row.previousElementSibling?.querySelector('select, [data-ch-share-remove]') || panel.querySelector('.ch-share-add input');
    row.classList.add('is-leaving');
    setTimeout(() => {
      row.remove();
      next?.focus();
      panel.dispatchEvent(new CustomEvent('ch-share-remove', { bubbles: true, detail: { name } }));
      CH.announce(`已移除 ${name}`);
    }, CH.motionOK() ? 120 : 0);
  });
});
