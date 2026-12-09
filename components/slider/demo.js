/* Demo: the stepped slider resizes a sample of text through the four text sizes of the workbench (13 / 14 / 15 / 17 px). */
CH.init('[data-g-slider-font]', (box) => {
  const input = box.querySelector('input');
  const sample = box.parentElement.querySelector('[data-g-slider-sample]');
  const sizes = [13, 14, 15, 17];
  const apply = () => sample.style.setProperty('--g-size', `${sizes[Number(input.value)]}px`);
  input.addEventListener('input', apply);
  apply();
});
