/* Pick at most two changes to compare. The page answers the ch-versions-compare event with the result. */
CH.init('[data-ch-versions]', (box) => {
  const boxes = () => [...box.querySelectorAll('.ch-versions-pick input')];
  const btn = box.querySelector('[data-ch-versions-compare]');
  const hint = box.querySelector('[data-ch-versions-hint]');
  const update = () => {
    const picked = boxes().filter((b) => b.checked);
    for (const b of boxes()) {
      b.disabled = picked.length >= 2 && !b.checked;
      b.closest('.ch-versions-item')?.classList.toggle('is-picked', b.checked);
    }
    if (btn) btn.setAttribute('aria-disabled', String(picked.length !== 2));
    if (hint) hint.textContent = picked.length === 0 ? '勾选两条对比' : picked.length === 1 ? '再选 1 条' : '最多对比两条';
  };
  box.addEventListener('change', (e) => { if (e.target.matches('.ch-versions-pick input')) update(); });
  btn?.addEventListener('click', () => {
    const picked = boxes().filter((b) => b.checked).map((b) => b.closest('.ch-versions-item'));
    if (picked.length !== 2) return;
    box.dispatchEvent(new CustomEvent('ch-versions-compare', { bubbles: true, detail: { items: picked } }));
  });
  box.addEventListener('click', (e) => {
    const close = e.target.closest('[data-ch-versions-close]');
    if (!close) return;
    const panel = close.closest('.ch-versions-compare');
    if (panel) panel.hidden = true;
    btn?.focus();
  });
  update();
});
