/* Progress: the first time it is seen the fill (or each finished step) stretches out to where the work stands. */
CH.init('.ch-progress', (prog) => {
  if (!CH.motionOK()) return;
  [...prog.querySelectorAll('.ch-progress-step')].forEach((s, i) => s.style.setProperty('--i', i));
  prog.classList.add('is-armed');
  CH.inView(prog, () => prog.classList.add('is-seen'), { threshold: 0.15 });
});
