/* Toggle buttons flip aria-pressed on activation and say so with a ch-change event.
   data-toggle="manual" leaves the state to the page (for toggles whose change can fail). */
document.addEventListener('click', (e) => {
  const btn = e.target.closest?.('.ch-toggle[aria-pressed]');
  if (!btn || btn.dataset.toggle === 'manual' || btn.getAttribute('aria-disabled') === 'true' || btn.disabled) return;
  const pressed = btn.getAttribute('aria-pressed') !== 'true';
  btn.setAttribute('aria-pressed', String(pressed));
  btn.querySelector('.ch-toggle-off')?.classList.toggle('is-swapped', !pressed);
  btn.classList.remove('is-flipped');
  void btn.offsetWidth;
  btn.classList.add('is-flipped');
  btn.dispatchEvent(new CustomEvent('ch-change', { bubbles: true, detail: { pressed } }));
});
