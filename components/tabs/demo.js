/* Catalogue card: while the pointer is on the card, the selection walks through the tabs. */
CH.init('[data-g-tabs-auto]', (list) => {
  const card = list.closest('.g-card');
  if (!card) return;
  let timer;
  const step = () => {
    const tabs = [...list.querySelectorAll(':scope > .ch-tabs-tab')];
    const i = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
    const next = tabs[(i + 1) % tabs.length];
    for (const t of tabs) t.setAttribute('aria-selected', String(t === next));
  };
  card.addEventListener('pointerenter', () => { if (!CH.motionOK()) return; step(); timer = setInterval(step, 900); });
  card.addEventListener('pointerleave', () => clearInterval(timer));
});
