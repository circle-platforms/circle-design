/* Demo: say what the palette ran. */
document.addEventListener('ch-select', (e) => {
  if (!e.target.matches?.('[data-ch-cmdk]')) return;
  const out = e.target.closest('.g-stage-inner')?.querySelector('[data-g-cmdk-out]');
  if (out) out.textContent = `已运行：${e.detail.label}`;
});
