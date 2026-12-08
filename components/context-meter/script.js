/* CH.ctxSet(card, pct): move a context card to a new percentage: the meter grows, the number rolls, the colour
   follows the thresholds. */
CH.ctxSet = (card, pct) => {
  if (!card) return;
  pct = Math.max(0, Math.min(100, Math.round(pct)));
  for (const meter of card.querySelectorAll('.ch-ctx-meter')) {
    meter.style.setProperty('--v', `${pct}%`);
    meter.classList.toggle('is-high', pct >= 80 && pct < 95);
    meter.classList.toggle('is-full', pct >= 95);
    meter.setAttribute('aria-label', `上下文已用 ${pct}%`);
  }
  const text = card.querySelector('.ch-ctx-pct');
  if (text) { if (CH.roll) CH.roll(text, pct, { format: 'pct' }); else text.textContent = `${pct}%`; }
};
CH.init('.ch-ctx[data-ctx]', (card) => CH.ctxSet(card, Number(card.dataset.ctx)));
