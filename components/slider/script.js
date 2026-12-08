/* Sliders: paint the filled part of the track, write the readout and aria-valuetext, show the bubble while adjusting.
   data-labels="小|默认|大|更大" names the steps; data-format="{v}%" or "{v} 像素" formats plain values. */
CH.init('.ch-slider', (box) => {
  const input = box.querySelector('input[type="range"]');
  if (!input) return;
  const out = box.querySelector('.ch-slider-out');
  const bubble = box.querySelector('.ch-slider-bubble');
  const steps = [...box.querySelectorAll('.ch-slider-steps > li')];
  const labels = input.dataset.labels?.split('|');
  const details = input.dataset.details?.split('|');
  const format = input.dataset.format || '{v}';
  const text = () => {
    const v = Number(input.value);
    const i = Math.round((v - Number(input.min || 0)) / Number(input.step || 1));
    if (labels) return { short: labels[i] ?? String(v), long: details?.[i] ? `${labels[i]} · ${details[i]}` : labels[i] };
    const s = format.replace('{v}', CH.fmt.num(v));
    return { short: s, long: s };
  };
  const paint = () => {
    const min = Number(input.min || 0), max = Number(input.max || 100);
    const ratio = (Number(input.value) - min) / (max - min || 1);
    box.style.setProperty('--fill', `${ratio * 100}%`);
    box.style.setProperty('--ratio', String(ratio));
    const t = text();
    input.setAttribute('aria-valuetext', t.long);
    if (out && out.textContent !== t.long) {
      const first = !out.textContent;
      out.textContent = t.long;
      if (!first) { out.classList.remove('is-swapping'); void out.offsetWidth; out.classList.add('is-swapping'); }
    }
    if (bubble) bubble.textContent = t.short;
    steps.forEach((li, i) => li.classList.toggle('is-current', i === Math.round(ratio * (steps.length - 1))));
  };
  let hide;
  const adjusting = (on) => {
    clearTimeout(hide);
    if (on) box.classList.add('is-adjusting');
    else hide = setTimeout(() => box.classList.remove('is-adjusting'), 500);
  };
  input.addEventListener('input', () => { paint(); adjusting(true); adjusting(false); });
  input.addEventListener('pointerdown', () => adjusting(true));
  input.addEventListener('pointerup', () => adjusting(false));
  input.addEventListener('keydown', (e) => { if (/^(Arrow|Page|Home|End)/.test(e.key)) adjusting(true); });
  input.addEventListener('keyup', () => adjusting(false));
  input.addEventListener('blur', () => box.classList.remove('is-adjusting'));
  paint();
});
