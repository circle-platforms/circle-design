/* Demo: the submit cycle — busy for a moment, then the result is announced. */
CH.init('[data-ch-demo-submit]', (btn) => {
  btn.addEventListener('click', () => {
    if (btn.getAttribute('aria-busy') === 'true') return;
    btn.setAttribute('aria-busy', 'true');
    setTimeout(() => {
      btn.removeAttribute('aria-busy');
      CH.announce(btn.dataset.chDemoSubmit || '已完成');
    }, 1400);
  });
});
