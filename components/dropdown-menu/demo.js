/* Demo: say which item was chosen, under the menu that chose it. */
document.addEventListener('ch-select', (e) => {
  const out = e.target.closest('.g-stage-inner')?.querySelector('[data-g-menu-out]');
  if (!out) return;
  const { label, checked } = e.detail;
  out.textContent = checked === undefined ? `已选：${label}` : `${checked ? '已勾选' : '已取消'}：${label}`;
  out.classList.remove('ch-m-swap');
  void out.offsetWidth;
  out.classList.add('ch-m-swap');
});
