/* Demo: say what the palette opened. */
document.addEventListener('ch-select', (e) => {
  if (!e.target.matches?.('[data-ch-cmdk]')) return;
  const out = e.target.closest('.g-stage-inner')?.querySelector('[data-g-cmdk-out]');
  if (out) out.textContent = `已打开：${e.detail.label}`;
});
