/* The feed: the first time it comes into view, its lines rise in order. Until then they wait unseen,
   so nothing shows first and then jumps back to rise. */
CH.init('.ch-feed', (feed) => {
  const items = [...feed.querySelectorAll('.ch-feed-item')];
  items.forEach((it, i) => it.style.setProperty('--i', String(Math.min(i, 9))));
  if (!CH.motionOK()) return;
  feed.classList.add('is-pending');
  CH.inView(feed, () => { feed.classList.remove('is-pending'); feed.classList.add('is-entering'); }, { threshold: 0.1 });
});
