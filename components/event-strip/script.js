/* Event strip: the first time it is seen the events pop in along the time axis, earliest first. */
const step = (i, n) => Math.round((i / Math.max(1, n - 1)) * Math.min(n - 1, 12));
const xOf = (el) => parseFloat(el.style.getPropertyValue('--x')) || 0;
CH.init('.ch-strip', (strip) => {
  if (!CH.motionOK()) return;
  const marks = [...strip.querySelectorAll('.ch-strip-dot, .ch-strip-mark, .ch-strip-tick')].sort((a, b) => xOf(a) - xOf(b));
  marks.forEach((m, i) => m.style.setProperty('--i', step(i, marks.length)));
  strip.classList.add('is-armed');
  CH.inView(strip, () => strip.classList.add('is-seen'), { threshold: 0.15 });
});
