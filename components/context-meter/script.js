/* CH.ctxSet(card, pct): move a context card to a new percentage: the meter grows, the number rolls, the colour
   follows the thresholds. */
CH.ctxSet = (card, pct) => {
  if (!card) return;
  pct = Math.max(0, Math.round(pct));
  const fill = Math.min(100, pct);
  for (const meter of card.querySelectorAll('.ch-ctx-meter')) {
    meter.style.setProperty('--v', `${fill}%`);
    meter.classList.toggle('is-high', pct >= 70 && pct < 90);
    meter.classList.toggle('is-full', pct >= 90);
    meter.setAttribute('aria-label', `上下文已用 ${pct}%`);
  }
  const text = card.querySelector('.ch-ctx-pct');
  if (text) { if (CH.roll) CH.roll(text, pct, { format: 'pct' }); else text.textContent = `${pct}%`; }
};
CH.init('.ch-ctx[data-ctx]', (card) => CH.ctxSet(card, Number(card.dataset.ctx)));
