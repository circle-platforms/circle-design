/* Checkboxes: refuse changes on aria-disabled boxes, and keep a select-all box in step with its group.
   Markup for a group: <input data-check-all="名字"> controls every <input name="名字">. */
document.addEventListener('click', (e) => {
  const box = e.target.closest?.('.ch-check')?.querySelector('input[aria-disabled="true"]');
  if (box) e.preventDefault();
}, true);
document.addEventListener('keydown', (e) => {
  if (e.key === ' ' && e.target.matches?.('.ch-check input[aria-disabled="true"]')) e.preventDefault();
}, true);

CH.init('input[data-check-all]', (all) => {
  const scope = all.closest('fieldset, form, [data-check-scope]') || document;
  const items = () => [...scope.querySelectorAll(`input[type="checkbox"][name="${all.dataset.checkAll}"]`)].filter((b) => !b.disabled && b.getAttribute('aria-disabled') !== 'true');
  const sync = () => {
    const list = items();
    const on = list.filter((b) => b.checked).length;
    all.checked = on === list.length && on > 0;
    all.indeterminate = on > 0 && on < list.length;
    const label = all.closest('.ch-check')?.querySelector('[data-check-count]');
    if (label) label.textContent = on ? `已选 ${on} / ${list.length}` : `共 ${list.length} 个`;
  };
  all.addEventListener('change', () => {
    for (const b of items()) b.checked = all.checked;
    sync();
  });
  scope.addEventListener('change', (e) => { if (e.target !== all && e.target.name === all.dataset.checkAll) sync(); });
  sync();
});

/* Boxes marked data-indeterminate start half-checked (the attribute alone cannot say it). */
CH.init('.ch-check input[data-indeterminate]', (b) => { b.indeterminate = true; });

/* A reason hint on the row describes the box itself, so it is read when the box gets focus. */
CH.init('.ch-check[interestfor]', (row) => {
  const input = row.querySelector('input');
  const id = row.getAttribute('interestfor');
  if (input && id && !input.hasAttribute('aria-describedby')) input.setAttribute('aria-describedby', id);
});
