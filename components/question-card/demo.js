/* Demo: replay clears the answer. */
CH.init('[data-g-question-card-live]', (form) => {
  form.addEventListener('ch:replay', () => {
    form.reset();
    form.classList.remove('is-answered');
    form.dispatchEvent(new Event('change'));
  });
});
