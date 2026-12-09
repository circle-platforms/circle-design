/* Demo: a required field shows its error when left empty and clears it once filled. */
CH.init('[data-g-required]', (field) => {
  const input = field.querySelector('input');
  input.addEventListener('blur', () => CH.setFieldError(input, input.value.trim() ? null : '请填写此项。'));
  input.addEventListener('input', () => { if (input.value.trim()) CH.setFieldError(input, null); });
});
