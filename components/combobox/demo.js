/* Demo: show what was picked. */
document.addEventListener('ch-change', (e) => {
  if (!e.target.matches?.('[data-ch-combo]')) return;
  const out = e.target.closest('.g-stage-inner')?.querySelector('[data-g-combo-out]');
  if (out) out.textContent = `已选：${e.target.querySelector('input').value}`;
});
