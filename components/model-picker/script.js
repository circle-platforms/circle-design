/* The model and thinking-depth buttons under the message box. Each opens its own ch-menu; a choice swaps the
   button's words in place (blur cross-fade), and a model button keeps the full ID in its title. */
document.addEventListener('ch-select', (e) => {
  const menu = e.target.closest?.('[data-ch-model]');
  const item = e.detail?.item;
  if (!menu || item?.getAttribute('role') !== 'menuitemradio') return;
  const slot = document.querySelector(`[commandfor="${CSS.escape(menu.id)}"] [data-ch-model-value]`);
  const text = e.detail.label;
  if (!slot || !text || slot.textContent === text) return;
  slot.textContent = text;
  if (slot.hasAttribute('title')) slot.title = text;
  slot.classList.remove('ch-m-swap');
  void slot.offsetWidth;
  slot.classList.add('ch-m-swap');
});

/* Without CSS anchor positioning the menu is placed by script: above the button, right edges aligned. */
document.addEventListener('toggle', (e) => {
  const menu = e.target;
  if (e.newState !== 'open' || CH.anchorSupported || !(menu instanceof HTMLElement) || !menu.matches('[data-ch-model]')) return;
  const trigger = document.querySelector(`[commandfor="${CSS.escape(menu.id)}"]`);
  if (trigger) CH.place(trigger, menu, { placement: 'top-end', gap: 7 });
}, true);
