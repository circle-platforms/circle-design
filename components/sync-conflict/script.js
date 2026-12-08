/* Choosing a side names the action on the confirm button; "合并…" opens the merge editor. */
CH.init('[data-ch-conflict]', (box) => {
  const apply = box.querySelector('[data-ch-conflict-apply]');
  const merge = box.querySelector('.ch-conflict-merge');
  const mergeBtn = box.querySelector('[data-ch-conflict-merge]');
  const label = (input) => input?.dataset.action || '保留这个版本';
  const sync = () => {
    const chosen = box.querySelector('.ch-conflict-sides input:checked');
    const merging = merge && !merge.hidden;
    if (!apply) return;
    apply.textContent = merging ? '保存合并结果' : chosen ? label(chosen) : '选一个版本';
    apply.setAttribute('aria-disabled', String(!merging && !chosen));
  };
  box.addEventListener('change', (e) => {
    if (!e.target.matches('.ch-conflict-sides input')) return;
    if (merge) merge.hidden = true;
    if (mergeBtn) mergeBtn.setAttribute('aria-expanded', 'false');
    sync();
  });
  mergeBtn?.addEventListener('click', () => {
    const open = merge.hidden;
    merge.hidden = !open;
    mergeBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      for (const i of box.querySelectorAll('.ch-conflict-sides input')) i.checked = false;
      merge.querySelector('textarea')?.focus();
    }
    sync();
  });
  apply?.addEventListener('click', () => {
    if (apply.getAttribute('aria-disabled') === 'true') return;
    const chosen = box.querySelector('.ch-conflict-sides input:checked');
    const merging = merge && !merge.hidden;
    box.dispatchEvent(new CustomEvent('ch-conflict-resolve', { bubbles: true, detail: { side: merging ? 'merge' : chosen?.value, text: merging ? merge.querySelector('textarea').value : null, action: apply.textContent } }));
  });
  sync();
});
