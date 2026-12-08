/* Demo: the plan-mode button in the toolbar toggles. */
CH.init('[data-g-bg-toggle]', (btn) => {
  btn.addEventListener('click', () => btn.setAttribute('aria-pressed', String(btn.getAttribute('aria-pressed') !== 'true')));
});
