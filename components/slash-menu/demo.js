/* Demo: Enter sends the command at once (the box empties, as after sending); Tab or a click only fills it in. */
document.addEventListener('ch-select', (e) => {
  const ta = e.target;
  if (!(ta instanceof HTMLTextAreaElement) || !ta.matches('[data-ch-slash]')) return;
  const out = ta.closest('.g-stage-inner')?.querySelector('[data-g-slash-out]');
  const name = e.detail.value;
  if (e.detail.send) {
    ta.value = '';
    ta.dispatchEvent(new Event('input', { bubbles: true }));
  }
  if (!out) return;
  out.textContent = e.detail.send ? `已发送 ${name}，Circle 执行这条命令` : `已填入“${name} ”，可以接着写参数`;
  out.classList.remove('ch-m-swap');
  void out.offsetWidth;
  out.classList.add('ch-m-swap');
});
