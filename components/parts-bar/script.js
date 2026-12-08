/* Parts bar: the first time it is seen the parts fill in from the left, one after another.
   Changing a part's --v later lets it grow or shrink smoothly (flex-grow carries the count). */
CH.init('.ch-parts', (bar) => {
  if (!CH.motionOK()) return;
  [...bar.children].forEach((seg, i) => seg.style.setProperty('--i', i));
  bar.classList.add('is-armed');
  CH.inView(bar, () => bar.classList.add('is-seen'), { threshold: 0.15 });
});
