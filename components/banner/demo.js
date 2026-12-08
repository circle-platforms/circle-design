/* Demo: put a closed banner back, entering with the rise pattern. */
CH.init('[data-g-banner-again]', (btn) => {
  const stage = btn.closest('.g-stage-inner');
  const slot = stage?.querySelector('[data-g-banner-slot]');
  if (!slot) return;
  const template = slot.innerHTML;
  btn.addEventListener('click', () => {
    if (slot.querySelector('.ch-banner:not(.is-leaving)')) return;
    slot.innerHTML = template;
    CH.scan(slot);
  });
  stage.addEventListener('ch:replay', () => { slot.innerHTML = template; CH.scan(slot); });
});
