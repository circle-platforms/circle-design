/* Demo: two jobs keep time; one finishes on request; replay puts both back to running. */
CH.init('[data-g-jobs]', (box) => {
  const a = box.querySelector('[data-g-jobs-a]'), b = box.querySelector('[data-g-jobs-b]');
  const bStart = b.innerHTML, sum = box.querySelector('[data-g-jobs-sum]');
  let ta = 724, tb = 48, bDone = false, timer;
  const run = () => { clearInterval(timer); timer = setInterval(() => { CH.jobTick(a, ++ta); if (!bDone) CH.jobTick(b, ++tb); }, 1000); };
  box.querySelector('[data-g-jobs-end]').addEventListener('click', () => {
    if (bDone) return;
    bDone = true;
    CH.overview.state(b, 'done', '完成');
    b.querySelector('[data-ov-word]').title = CH.jobFmt(tb);
    CH.overview.swapText(sum, '1');
    CH.announce('npm test -- --watch 已完成');
  });
  box.addEventListener('ch:replay', () => { b.innerHTML = bStart; b.classList.remove('is-done'); bDone = false; tb = 48; sum.textContent = '2'; });
  CH.inView(box, run);
});
/* Demo: a card's head opens and closes it; the finished group's heading folds the finished. */
CH.init('[data-g-jobs-mode]', (box) => {
  box.addEventListener('click', (e) => {
    const toggle = e.target.closest('.ch-jobs-toggle, .ch-jobs-group-toggle');
    if (!toggle) return;
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    const target = toggle.classList.contains('ch-jobs-group-toggle') ? toggle.closest('.ch-jobs-group').querySelector('.g-jobs-ended') : toggle.closest('.ch-jobs-card').querySelector('.ch-jobs-detail');
    if (target) target.hidden = !open;
  });
});
