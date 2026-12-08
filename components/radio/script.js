/* Card radios: one outline glides to the chosen card. The cards keep their own outline until this has measured. */
CH.init('.ch-radio-cards', (box) => {
  const measure = (instant) => {
    const on = box.querySelector(':scope > .ch-radio--card:has(> input:checked)');
    if (!on || !on.offsetWidth) { box.classList.remove('is-ready'); return; }
    box.classList.toggle('is-instant', !!instant);
    box.style.setProperty('--rc-x', `${on.offsetLeft}px`);
    box.style.setProperty('--rc-y', `${on.offsetTop}px`);
    box.style.setProperty('--rc-w', `${on.offsetWidth}px`);
    box.style.setProperty('--rc-h', `${on.offsetHeight}px`);
    box.classList.add('is-ready');
    if (instant) requestAnimationFrame(() => box.classList.remove('is-instant'));
  };
  box.addEventListener('change', () => measure(false));
  new ResizeObserver(() => measure(true)).observe(box);
  measure(true);
});
