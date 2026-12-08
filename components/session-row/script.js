/* Session list: the first time it is seen the rows rise in one after another. */
CH.init('.ch-session-list', (list) => {
  if (!CH.motionOK()) return;
  [...list.children].forEach((li, i) => li.style.setProperty('--i', Math.min(i, 9)));
  list.classList.add('is-armed');
  CH.inView(list, () => list.classList.add('is-seen'), { threshold: 0.15 });
});
