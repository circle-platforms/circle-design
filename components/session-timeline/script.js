/* Session timeline: the first time it is seen each bar stretches out from its start, in order of start time,
   and the refused-call ticks appear after. A running bar that gets longer slides (width transition). */
const step = (i, n) => Math.round((i / Math.max(1, n - 1)) * Math.min(n - 1, 10));
const xOf = (el) => parseFloat(el.style.getPropertyValue('--x')) || 0;
CH.init('.ch-swim', (swim) => {
  if (!CH.motionOK()) return;
  const bars = [...swim.querySelectorAll('.ch-swim-bar')].sort((a, b) => xOf(a) - xOf(b));
  bars.forEach((b, i) => b.style.setProperty('--i', step(i, bars.length)));
  const ticks = [...swim.querySelectorAll('.ch-swim-tick')].sort((a, b) => xOf(a) - xOf(b));
  ticks.forEach((t, i) => t.style.setProperty('--i', step(i, ticks.length)));
  swim.classList.add('is-armed');
  CH.inView(swim, () => swim.classList.add('is-seen'), { threshold: 0.15 });
});
