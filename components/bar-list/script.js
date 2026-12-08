/* Bar list: the first time it is seen the bars stretch out from the left, one after another.
   Changing a bar's --v later moves it smoothly to the new length. */
const step = (i, n) => Math.round((i / Math.max(1, n - 1)) * Math.min(n - 1, 10));
CH.init('.ch-barlist', (list) => {
  if (!CH.motionOK()) return;
  const bars = [...list.querySelectorAll('.ch-barlist-bar')];
  bars.forEach((b, i) => b.style.setProperty('--i', step(i, bars.length)));
  list.classList.add('is-armed');
  CH.inView(list, () => list.classList.add('is-seen'), { threshold: 0.15 });
});
