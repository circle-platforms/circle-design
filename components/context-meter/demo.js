/* Demo: drag the range to move the card. */
CH.init('[data-g-ctx]', (box) => {
  const card = box.querySelector('.ch-ctx');
  const used = box.querySelector('[data-g-ctx-used]');
  const range = box.querySelector('[data-g-ctx-range]');
  const show = (v) => { CH.ctxSet(card, v); used.textContent = `${Math.round(v * 2)}K / 200K`; };
  range.addEventListener('input', () => show(Number(range.value)));
  box.addEventListener('ch:replay', () => { range.value = '20'; show(20); setTimeout(() => { range.value = '68'; show(68); }, 400); });
});
