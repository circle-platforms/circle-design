/* An item's check bar stretches from the left the first time it is seen. */
CH.init('.ch-item-checks', (bar) => {
  if (!CH.motionOK()) return;
  bar.classList.add('is-armed');
  CH.inView(bar, () => bar.classList.add('is-seen'));
});
