/* Demo: list rows take the selected tint when their box is checked. */
CH.init('.g-check-row input', (box) => {
  const row = box.closest('.g-check-row');
  box.addEventListener('change', () => row.classList.toggle('g-check-on', box.checked));
});
