/* Demo: say what went into the message. */
document.addEventListener('ch-select', (e) => {
  const ta = e.target;
  if (!(ta instanceof HTMLTextAreaElement) || !ta.matches('[data-ch-mention]')) return;
  const out = ta.closest('.g-stage-inner')?.querySelector('[data-g-mention-out]');
  if (!out) return;
  out.textContent = `已填入“@${e.detail.value} ”，消息里是完整路径`;
  out.classList.remove('ch-m-swap');
  void out.offsetWidth;
  out.classList.add('ch-m-swap');
});
