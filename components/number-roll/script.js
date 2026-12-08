/* CH.roll(el, value, { format }): roll the digits in el to value. Each digit column slides to its new place, the
   rightmost first-to-settle columns staggered slightly; new places grow in. Readers get the plain value. */
(() => {
  const fmt = { num: (n) => CH.fmt.num(n), raw: (n) => String(n), pct: (n) => `${n}%`, compact: (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n)) };
  const strip = () => Array.from({ length: 10 }, (_, i) => `<span>${i}</span>`).join('');
  CH.roll = (el, value, { format } = {}) => {
    const text = (fmt[format || el.dataset.rollFormat || 'num'] || fmt.num)(value);
    el.setAttribute('aria-label', text);
    let view = el.querySelector(':scope > .ch-roll-view');
    let seed = null;
    if (!view) {
      /* First roll on a plain number: start from what it shows now, not from zero. */
      seed = (el.textContent.match(/\d/g) || []);
      view = document.createElement('span'); view.className = 'ch-roll-view ch-roll'; view.setAttribute('aria-hidden', 'true'); el.replaceChildren(view);
    }
    const old = [...view.children];
    const chars = [...text];
    const motion = CH.motionOK();
    /* Rebuild when the shape changes (a digit appears, a separator moves); otherwise only move the strips. */
    const shape = chars.map((c) => (/\d/.test(c) ? 'd' : c)).join('');
    const oldShape = old.map((n) => (n.classList.contains('ch-roll-digit') ? 'd' : n.textContent)).join('');
    if (shape !== oldShape) {
      const prevDigits = seed ?? old.filter((n) => n.classList.contains('ch-roll-digit')).map((n) => n.dataset.v);
      const nDigits = chars.filter((c) => /\d/.test(c)).length;
      let di = 0;
      view.innerHTML = chars.map((c) => {
        if (!/\d/.test(c)) return `<span class="ch-roll-sep">${c}</span>`;
        const fromEnd = nDigits - di++;
        const prev = prevDigits[prevDigits.length - fromEnd];
        return `<span class="ch-roll-digit${prev === undefined && (old.length || seed?.length) ? ' is-new' : ''}" data-v="${prev ?? 0}"><span class="ch-roll-strip">${strip()}</span></span>`;
      }).join('');
      for (const d of view.querySelectorAll('.ch-roll-digit')) d.firstChild.style.setProperty('--d', d.dataset.v);
      void view.offsetWidth;
    }
    const digits = [...view.querySelectorAll('.ch-roll-digit')];
    let k = 0;
    chars.filter((c) => /\d/.test(c)).forEach((c, i) => {
      const d = digits[i];
      const s = d.firstChild;
      if (d.dataset.v !== c) { s.style.setProperty('--k', String(digits.length - 1 - i)); k++; }
      d.dataset.v = c;
      if (!motion) s.style.setProperty('transition', 'none');
      s.style.setProperty('--d', c);
    });
  };
  CH.init('[data-roll]', (el) => {
    const to = Number(el.dataset.roll);
    CH.roll(el, CH.motionOK() ? 0 : to);
    CH.inView(el, () => CH.roll(el, to));
  });
})();
