/* Demo: start the submit seven seconds in, so the switch to "等待判定中" comes three seconds after the page shows it. */
CH.init('[data-g-wait-run]', (box) => {
  const wait = box.querySelector('.ch-wait');
  const start = () => CH.waitStart(wait, Date.now() - 7000);
  box.closest('.g-stage-inner')?.addEventListener('ch:replay', start);
  const io = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) { io.disconnect(); start(); } });
  io.observe(box);
});
