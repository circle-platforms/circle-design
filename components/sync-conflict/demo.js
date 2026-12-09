/* Demo: the page's side of resolving — the check takes a moment, then the preview; confirming says it is resolved. */
CH.init('[data-g-conflict]', (box) => {
  const title = () => box.querySelector('.ch-conflict-edit select').selectedOptions[0].textContent.split(' · ').slice(1).join(' · ');
  let timer;
  box.addEventListener('ch-conflict-check', (e) => {
    clearTimeout(timer);
    timer = setTimeout(() => CH.conflictPreview(box, { title: title(), text: e.detail.text.trim() }), 700);
  });
  box.addEventListener('ch-conflict-confirm', () => {
    CH.announce('已处理冲突');
    if (box.matches('dialog')) {
      box.close();
      const out = document.querySelector('[data-g-conflict-out]');
      if (out) { out.hidden = false; out.classList.remove('ch-m-swap'); void out.offsetWidth; out.classList.add('ch-m-swap'); }
      return;
    }
    const done = box.querySelector('.ch-conflict-done');
    box.querySelector('.ch-conflict-preview').hidden = true;
    box.querySelector('[data-ch-conflict-go]').hidden = true;
    done.hidden = false;
    box.classList.remove('ch-m-flash');
    void box.offsetWidth;
    box.classList.add('ch-m-flash');
  });
  // The inline copy has no dialog to close: 取消 and × go back to the start.
  for (const b of box.querySelectorAll('[data-g-conflict-reset]')) b.addEventListener('click', () => { clearTimeout(timer); CH.conflictEdit(box, { restart: true }); });
  box.addEventListener('ch:replay', () => { clearTimeout(timer); CH.conflictEdit(box, { restart: true }); });
});
