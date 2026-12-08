/* The quoted values are marked the first time the evidence comes into view. */
CH.init('.ch-evidence', (el) => {
  if (!CH.motionOK() || !el.querySelector('mark')) return;
  el.classList.add('is-armed');
  CH.inView(el, () => el.classList.add('is-seen'));
});
