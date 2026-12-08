/* Demo: replay puts the request back to waiting. */
CH.init('[data-g-permission-request-live]', (req) => {
  req.addEventListener('ch:replay', () => { delete req.dataset.state; });
});
