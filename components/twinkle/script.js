/* CH.twinkle(el, { count }): a few sparkles flare around el and fade. [data-twinkle] does it the first time el is seen. */
CH.twinkle = (el, { count = 5 } = {}) => {
  if (!CH.motionOK()) return;
  el.classList.add('ch-twinkle');
  for (const s of el.querySelectorAll(':scope > .ch-twinkle-star')) s.remove();
  const spots = [[-4, 10], [104, 18], [12, 104], [92, 96], [50, -14], [-10, 60], [110, 62]];
  for (let i = 0; i < count; i++) {
    const [x, y] = spots[(i * 3 + Math.floor(Math.random() * spots.length)) % spots.length];
    const star = document.createElement('span');
    star.className = 'ch-twinkle-star';
    star.setAttribute('aria-hidden', 'true');
    star.style.setProperty('left', `${x + (Math.random() * 10 - 5)}%`);
    star.style.setProperty('top', `${y + (Math.random() * 10 - 5)}%`);
    star.style.setProperty('--s', `${7 + Math.round(Math.random() * 7)}px`);
    star.style.setProperty('--delay', `${i * 110 + Math.round(Math.random() * 80)}ms`);
    star.addEventListener('animationend', () => star.remove());
    el.append(star);
  }
};
CH.init('[data-twinkle]', (el) => CH.inView(el, () => CH.twinkle(el, { count: Number(el.dataset.twinkle) || 5 })));
