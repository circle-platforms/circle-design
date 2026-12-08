/* The progress bar stretches in, segment by segment, the first time it is seen. */
CH.init('.ch-run-bar', (bar) => {
  [...bar.children].forEach((s, i) => s.style.setProperty('--i', String(i)));
  if (!CH.motionOK()) return;
  bar.classList.add('is-armed');
  CH.inView(bar, () => bar.classList.add('is-seen'));
});
