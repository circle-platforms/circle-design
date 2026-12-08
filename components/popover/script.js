/* Popovers: the button shows whether its panel is open (aria-expanded follows the popover however it closed),
   and a panel opened from the keyboard puts focus on its first control (autofocus does it for pointer opens too). */
document.addEventListener('toggle', (e) => {
  const pop = e.target;
  if (!(pop instanceof HTMLElement) || !pop.classList.contains('ch-popover')) return;
  const open = e.newState === 'open';
  for (const t of document.querySelectorAll(`[commandfor="${CSS.escape(pop.id)}"]`)) if (t.getAttribute('command') !== 'hide-popover') t.setAttribute('aria-expanded', String(open));
  if (open && !pop.contains(document.activeElement)) pop.querySelector('[autofocus], input, select, textarea, button:not([command="hide-popover"])')?.focus({ focusVisible: false });
  if (open && !CH.anchorSupported) {
    const t = document.querySelector(`[commandfor="${CSS.escape(pop.id)}"]`);
    if (t) CH.place(t, pop, { placement: 'bottom-start' });
  }
}, true);
CH.init('.ch-popover[popover][id]', (pop) => {
  for (const t of document.querySelectorAll(`[commandfor="${CSS.escape(pop.id)}"]`)) if (t.getAttribute('command') !== 'hide-popover' && !t.hasAttribute('aria-expanded')) t.setAttribute('aria-expanded', 'false');
});
