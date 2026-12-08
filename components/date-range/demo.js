/* Demo: the page-wide range follows the picker. */
document.addEventListener('ch-change', (e) => {
  if (!e.target.matches?.('[data-ch-daterange]')) return;
  const out = e.target.closest('.g-stage-inner')?.querySelector('[data-g-dr-out]');
  if (out) out.textContent = `${e.detail.label} · ${e.detail.start} 至 ${e.detail.end} · 本页的图表、统计和表格都按这个范围`;
});
