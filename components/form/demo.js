/* Demo: a pretend server takes a moment, then the form says what it did. */
CH.init('[data-g-form]', (form) => {
  form.addEventListener('ch-submit', () => {
    setTimeout(() => {
      CH.formDone(form, '已保存条目');
    }, 1200);
  });
});
