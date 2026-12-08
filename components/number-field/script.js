/* Number fields: steppers with press-and-hold, ↑ ↓ (Shift ×10), clamping and a range error on leaving the field. */
CH.init('.ch-number', (box) => {
  const input = box.querySelector(':scope > input');
  if (!input) return;
  const min = Number(input.dataset.min ?? -Infinity);
  const max = Number(input.dataset.max ?? Infinity);
  const step = Number(input.dataset.step || 1);
  const unit = input.dataset.unit || '';
  const [dec, inc] = [box.querySelector('[data-step="-1"]'), box.querySelector('[data-step="1"]')];
  input.setAttribute('role', 'spinbutton');
  if (Number.isFinite(min)) input.setAttribute('aria-valuemin', String(min));
  if (Number.isFinite(max)) input.setAttribute('aria-valuemax', String(max));

  const read = () => Number(String(input.value).replace(/[^\d.-]/g, ''));
  const sync = () => {
    const v = read();
    const ok = input.value.trim() !== '' && Number.isFinite(v);
    if (ok) input.setAttribute('aria-valuenow', String(v)); else input.removeAttribute('aria-valuenow');
    if (dec) dec.disabled = ok && v <= min;
    if (inc) inc.disabled = ok && v >= max;
  };
  /* A stepped value rolls: the new number comes up from below when it grows, down from above when it shrinks. */
  const roll = (dir) => {
    if (!dir || !CH.motionOK()) return;
    const ms = CH.dur('dur-slow') || 320;
    const ease = getComputedStyle(document.documentElement).getPropertyValue('--ease-enter').trim() || 'ease-out';
    input.getAnimations().forEach((a) => a.cancel());
    input.animate([{ transform: `translateY(${dir > 0 ? 60 : -60}%)`, opacity: 0, filter: 'blur(2px)' }, { transform: 'none', opacity: 1, filter: 'none' }], { duration: ms, easing: ease });
  };
  const set = (v) => {
    v = Math.min(max, Math.max(min, Math.round(v / step) * step));
    const before = read();
    if (Number.isFinite(before) && v !== before) roll(Math.sign(v - before));
    input.value = String(v);
    sync();
    CH.setFieldError?.(input, null);
    input.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const nudge = (dir, times = 1) => set((Number.isFinite(read()) ? read() : (Number.isFinite(min) ? min : 0)) + dir * step * times);

  for (const btn of [dec, inc]) {
    if (!btn) continue;
    btn.tabIndex = -1;
    let hold, repeat;
    const stop = () => { clearTimeout(hold); clearInterval(repeat); };
    btn.addEventListener('pointerdown', (e) => {
      if (btn.disabled || e.button !== 0) return;
      e.preventDefault();
      const dir = Number(btn.dataset.step);
      nudge(dir);
      hold = setTimeout(() => { repeat = setInterval(() => { if (btn.disabled) return stop(); nudge(dir); }, 70); }, 420);
    });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(ev, stop);
    btn.addEventListener('click', (e) => { if (e.detail === 0) nudge(Number(btn.dataset.step)); });
  }

  input.addEventListener('keydown', (e) => {
    const dir = { ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (dir) { e.preventDefault(); nudge(dir, e.shiftKey ? 10 : 1); }
    if (e.key === 'Home' && Number.isFinite(min) && e.ctrlKey) { e.preventDefault(); set(min); }
    if (e.key === 'End' && Number.isFinite(max) && e.ctrlKey) { e.preventDefault(); set(max); }
  });
  input.addEventListener('input', sync);
  input.addEventListener('blur', () => {
    const v = read();
    const empty = input.value.trim() === '';
    if (!empty && Number.isFinite(v) && v >= min && v <= max) { CH.setFieldError?.(input, null); return; }
    const range = Number.isFinite(min) && Number.isFinite(max) ? `${CH.fmt.num(min)}–${CH.fmt.num(max)}` : Number.isFinite(min) ? `不少于 ${CH.fmt.num(min)}` : `不超过 ${CH.fmt.num(max)}`;
    CH.setFieldError?.(input, empty ? `填一个 ${range}${unit ? ' ' + unit : ' '}之间的数` : `只能是 ${range}${unit ? ' ' + unit : ''}`);
  });
  sync();
});
