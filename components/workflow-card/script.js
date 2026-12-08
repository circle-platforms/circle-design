/* The last ten runs grow from the baseline, oldest first, the first time the card is seen. */
CH.init('.ch-flow-cells', (cells) => {
  [...cells.children].forEach((c, i) => c.style.setProperty('--i', String(i)));
  if (!CH.motionOK()) return;
  cells.classList.add('is-armed');
  CH.inView(cells, () => cells.classList.add('is-seen'));
});
