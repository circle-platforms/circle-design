/* Secrets: show for twenty seconds, hide again when the window loses focus.
   Showing decodes the value: scrambled characters settle into the real ones from left to right. */
CH.init('.ch-secret', (box) => {
  const input = box.querySelector(':scope > input');
  const toggle = box.querySelector('.ch-secret-toggle');
  if (!input || !toggle) return;
  const NOISE = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  let timer, frame;

  const decode = () => {
    cancelAnimationFrame(frame);
    box.querySelector('.ch-secret-scramble')?.remove();
    const ms = CH.dur('dur-emph', box) * 1.3;
    if (!ms || !CH.motionOK()) return;
    const value = input.value;
    const layer = document.createElement('span');
    layer.className = 'ch-secret-scramble';
    layer.setAttribute('aria-hidden', 'true');
    layer.style.setProperty('left', `${input.offsetLeft}px`);
    layer.style.setProperty('top', `${input.offsetTop}px`);
    layer.style.setProperty('width', `${input.offsetWidth}px`);
    layer.style.setProperty('height', `${input.offsetHeight}px`);
    layer.style.setProperty('line-height', `${input.offsetHeight}px`);
    box.append(layer);
    box.classList.add('is-decoding');
    const t0 = performance.now();
    /* Frames do not run in a background tab: make sure the real value shows anyway. */
    const finish = () => { cancelAnimationFrame(frame); layer.remove(); box.classList.remove('is-decoding'); };
    clearTimeout(box._chDecodeEnd);
    box._chDecodeEnd = setTimeout(finish, ms + 120);
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / ms);
      const settled = Math.floor(p * p * (3 - 2 * p) * value.length);
      const noise = [...value.slice(settled)].map(() => NOISE[(Math.random() * NOISE.length) | 0]).join('');
      layer.replaceChildren(value.slice(0, settled), Object.assign(document.createElement('span'), { className: 'ch-secret-noise', textContent: noise }));
      if (p < 1) frame = requestAnimationFrame(tick);
      else finish();
    };
    frame = requestAnimationFrame(tick);
  };

  const set = (show, why) => {
    clearTimeout(timer);
    input.type = show ? 'text' : 'password';
    toggle.setAttribute('aria-pressed', String(show));
    if (show) { decode(); timer = setTimeout(() => set(false, '令牌已遮住'), Number(box.dataset.revealMs || 20000)); }
    else { cancelAnimationFrame(frame); box.querySelector('.ch-secret-scramble')?.remove(); box.classList.remove('is-decoding'); }
    if (why) CH.announce(why);
  };
  toggle.addEventListener('click', () => set(toggle.getAttribute('aria-pressed') !== 'true'));
  addEventListener('blur', () => { if (toggle.getAttribute('aria-pressed') === 'true') set(false, '令牌已遮住'); });
  set(false);
});
