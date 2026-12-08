/* Timelines draw themselves the first time they are seen: steps rise in one after another, the joining lines grow
   down. CH.timelineAdd(list, item) appends a step the same way, drawing the line from the step before. */
CH.init('.ch-timeline', (tl) => {
  if (!CH.motionOK()) return;
  [...tl.querySelectorAll(':scope > .ch-timeline-item')].forEach((li, i) => li.style.setProperty('--i', String(i)));
  tl.classList.add('is-pending');
  CH.inView(tl, () => { tl.classList.remove('is-pending'); tl.classList.add('is-entering'); }, { threshold: 0.1 });
});

CH.timelineAdd = (tl, li) => {
  const prev = tl.lastElementChild;
  li.classList.add('ch-m-rise');
  tl.append(li);
  if (prev) { prev.classList.remove('is-linking'); void prev.offsetWidth; prev.classList.add('is-linking'); }
};
