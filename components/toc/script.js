/* On this page: watches the sections it links to and marks the one being read.
   data-root="#selector" names a scrolling container; without it the page itself scrolls. */
CH.init('.ch-toc', (toc) => {
  const list = toc.querySelector(':scope > .ch-toc-list');
  if (!list) return;
  const links = [...toc.querySelectorAll('.ch-toc-link[href^="#"]')];
  const root = toc.dataset.root ? document.querySelector(toc.dataset.root) : null;
  const pairs = links.map((a) => [a, document.getElementById(decodeURIComponent(a.hash.slice(1)))]).filter(([, s]) => s);
  if (!pairs.length) return;

  const bar = document.createElement('span');
  bar.className = 'ch-toc-bar';
  bar.setAttribute('aria-hidden', 'true');
  list.prepend(bar);

  const place = (instant) => {
    const a = links.find((l) => l.hasAttribute('aria-current'));
    bar.style.setProperty('opacity', a ? '1' : '0');
    if (!a) return;
    const lr = list.getBoundingClientRect(), ar = a.getBoundingClientRect();
    bar.classList.toggle('is-instant', !!instant);
    list.style.setProperty('--toc-y', `${ar.top - lr.top}px`);
    list.style.setProperty('--toc-h', `${ar.height}px`);
    if (instant) requestAnimationFrame(() => requestAnimationFrame(() => bar.classList.remove('is-instant')));
  };
  const mark = (a) => {
    if (a?.hasAttribute('aria-current')) return;
    for (const l of links) l.toggleAttribute('aria-current', l === a);
    if (a) a.setAttribute('aria-current', 'location');
    place(false);
  };

  /* The section being read: the last one whose top has passed a line a third of the way down. */
  let locked = 0;
  const update = () => {
    if (Date.now() < locked) return;
    const top = root ? root.getBoundingClientRect().top : 0;
    const height = root ? root.clientHeight : innerHeight;
    const line = top + height * 0.33;
    let current = pairs[0][0];
    for (const [a, s] of pairs) if (s.getBoundingClientRect().top <= line) current = a;
    const scroller = root || document.scrollingElement;
    if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2) current = pairs[pairs.length - 1][0];
    mark(current);
  };
  let raf = 0;
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); };
  (root || window).addEventListener('scroll', onScroll, { passive: true });
  const io = new IntersectionObserver(onScroll, { root, threshold: [0, 1] });
  for (const [, s] of pairs) io.observe(s);

  toc.addEventListener('click', (e) => {
    const a = e.target.closest('.ch-toc-link');
    const target = a && pairs.find(([l]) => l === a)?.[1];
    if (!target) return;
    e.preventDefault();
    mark(a);
    locked = Date.now() + 600;
    const behavior = CH.motionOK() ? 'smooth' : 'auto';
    if (root) root.scrollTo({ top: root.scrollTop + target.getBoundingClientRect().top - root.getBoundingClientRect().top - 12, behavior });
    else { target.scrollIntoView({ behavior, block: 'start' }); history.replaceState(null, '', a.hash); }
    if (!target.matches('a, button, input, select, textarea, [tabindex]')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  new ResizeObserver(() => place(true)).observe(list);
  update();
  place(true);
  list.classList.add('is-ready');
});
