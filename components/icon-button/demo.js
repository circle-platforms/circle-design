/* Demo: toggle icon buttons flip aria-pressed. Real toggles do the same in their own handlers. */
CH.init('[data-ch-demo-toggle]', (btn) => {
  btn.addEventListener('click', () => btn.setAttribute('aria-pressed', String(btn.getAttribute('aria-pressed') !== 'true')));
});
