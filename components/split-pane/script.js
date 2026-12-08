/* Split pane: drag the separator (pointer capture), or focus it and use the arrow keys.
   Double-click restores the default; Enter collapses the first pane and restores it. */
CH.init('.ch-split', (split) => {
  const handle = split.querySelector(':scope > .ch-split-handle');
  const first = split.querySelector(':scope > .ch-split-pane');
  if (!handle || !first) return;
  const rows = split.classList.contains('ch-split--rows');
  const key = split.dataset.chSplitKey ? `ch-split:${split.dataset.chSplitKey}` : null;
  const handleSize = () => (rows ? handle.offsetHeight : handle.offsetWidth);
  const total = () => (rows ? split.clientHeight : split.clientWidth) - handleSize();
  const minOf = () => parseFloat(getComputedStyle(split).getPropertyValue('--split-min')) || 160;
  const sizeNow = () => (rows ? first.offsetHeight : first.offsetWidth);
  const defaultSize = () => {
    const d = split.dataset.default || '50%';
    return d.endsWith('%') ? (total() * parseFloat(d)) / 100 : parseFloat(d);
  };
  let restoreTo = null;

  handle.setAttribute('role', 'separator');
  handle.setAttribute('aria-orientation', rows ? 'horizontal' : 'vertical');
  handle.tabIndex = 0;
  if (first.id) handle.setAttribute('aria-controls', first.id);
  handle.setAttribute('aria-valuemin', '0');
  handle.setAttribute('aria-valuemax', '100');

  let snapTimer;
  const set = (px, { announce = false, emit = false, glide = false } = {}) => {
    if (glide && CH.motionOK()) {
      split.classList.add('is-snapping');
      clearTimeout(snapTimer);
      snapTimer = setTimeout(() => split.classList.remove('is-snapping'), CH.dur ? CH.dur('dur-slow', split) + 40 : 360);
    }
    const min = minOf(), max = Math.max(min, total() - min);
    const v = Math.round(Math.max(min, Math.min(max, px)));
    split.style.setProperty('--split', `${v}px`);
    const pct = Math.round((v / total()) * 100);
    handle.setAttribute('aria-valuenow', String(pct));
    handle.setAttribute('aria-valuetext', `${pct}%`);
    if (announce) CH.announce(`${pct}%`);
    if (emit) {
      split.dispatchEvent(new CustomEvent('ch-change', { bubbles: true, detail: { value: v } }));
      if (key) { try { localStorage.setItem(key, String(v)); } catch {} }
    }
  };

  let start = null;
  handle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    start = { pos: rows ? e.clientY : e.clientX, size: sizeNow() };
    handle.classList.add('is-dragging');
    split.classList.add('is-dragging');
  });
  handle.addEventListener('pointermove', (e) => {
    if (!start) return;
    set(start.size + (rows ? e.clientY : e.clientX) - start.pos);
  });
  const end = (e) => {
    if (!start) return;
    start = null;
    if (handle.hasPointerCapture?.(e.pointerId)) handle.releasePointerCapture(e.pointerId);
    handle.classList.remove('is-dragging');
    split.classList.remove('is-dragging');
    set(sizeNow(), { emit: true });
  };
  handle.addEventListener('pointerup', end);
  handle.addEventListener('pointercancel', end);
  handle.addEventListener('dblclick', () => { restoreTo = null; set(defaultSize(), { announce: true, emit: true, glide: true }); });

  handle.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 64 : 16;
    const back = rows ? 'ArrowUp' : 'ArrowLeft', fwd = rows ? 'ArrowDown' : 'ArrowRight';
    let next;
    if (e.key === back) next = sizeNow() - step;
    else if (e.key === fwd) next = sizeNow() + step;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = total();
    else if (e.key === 'Enter') {
      if (restoreTo == null) { restoreTo = sizeNow(); next = 0; } else { next = restoreTo; restoreTo = null; }
    } else return;
    e.preventDefault();
    set(next, { announce: true, emit: true, glide: true });
  });

  let saved = null;
  if (key) { try { saved = Number(localStorage.getItem(key)); } catch {} }
  new ResizeObserver(() => set(sizeNow())).observe(split);
  set(saved || defaultSize());
});
