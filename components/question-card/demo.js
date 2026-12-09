/* Demo: replay brings the question back, unanswered. */
CH.init('[data-g-question-card-live]', (card) => {
  card.addEventListener('ch:replay', () => {
    card.classList.remove('is-leaving');
    card.hidden = false;
    card.removeAttribute('aria-busy');
    for (const el of card.querySelectorAll('input, textarea, button')) { el.disabled = false; if (el.matches('input')) el.checked = false; if (el.matches('textarea')) el.value = ''; }
    card.dispatchEvent(new Event('change'));
  });
});
