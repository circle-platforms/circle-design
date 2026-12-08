/* CH.swap(box, next): replace the box's content with next (HTML string or node) as a blur crossfade while the box
   glides to its new size. Without motion the content is simply replaced. */
CH.swap = (box, next) => {
  const frag = document.createElement('div');
  if (typeof next === 'string') frag.innerHTML = next; else frag.append(next);
  const incoming = [...frag.childNodes];
  if (!CH.motionOK()) { box.replaceChildren(...incoming); CH.scan(box); return Promise.resolve(); }
  /* Settle an unfinished swap; endless animations (pulses, spinners) are left running. */
  for (const a of box.getAnimations({ subtree: true })) { if (a.effect?.getComputedTiming().endTime !== Infinity) a.finish(); }
  box.querySelector(':scope > .ch-swapbox-ghost')?.remove();
  /* Rects come back in visual pixels; inside a zoomed frame CSS sizes are in the frame's own pixels. */
  const z = box.currentCSSZoom || 1;
  const fromRect = box.getBoundingClientRect();
  const from = { width: fromRect.width / z, height: fromRect.height / z };
  const ghost = document.createElement('div');
  ghost.className = 'ch-swapbox-ghost';
  ghost.setAttribute('aria-hidden', 'true');
  ghost.style.setProperty('width', `${from.width}px`);
  ghost.append(...box.childNodes);
  const wrap = document.createElement('div');
  wrap.append(...incoming);
  box.replaceChildren(wrap, ghost);
  CH.scan(wrap);
  const toRect = box.getBoundingClientRect();
  const to = { width: toRect.width / z, height: toRect.height / z };
  const slow = CH.dur('dur-slow'), base = CH.dur('dur-base');
  const ease = 'cubic-bezier(.22, 1, .36, 1)';
  const blur = getComputedStyle(box).getPropertyValue('--swap-blur').trim() || '6px';
  box.classList.add('is-swapping');
  const size = box.animate([{ width: `${from.width}px`, height: `${from.height}px` }, { width: `${to.width}px`, height: `${to.height}px` }], { duration: slow, easing: ease });
  ghost.animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: `blur(${blur})` }], { duration: base, easing: 'ease-out', fill: 'forwards' });
  wrap.animate([{ opacity: 0, filter: `blur(${blur})`, transform: 'translateY(4px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: slow, delay: base * 0.35, easing: ease, fill: 'backwards' });
  return size.finished.then(() => {
    ghost.remove();
    box.replaceChildren(...wrap.childNodes);
    box.classList.remove('is-swapping');
  }, () => {});
};
