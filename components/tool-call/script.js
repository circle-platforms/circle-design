/* Tool calls: "参数" and "完整响应" open the block that follows them, in place. */
CH.init('.ch-toolcall-more', (btn) => {
  btn.addEventListener('click', () => {
    const block = btn.nextElementSibling;
    if (!block) return;
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    block.hidden = !open;
    if (open) { block.classList.remove('ch-m-rise'); void block.offsetWidth; block.classList.add('ch-m-rise'); }
  });
});
