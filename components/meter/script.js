/* Meter: the first time it is seen the fill stretches out to the amount used. Later changes slide (width transition). */
CH.init('.ch-meter', (meter) => {
  if (!CH.motionOK()) return;
  [...meter.querySelectorAll('.ch-meter-fill')].forEach((f, i) => f.style.setProperty('--i', i * 2));
  meter.classList.add('is-armed');
  CH.inView(meter, () => meter.classList.add('is-seen'), { threshold: 0.15 });
});
