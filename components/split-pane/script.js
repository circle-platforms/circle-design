/* Split pane: drag the separator (pointer capture), or focus it and use the arrow keys.
   The separator sizes one pane in pixels: the first, or the second with ch-split--end. Its value, minimum and
   maximum are that pane's pixel widths (aria-valuenow / min / max). ← (↑ in rows) moves the line toward the start.
   data-min / data-max: the sized pane's bounds; data-rest-min: what the other pane keeps; data-default: the
   opening size (px or %); data-step / data-step-shift: arrow steps (16 / 64); data-ch-split-key: remember it here. */
CH.init('.ch-split', (split) => {
  const handle = split.querySelector(':scope > .ch-split-handle');
  const panes = [...split.querySelectorAll(':scope > .ch-split-pane')];
  const end = split.classList.contains('ch-split--end');
  const sized = end ? panes[1] : panes[0];
  if (!handle || !sized || panes.length < 2) return;
  const rows = split.classList.contains('ch-split--rows');
  const d = split.dataset;
  const num = (v, fallback) => { const n = parseFloat(v); return Number.isFinite(n) ? n : fallback; };
  const key = d.chSplitKey ? `ch-split:${d.chSplitKey}` : null;
  const extent = (el) => (rows ? el.offsetHeight : el.offsetWidth);
  const total = () => extent(panes[0]) + extent(panes[1]);
  const limits = () => {
    const min = num(d.min, 160);
    const max = Math.max(min, Math.min(num(d.max, Infinity), total() - num(d.restMin, 160)));
    return { min, max };
  };
  const defaultSize = () => { const v = d.default || '50%'; return v.endsWith('%') ? (total() * parseFloat(v)) / 100 : parseFloat(v); };

  handle.setAttribute('role', 'separator');
  handle.setAttribute('aria-orientation', rows ? 'horizontal' : 'vertical');
  handle.tabIndex = 0;
  if (sized.id) handle.setAttribute('aria-controls', sized.id);

  /* want: the size the person chose. The pane shows it clamped to the room there is, and returns to it when the room comes back. */
  let want = null;
  let now = 0;
  let snapTimer;
  const show = (px, { glide = false } = {}) => {
    const { min, max } = limits();
    now = Math.round(Math.max(min, Math.min(max, px)));
    if (glide && CH.motionOK()) {
      split.classList.add('is-snapping');
      clearTimeout(snapTimer);
      snapTimer = setTimeout(() => split.classList.remove('is-snapping'), CH.dur('dur-slow', split) + 40);
    }
    split.style.setProperty('--split', `${now}px`);
    handle.setAttribute('aria-valuenow', String(now));
    handle.setAttribute('aria-valuemin', String(Math.round(min)));
    handle.setAttribute('aria-valuemax', String(Math.round(max)));
  };
  const choose = (px, opts) => {
    show(px, opts);
    want = now;
    split.dispatchEvent(new CustomEvent('ch-change', { bubbles: true, detail: { value: now } }));
    if (key) { try { localStorage.setItem(key, String(now)); } catch {} }
  };

  let drag = null;
  handle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary || drag) return;
    e.preventDefault();
    handle.focus({ preventScroll: true, focusVisible: false });
    handle.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, pos: rows ? e.clientY : e.clientX, size: now };
    handle.classList.add('is-dragging');
    split.classList.add('is-dragging');
  });
  handle.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId) return;
    const delta = (rows ? e.clientY : e.clientX) - drag.pos;
    show(drag.size + (end ? -delta : delta));
  });
  const finish = (commit) => (e) => {
    if (drag?.id !== e.pointerId) return;
    const from = drag.size;
    drag = null;
    if (handle.hasPointerCapture?.(e.pointerId)) handle.releasePointerCapture(e.pointerId);
    handle.classList.remove('is-dragging');
    split.classList.remove('is-dragging');
    if (commit) choose(now); else show(from);
  };
  handle.addEventListener('pointerup', finish(true));
  handle.addEventListener('pointercancel', finish(false));
  handle.addEventListener('lostpointercapture', finish(true));

  handle.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? num(d.stepShift, 64) : num(d.step, 16);
    const toStart = rows ? 'ArrowUp' : 'ArrowLeft';
    const toEnd = rows ? 'ArrowDown' : 'ArrowRight';
    const { min, max } = limits();
    let next;
    if (e.key === toStart) next = now + (end ? step : -step);
    else if (e.key === toEnd) next = now + (end ? -step : step);
    else if (e.key === 'Home') next = min;
    else if (e.key === 'End') next = max;
    else return;
    e.preventDefault();
    e.stopPropagation();
    choose(next, { glide: true });
  });

  if (key) { try { want = num(localStorage.getItem(key), null); } catch {} }
  const showWanted = () => { if (!drag) show(want ?? defaultSize()); };
  new ResizeObserver(showWanted).observe(split);
  showWanted();
});
