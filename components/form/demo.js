/* Demo: a pretend server takes a moment, then the form says what it did. */
CH.init('[data-g-form]', (form) => {
  form.addEventListener('ch-submit', (e) => {
    const name = e.detail.data.get('name');
    setTimeout(() => {
      CH.formDone(form, `已创建工作流“${name}”`);
    }, 1200);
  });
});
