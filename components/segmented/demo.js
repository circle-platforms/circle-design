/* Catalogue card: while the pointer is on the card, the selection walks through the options. */
CH.init('[data-ch-seg-auto]', (seg) => {
  const card = seg.closest('.g-card');
  if (!card) return;
  let timer;
  const step = () => {
    const opts = [...seg.querySelectorAll(':scope > [role="radio"]')];
    const i = opts.findIndex((o) => o.getAttribute('aria-checked') === 'true');
    const next = opts[(i + 1) % opts.length];
    for (const o of opts) o.setAttribute('aria-checked', String(o === next));
  };
  card.addEventListener('pointerenter', () => { if (!CH.motionOK()) return; step(); timer = setInterval(step, 900); });
  card.addEventListener('pointerleave', () => clearInterval(timer));
});
