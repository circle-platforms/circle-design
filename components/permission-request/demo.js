/* Demo: replay brings the answered request back. */
CH.init('[data-g-permission-request-live]', (req) => {
  req.addEventListener('ch:replay', () => {
    req.classList.remove('is-leaving');
    req.hidden = false;
    req.removeAttribute('aria-busy');
    for (const b of req.querySelectorAll('button, input')) b.disabled = false;
  });
});
