/* Demo: retry keeps failing — the button is busy for a moment, then the block shakes and the last attempt's time is replaced. */
CH.init('[data-g-error-retry]', (btn) => {
  const box = btn.closest('[data-g-error-page]');
  const last = box?.querySelector('[data-g-error-last]');
  btn.addEventListener('click', () => {
    if (btn.getAttribute('aria-busy') === 'true') return;
    btn.setAttribute('aria-busy', 'true');
    setTimeout(() => {
      btn.removeAttribute('aria-busy');
      CH.errorAgain(box, { line: last, value: CH.fmt.full(new Date()), announce: '仍然无法连接到同步服务器' });
    }, 1400);
  });
});
