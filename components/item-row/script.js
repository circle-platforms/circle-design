/* A cell's bar stretches from the left, part by part, the first time it is seen. Later changes glide (flex-grow). */
CH.init('.ch-item-bar', (bar) => {
  if (!bar.children.length || !CH.motionOK()) return;
  bar.classList.add('is-armed');
  CH.inView(bar, () => bar.classList.add('is-seen'));
});
