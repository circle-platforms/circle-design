/* A busy or unavailable button refuses clicks before any handler sees them. */
document.addEventListener('click', (e) => {
  const btn = e.target.closest?.('.ch-btn');
  if (btn && (btn.getAttribute('aria-busy') === 'true' || btn.getAttribute('aria-disabled') === 'true')) {
    e.preventDefault();
    e.stopImmediatePropagation();
  }
}, true);
